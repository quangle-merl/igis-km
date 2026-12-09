// Analyses of the attribute fields recorded at each site, for M&E, knowledge management and project management.
// Ranges recorded as text bands are read as [lower, upper]; an open band such as "Above 1000 kg" has no upper bound.

dash.calc('js_reach', {
  inputs: ['junkshops'],
  title: 'Informal waste workers selling to junk shops',
  description: 'Sum of the worker bands reported by each junk shop, as a range, by district and in total. Workers who sell to more than one shop are counted more than once.',
  fn: (junkshops) => {
    const band = { '5-9 people': [5, 9], '10-14 people': [10, 14], '14-20 people': [14, 20] };
    const acc = {};
    junkshops.forEach((j) => {
      const d = j.district, b = band[j.workers];
      acc[d] = acc[d] || { district: d, shops: 0, shops_known: 0, iww_min: 0, iww_max: 0 };
      acc[d].shops += 1;
      if (b) { acc[d].shops_known += 1; acc[d].iww_min += b[0]; acc[d].iww_max += b[1]; }
    });
    const rows = Object.values(acc).sort((a, b) => b.iww_min - a.iww_min);
    const total = rows.reduce((t, r) => ({ district: 'All districts', shops: t.shops + r.shops, shops_known: t.shops_known + r.shops_known, iww_min: t.iww_min + r.iww_min, iww_max: t.iww_max + r.iww_max }), { shops: 0, shops_known: 0, iww_min: 0, iww_max: 0 });
    return rows.concat([total]);
  },
});

dash.calc('js_volume', {
  inputs: ['junkshops'],
  title: 'Junk-shop throughput and seasonality',
  description: 'Monthly tonnage of all junk shops as a range from their reported bands, the shops whose low-season month is lower, and the shops whose good day is higher than a normal day.',
  fn: (junkshops) => {
    const month = { '1.5-3 tons': [1.5, 3], '3-5 tons': [3, 5], '5-7 tons': [5, 7], '7-10 tons': [7, 10], 'Above 10 tons': [10, null] };
    const day = { '0-200 kg': [0, 200], '200-500 kg': [200, 500], '500-1000 kg': [500, 1000], 'Above 1000 kg': [1000, null] };
    let lo = 0, hi = 0, open = 0, known = 0, lowSeason = 0, peak = 0;
    junkshops.forEach((j) => {
      const m = month[j.monthly_volume];
      if (m) { known += 1; lo += m[0]; if (m[1] === null) open += 1; else hi += m[1]; }
      const ms = month[j.low_season_month];
      if (m && ms && ms[0] < m[0]) lowSeason += 1;
      const d = day[j.daily_volume], g = day[j.good_day_volume];
      if (d && g && g[0] > d[0]) peak += 1;
    });
    return [{ shops: junkshops.length, known, tonnes_min: Math.round(lo), tonnes_max: Math.round(hi), open_bands: open, low_season_lower: lowSeason, good_day_higher: peak }];
  },
});

dash.calc('js_consistency', {
  inputs: ['junkshops'],
  title: 'Daily and monthly volume bands that disagree',
  description: 'A shop is flagged when its normal-day band, multiplied by 20 to 30 trading days, cannot overlap its monthly band.',
  fn: (junkshops) => {
    const month = { '1.5-3 tons': [1.5, 3], '3-5 tons': [3, 5], '5-7 tons': [5, 7], '7-10 tons': [7, 10], 'Above 10 tons': [10, Infinity] };
    const day = { '0-200 kg': [0, 200], '200-500 kg': [200, 500], '500-1000 kg': [500, 1000], 'Above 1000 kg': [1000, Infinity] };
    const out = {};
    let checked = 0, flagged = 0;
    junkshops.forEach((j) => {
      const d = day[j.daily_volume], m = month[j.monthly_volume];
      if (!d || !m) return;
      checked += 1;
      const lo = d[0] * 20 / 1000, hi = d[1] * 30 / 1000;
      if (hi < m[0] || lo > m[1]) {
        flagged += 1;
        const k = j.daily_volume + ' a day, ' + j.monthly_volume + ' a month';
        out[k] = (out[k] || 0) + 1;
      }
    });
    return [{ pattern: 'All shops checked', n: checked }, { pattern: 'Bands that cannot agree', n: flagged }]
      .concat(Object.entries(out).sort((a, b) => b[1] - a[1]).map(([pattern, n]) => ({ pattern, n })));
  },
});

dash.calc('js_chain', {
  inputs: ['junkshops'],
  title: 'Who junk shops buy from and what they trade',
  description: 'Share of junk shops naming each supplier and each material; a shop can name several.',
  fn: (junkshops) => {
    const n = junkshops.length;
    const tally = (field, kind, labels) => {
      const c = {};
      junkshops.forEach((j) => (j[field] || '').split(';').map((s) => s.trim()).filter(Boolean).forEach((s) => { c[s] = (c[s] || 0) + 1; }));
      return Object.entries(c).filter(([k]) => k !== 'Others').sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ kind, item: labels[k] || k, n: v, pct: Math.round(1000 * v / n) / 10 }));
    };
    return tally('buys_from', 'Buys from', { 'Informal waste workers': 'Informal waste workers', 'Households': 'Households', 'Grocery store': 'Grocery stores', 'Street clearners': 'Street cleaners' })
      .concat(tally('materials', 'Trades', { 'Paper/Carton': 'Paper and carton', 'Tradable plastic': 'Tradable plastic', 'Low-value plastic': 'Low-value plastic', 'Metal': 'Metal' }));
  },
});

dash.calc('js_segments', {
  inputs: ['junkshops'],
  title: 'Junk-shop segments for project planning',
  description: 'Shops grouped by monthly volume (3 tonnes or more) and plastic share of sales (below 5%), with the number trading low-value plastic.',
  fn: (junkshops) => {
    const big = (j) => ['3-5 tons', '5-7 tons', '7-10 tons', 'Above 10 tons'].includes(j.monthly_volume);
    const lowPlastic = (j) => j.plastic_share === 'Below 5%';
    const lvp = (j) => (j.materials || '').includes('Low-value plastic');
    const segs = [
      { segment: 'High volume, plastic under 5% of sales', test: (j) => big(j) && lowPlastic(j), action: 'Sorting support to capture plastic they now discard or undersell' },
      { segment: 'High volume, plastic 5% or more', test: (j) => big(j) && !lowPlastic(j), action: 'Direct links to recyclers; candidate anchor partners' },
      { segment: 'Lower volume, plastic 5% or more', test: (j) => !big(j) && !lowPlastic(j), action: 'Aggregation with nearby shops to reach recycler minimums' },
      { segment: 'Lower volume, plastic under 5% of sales', test: (j) => !big(j) && lowPlastic(j), action: 'Awareness and price information; lowest priority for direct support' },
    ];
    return segs.map((s) => {
      const list = junkshops.filter(s.test);
      const byD = {};
      list.forEach((j) => { byD[j.district] = (byD[j.district] || 0) + 1; });
      const top = Object.entries(byD).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([d, v]) => d + ' (' + v + ')').join(', ');
      return { segment: s.segment, shops: list.length, low_value_plastic: list.filter(lvp).length, main_districts: top, action: s.action };
    });
  },
});

dash.calc('mcp_drivers', {
  inputs: ['points'],
  title: 'Site conditions and high leakage risk at collection points',
  description: 'Share of collection points rated high leakage risk within each category of size, bins, distance to homes and visible burning, with a chi-square test of association.',
  fn: (points) => {
    const mcps = points.filter((p) => p.class === 'Municipal collection point');
    const factors = [['Visible burning', 'burning'], ['Number of bins', 'bins'], ['Site size', 'size'], ['Distance to homes or businesses', 'near_homes']];
    const phi = (z) => { const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2); const e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2); return z >= 0 ? (1 + e) / 2 : (1 - e) / 2; };
    const rows = [];
    factors.forEach(([label, f]) => {
      const order = { burning: ['No', 'Yes'], size: ['10-20 m2', '20-30 m2', '30-50 m2', 'Above 50 m2'], near_homes: ['Below 10 m', '10-20 m', '20-30 m', 'Above 30 m'] };
      const seen = [...new Set(mcps.map((p) => p[f]))].filter((c) => c !== null);
      const cats = order[f] ? order[f].filter((c) => seen.includes(c)).concat(seen.filter((c) => !order[f].includes(c))) : seen.sort();
      const N = mcps.length, H = mcps.filter((p) => p.leakage === 'High').length;
      let chi2 = 0;
      cats.forEach((c) => {
        const inC = mcps.filter((p) => p[f] === c), n = inC.length, h = inC.filter((p) => p.leakage === 'High').length;
        const eh = n * H / N, el = n * (N - H) / N;
        chi2 += (h - eh) ** 2 / eh + ((n - h) - el) ** 2 / el;
        rows.push({ factor: label, category: c, sites: n, high: h, pct_high: Math.round(1000 * h / n) / 10, chi2: null, df: null, p: null, cramers_v: null });
      });
      const df = cats.length - 1, k = 2 / (9 * df);
      const z = (Math.cbrt(chi2 / df) - (1 - k)) / Math.sqrt(k);
      const p = 1 - phi(z);
      rows.push({ factor: label, category: 'Test of association', sites: N, high: H, pct_high: Math.round(1000 * H / N) / 10, chi2: Math.round(chi2 * 10) / 10, df, p: p < 0.001 ? 0.001 : Math.round(p * 1000) / 1000, cramers_v: Math.round(100 * Math.sqrt(chi2 / N)) / 100 });
    });
    return rows;
  },
});

dash.calc('ids_matrix', {
  inputs: ['points'],
  title: 'Dumpsites by size and distance to water or nature',
  description: 'Number of illegal dumpsites in each combination of size band and distance to a water body, forest or other natural area.',
  fn: (points) => {
    const dumps = points.filter((p) => p.class === 'Illegal dumpsite');
    const sizes = ['3-5m2', '5-7m2', '7-10m2', '10-20m2', 'Above 20m2'];
    return sizes.map((s) => {
      const inS = dumps.filter((p) => p.size === s);
      return { size: s.replace('m2', ' m²'), d0_10: inS.filter((p) => p.near_nature === '0-10m').length, d10_25: inS.filter((p) => p.near_nature === '10-25m').length, d25_100: inS.filter((p) => p.near_nature === '25-100m').length, d100: inS.filter((p) => p.near_nature === 'Above 100m').length, total: inS.length };
    });
  },
});

dash.calc('note_themes', {
  inputs: ['points', 'junkshops'],
  title: 'Field notes coded into themes',
  description: 'Number of sites whose free-text field note was coded to each theme, out of the sites in that class with a note. Raw notes are not shared because some contain names or phone numbers.',
  fn: (points, junkshops) => {
    const groups = [['Illegal dumpsite', points.filter((p) => p.class === 'Illegal dumpsite')], ['Municipal collection point', points.filter((p) => p.class === 'Municipal collection point')], ['Junk shop', junkshops]];
    const rows = [];
    groups.forEach(([cls, list]) => {
      const noted = list.filter((r) => r.note_themes);
      const c = {};
      noted.forEach((r) => r.note_themes.split(';').forEach((t) => { c[t] = (c[t] || 0) + 1; }));
      Object.entries(c).filter(([t]) => t !== 'Other note').sort((a, b) => b[1] - a[1]).forEach(([theme, n]) => rows.push({ key: cls + ': ' + theme, class: cls, theme, n, notes: noted.length, records: list.length }));
    });
    return rows;
  },
});

dash.calc('field_summary', {
  inputs: ['fields'],
  title: 'Field completeness by class',
  description: 'Coded fields, their average fill rate, the number of "Others" answers, and the share of records with a field note or a street name.',
  fn: (fields) => {
    const classes = [...new Set(fields.map((f) => f.class))];
    return classes.map((cls) => {
      const fs = fields.filter((f) => f.class === cls), coded = fs.filter((f) => f.kind === 'Coded field');
      const rec = fs.length ? fs[0].records : 0;
      const pick = (kind) => fs.find((f) => f.kind === kind);
      const note = pick('Free-text note'), street = pick('Street name');
      return {
        class: cls, records: rec, coded_fields: coded.length,
        coded_fill_pct: coded.length ? Math.round(10 * coded.reduce((s, f) => s + f.filled_pct, 0) / coded.length) / 10 : null,
        others_answers: coded.reduce((s, f) => s + (f.others_answers || 0), 0),
        note_pct: note ? note.filled_pct : null, street_pct: street ? street.filled_pct : null,
        personal_fields_removed: fs.filter((f) => f.kind === 'Personal data (removed)').length,
      };
    });
  },
});

dash.calc('js_target', {
  inputs: ['js_reach'],
  title: 'Worker reach against the PwP target',
  description: 'PwP target: 750 informal waste workers with higher income through better market links (PwP presentation to government partners, 31 March 2023). Shops needed = target divided by the average workers per shop, using band midpoints.',
  fn: (reach) => {
    const target = 750;
    const all = reach.find((r) => r.district === 'All districts');
    const perShop = all && all.shops_known ? (all.iww_min + all.iww_max) / 2 / all.shops_known : null;
    return [{ target, iww_min: all ? all.iww_min : null, iww_max: all ? all.iww_max : null, per_shop: perShop ? Math.round(perShop * 10) / 10 : null, shops_needed: perShop ? Math.ceil(target / perShop) : null }];
  },
});
