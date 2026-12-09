// Calculations behind every figure on the page. Each one is listed on the methods page.
dash.calc('gaps', {
  inputs: ['points'],
  title: 'Dumpsite to nearest collection point',
  description: 'For each illegal dumpsite, the nearest municipal collection point and the great-circle distance in metres.',
  fn: (points) => {
    const rad = (x) => x * Math.PI / 180;
    const metres = (a, b) => {
      const p1 = rad(a.lat), p2 = rad(b.lat), dp = p2 - p1, dl = rad(b.lon - a.lon);
      const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
      return 2 * 6371008.8 * Math.asin(Math.sqrt(h));
    };
    const mcps = points.filter((p) => p.class === 'Municipal collection point');
    return points.filter((p) => p.class === 'Illegal dumpsite').map((d) => {
      let best = null, bestD = Infinity;
      for (const m of mcps) { const v = metres(d, m); if (v < bestD) { bestD = v; best = m; } }
      return { id: d.id, district: d.district, lon: d.lon, lat: d.lat, nearest_mcp: best.id, mcp_lon: best.lon, mcp_lat: best.lat, distance_m: Math.round(bestD) };
    });
  },
});

dash.calc('kpis', {
  inputs: ['points', 'grid', 'gaps'],
  title: 'Headline figures',
  description: 'Counts by class, the dumpsite service gap and the leakage rating of collection points.',
  fn: (points, grid, gaps) => {
    const count = (c) => points.filter((p) => p.class === c).length;
    const cells = (c) => grid.filter((r) => r.class === c).reduce((s, r) => s + Number(r.n), 0);
    const mcps = points.filter((p) => p.class === 'Municipal collection point');
    const high = mcps.filter((p) => p.leakage === 'High').length;
    const far = gaps.filter((r) => r.distance_m > 500).length;
    const sorted = gaps.map((r) => r.distance_m).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    return [{
      total: points.length + grid.reduce((s, r) => s + Number(r.n), 0),
      dumpsites: count('Illegal dumpsite'),
      mcps: mcps.length,
      junkshops: cells('Junk shop (collection centre)'),
      far500: far,
      far500_pct: Math.round(1000 * far / gaps.length) / 10,
      median_m: Math.round(median),
      mcp_high: high,
      mcp_high_pct: Math.round(1000 * high / mcps.length) / 10,
    }];
  },
});

dash.calc('signals', {
  inputs: ['points', 'junkshops'],
  title: 'Risk and value-chain signals',
  description: 'Share of sites in each class that meet each condition recorded in the field forms.',
  fn: (points, junkshops) => {
    const mcps = points.filter((p) => p.class === 'Municipal collection point');
    const dumps = points.filter((p) => p.class === 'Illegal dumpsite');
    const row = (signal, list, test) => {
      const count = list.filter(test).length;
      return { signal, count, base: list.length, pct: Math.round(1000 * count / list.length) / 10 };
    };
    return [
      row('Collection points rated high leakage risk', mcps, (p) => p.leakage === 'High'),
      row('Collection points with waste burning visible', mcps, (p) => p.burning === 'Yes'),
      row('Collection points within 10 m of homes or businesses', mcps, (p) => p.near_homes === 'Below 10 m'),
      row('Dumpsites within 10 m of water, forest or other natural area', dumps, (p) => p.near_nature === '0-10m'),
      row('Junk shops selling less than 5% plastic', junkshops, (j) => j.plastic_share === 'Below 5%'),
      row('Junk shops selling to aggregators', junkshops, (j) => j.sells_to_aggregators === true),
      row('Junk shops also selling directly to recycling companies', junkshops, (j) => j.sells_to_recyclers === true),
    ];
  },
});

dash.calc('bydist', {
  inputs: ['points', 'grid'],
  title: 'Waste points by district and class',
  description: 'Point counts per district; businesses counted by the district of their 500 m cell.',
  fn: (points, grid) => {
    const group = (c) => c === 'Illegal dumpsite' ? 'Illegal dumpsite' : c === 'Municipal collection point' ? 'Municipal collection point' : c === 'Junk shop (collection centre)' ? 'Junk shop' : 'Other';
    const acc = {};
    const add = (d, g, n) => { const k = d + '|' + g; acc[k] = (acc[k] || 0) + n; };
    points.forEach((p) => add(p.district, group(p.class), 1));
    grid.forEach((r) => add(r.district, group(r.class), Number(r.n)));
    return Object.entries(acc).map(([k, n]) => { const [district, cls] = k.split('|'); return { district, group: cls, n }; });
  },
});

dash.calc('plastic', {
  inputs: ['junkshops'],
  title: 'Junk shops by plastic share of sales',
  description: 'Number of junk shops in each band of plastic share.',
  fn: (junkshops) => ['Below 5%', '5-10 %', '10-15 %', '15-20 %', 'Above 20%'].map((band) => ({ band, n: junkshops.filter((j) => j.plastic_share === band).length })),
});

dash.calc('cells500', {
  inputs: ['points', 'grid'],
  title: 'Waste points per 500 m cell',
  description: 'All waste points counted per 500 m grid cell and ranked; the densest 10% of occupied cells are flagged.',
  fn: (points, grid) => {
    const acc = new Map();
    const add = (cell, lon, lat, n) => { const c = acc.get(cell) || { cell, lon, lat, n: 0 }; c.n += n; acc.set(cell, c); };
    points.forEach((p) => add(p.cell, p.cell_lon, p.cell_lat, 1));
    grid.forEach((r) => add(r.cell, r.lon, r.lat, Number(r.n)));
    const rows = [...acc.values()].sort((a, b) => b.n - a.n || (a.cell < b.cell ? -1 : 1));
    const k = Math.round(rows.length * 0.1);
    return rows.map((r, i) => ({ ...r, rank: i + 1, top: i < k }));
  },
});

dash.calc('hotspot', {
  inputs: ['cells500', 'gistar'],
  title: 'Concentration of waste points',
  description: 'Occupied cells, the share of points in the densest 10% of them, and the Gi* hot-spot result.',
  fn: (cells, gistar) => {
    const total = cells.reduce((s, c) => s + c.n, 0);
    const top = cells.filter((c) => c.top);
    const topPts = top.reduce((s, c) => s + c.n, 0);
    const hot = gistar.filter((c) => c.hot === true);
    const hotPts = hot.reduce((s, c) => s + Number(c.n), 0);
    return [{
      cells: cells.length, top_cells: top.length, top_points: topPts, top_share_pct: Math.round(1000 * topPts / total) / 10, max_n: cells.length ? cells[0].n : 0,
      gi_cells: hot.length, gi_km2: hot.length * 0.25, gi_points: hotPts, gi_pct: Math.round(1000 * hotPts / total) / 10,
    }];
  },
});

dash.calc('district_ind', {
  inputs: ['points', 'gaps', 'districts'],
  title: 'Indicators by district',
  description: 'Dumpsite density, collection-point and service-gap indicators for each district; area from the district polygons.',
  fn: (points, gaps, districts) => {
    const median = (v) => { const s = [...v].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };
    const km2 = (name) => { const f = districts.features.find((x) => x.properties.district === name); return f ? d3.geoArea(f) * 6371.0088 ** 2 : null; };
    const names = [...new Set(points.map((p) => p.district))];
    return names.map((d) => {
      const dumps = points.filter((p) => p.district === d && p.class === 'Illegal dumpsite');
      const mcps = points.filter((p) => p.district === d && p.class === 'Municipal collection point');
      const g = gaps.filter((r) => r.district === d);
      const far = g.filter((r) => r.distance_m > 500).length;
      const area = km2(d);
      return {
        district: d,
        area_km2: area ? Math.round(area * 10) / 10 : null,
        dumpsites: dumps.length,
        dumps_per_km2: area ? Math.round(100 * dumps.length / area) / 100 : null,
        mcps: mcps.length,
        dumps_per_mcp: mcps.length ? Math.round(10 * dumps.length / mcps.length) / 10 : null,
        far500_pct: g.length ? Math.round(1000 * far / g.length) / 10 : null,
        median_m: g.length ? Math.round(median(g.map((r) => r.distance_m))) : null,
        near_nature: dumps.filter((p) => p.near_nature === '0-10m').length,
        mcp_high_pct: mcps.length ? Math.round(1000 * mcps.filter((p) => p.leakage === 'High').length / mcps.length) / 10 : null,
      };
    }).sort((a, b) => (b.far500_pct ?? -1) - (a.far500_pct ?? -1));
  },
});

dash.calc('priority', {
  inputs: ['points', 'gaps'],
  title: 'Dumpsites by verification tier',
  description: 'Tier 1: within 10 m of water or a natural area and more than 500 m from a collection point; Tier 2: one of the two; Tier 3: neither.',
  fn: (points, gaps) => {
    const dist = new Map(gaps.map((g) => [g.id, g.distance_m]));
    return points.filter((p) => p.class === 'Illegal dumpsite').map((p) => {
      const far = dist.get(p.id) > 500, near = p.near_nature === '0-10m';
      return { id: p.id, district: p.district, tier: far && near ? 'Tier 1' : (far || near ? 'Tier 2' : 'Tier 3'), distance_m: dist.get(p.id), near_nature: p.near_nature, size: p.size };
    }).sort((a, b) => (a.tier < b.tier ? -1 : a.tier > b.tier ? 1 : b.distance_m - a.distance_m));
  },
});

dash.calc('priority_by_district', {
  inputs: ['priority'],
  title: 'Verification tiers by district',
  description: 'Number of dumpsites in each tier, by district.',
  fn: (priority) => {
    const acc = {};
    priority.forEach((p) => { const k = p.district + '|' + p.tier; acc[k] = (acc[k] || 0) + 1; });
    return Object.entries(acc).map(([k, n]) => { const [district, tier] = k.split('|'); return { district, tier, n }; });
  },
});

dash.calc('coverage', {
  inputs: ['gaps'],
  title: 'Dumpsites within reach of a collection point',
  description: 'Cumulative number and share of illegal dumpsites within each distance of the nearest municipal collection point.',
  fn: (gaps) => [250, 500, 750, 1000].map((m) => {
    const n = gaps.filter((g) => g.distance_m <= m).length;
    return { band: 'Within ' + m + ' m', metres: m, n, pct: Math.round(1000 * n / gaps.length) / 10 };
  }),
});

dash.calc('catchment', {
  inputs: ['gaps'],
  title: 'Inside and outside the 500 m catchment',
  description: 'Dumpsites within 500 m of a collection point and beyond it.',
  fn: (gaps) => [{ inside: gaps.filter((g) => g.distance_m <= 500).length, outside: gaps.filter((g) => g.distance_m > 500).length }],
});

dash.calc('dq', {
  inputs: ['points', 'grid', 'junkshops', 'districts'],
  title: 'Data-quality checks',
  description: 'Personal data, duplicates, completeness, location and reconciliation checks on the shared tables.',
  fn: (points, grid, junkshops, districts) => {
    const pii = /name|phone|owner|contact|email/i;
    const piiFields = [points, grid, junkshops].reduce((s, t) => s + (t.length ? Object.keys(t[0]).filter((k) => pii.test(k)).length : 0), 0);
    const seen = new Map();
    points.forEach((p) => { const k = p.lon + ',' + p.lat; seen.set(k, (seen.get(k) || 0) + 1); });
    const dupRecords = [...seen.values()].filter((v) => v > 1).reduce((s, v) => s + v, 0);
    const dupGroups = [...seen.values()].filter((v) => v > 1).length;
    const req = { 'Municipal collection point': ['size', 'leakage', 'burning', 'near_homes'], 'Illegal dumpsite': ['size', 'near_nature'], 'Municipal transfer station': ['size'] };
    let filled = 0, needed = 0;
    points.forEach((p) => (req[p.class] || []).forEach((f) => { needed += 1; if (p[f] !== null && p[f] !== '') filled += 1; }));
    const outside = points.filter((p) => !districts.features.some((f) => d3.geoContains(f, [p.lon, p.lat]))).length;
    const gridShops = grid.filter((r) => r.class === 'Junk shop (collection centre)').reduce((s, r) => s + Number(r.n), 0);
    return [
      { check: 'Personal-data fields in shared tables', value: piiFields, detail: 'Owner names and phone numbers were removed before sharing.', status: piiFields === 0 ? 'Pass' : 'Flag' },
      { check: 'Public points sharing identical coordinates', value: dupRecords, detail: dupRecords + ' records at ' + dupGroups + ' locations. Confirm each is a separate site, or flag it as co-located.', status: dupRecords === 0 ? 'Pass' : 'Flag' },
      { check: 'Required attributes filled (%)', value: needed ? Math.round(1000 * filled / needed) / 10 : 0, detail: 'Size, leakage, burning and proximity fields for each class.', status: filled === needed ? 'Pass' : 'Flag' },
      { check: 'Public points outside district boundaries', value: outside, detail: 'Points on the coastline or a river bank, assigned to the nearest district.', status: outside === 0 ? 'Pass' : 'Review' },
      { check: 'Junk shops in grid vs attribute records', value: gridShops - junkshops.length, detail: gridShops + ' in the grid, ' + junkshops.length + ' attribute records; a difference of 0 means the two layers reconcile.', status: gridShops === junkshops.length ? 'Pass' : 'Flag' },
    ];
  },
});

dash.calc('indicators', {
  inputs: ['points', 'grid', 'gaps', 'gistar', 'districts', 'priority'],
  title: 'Spatial indicator reference sheet',
  description: 'Baseline value of each spatial indicator in the results chain, computed from the pilot dataset.',
  fn: (points, grid, gaps, gistar, districts, priority) => {
    const total = points.length + grid.reduce((s, r) => s + Number(r.n), 0);
    const dumps = points.filter((p) => p.class === 'Illegal dumpsite');
    const urban = ['Hai Chau', 'Thanh Khe', 'Son Tra', 'Ngu Hanh Son', 'Lien Chieu', 'Cam Le'];
    const urbanKm2 = districts.features.filter((f) => urban.includes(f.properties.district)).reduce((s, f) => s + d3.geoArea(f) * 6371.0088 ** 2, 0);
    const urbanDumps = dumps.filter((p) => urban.includes(p.district)).length;
    const within = gaps.filter((g) => g.distance_m <= 500).length;
    const high = points.filter((p) => p.class === 'Municipal collection point' && p.leakage === 'High').length;
    const hotPts = gistar.filter((c) => c.hot === true).reduce((s, c) => s + Number(c.n), 0);
    const nature = dumps.filter((p) => p.near_nature === '0-10m').length;
    const tier1 = priority.filter((p) => p.tier === 'Tier 1').length;
    return [
      { indicator: 'Waste-management sites georeferenced with indicator attributes', level: 'Inputs and activities', baseline: total, unit: 'sites', disaggregation: 'Class, district', frequency: 'Annual re-survey', method: 'Handheld GPS and field forms; three-tier QA' },
      { indicator: 'Illegal dumpsites within 500 m of a municipal collection point', level: 'Outputs', baseline: Math.round(1000 * within / gaps.length) / 10, unit: '% of dumpsites', disaggregation: 'District', frequency: 'Every 6 months', method: 'Nearest-neighbour distance, dumpsite to collection point' },
      { indicator: 'Collection points rated high leakage risk', level: 'Outputs', baseline: high, unit: 'collection points', disaggregation: 'District', frequency: 'Quarterly spot-check', method: 'Field rating on a standard form' },
      { indicator: 'Illegal-dumpsite density, six urban districts', level: 'Outcomes', baseline: Math.round(100 * urbanDumps / urbanKm2) / 100, unit: 'dumpsites per km²', disaggregation: 'District, 500 m cell', frequency: 'Annual', method: 'Point count over district area' },
      { indicator: 'Waste points inside Gi* hot-spot cells', level: 'Outcomes', baseline: Math.round(1000 * hotPts / total) / 10, unit: '% of points', disaggregation: 'Hot-spot belt', frequency: 'Annual', method: 'Getis–Ord Gi*, 500 m grid, FDR 5%' },
      { indicator: 'Difference in dumpsite persistence, inside vs outside 500 m catchments', level: 'Impact', baseline: null, unit: 'percentage points (endline)', disaggregation: 'Catchment group', frequency: 'Baseline and endline', method: 'Re-survey of the same sites; difference-in-differences' },
      { indicator: 'Dumpsites within 10 m of water or a natural area', level: 'Safeguards', baseline: nature, unit: 'dumpsites', disaggregation: 'District', frequency: 'Every 6 months', method: 'Field distance band; sentinel-site visits' },
      { indicator: 'Tier 1 dumpsites due for field verification', level: 'Supervision', baseline: tier1, unit: 'sites per round', disaggregation: 'District', frequency: 'Each monitoring round', method: 'Priority tier rule; field verification log' },
    ];
  },
});

dash.calc('lessons_linked', {
  inputs: ['lessons', 'points', 'grid', 'gistar', 'dq', 'js_consistency'],
  title: 'Lessons linked to the records they concern',
  description: 'Each lesson with the number of records or cells in this dataset that it applies to.',
  fn: (lessons, points, grid, gistar, dq, consistency) => {
    const total = points.length + grid.reduce((s, r) => s + Number(r.n), 0);
    const dup = dq.find((r) => r.check === 'Public points sharing identical coordinates');
    const pii = dq.find((r) => r.check === 'Personal-data fields in shared tables');
    const shops = grid.filter((r) => r.class === 'Junk shop (collection centre)').reduce((s, r) => s + Number(r.n), 0);
    const aggs = grid.filter((r) => r.class === 'Aggregator').reduce((s, r) => s + Number(r.n), 0);
    const binned = points.filter((p) => typeof p.size === 'string' && /m2|Above|Below|-/.test(p.size)).length;
    const hot = gistar.filter((c) => c.hot === true).length;
    const link = {
      all: [total, 'all mapped sites'],
      dup: [dup ? dup.value : null, 'records sharing coordinates'],
      pii: [pii ? pii.value : null, 'personal-data fields left in shared tables'],
      agg: [aggs, `aggregator mapped, against ${shops} junk shops that sell to aggregators`],
      binned: [binned, 'public points with size stored as a text range'],
      hot: [hot, 'Gi* hot-spot cells reported on this page'],
      volcons: [(consistency.find((r) => r.pattern === 'Bands that cannot agree') || {}).n ?? null, 'junk shops with disagreeing volume bands'],
      idsburn: [points.filter((p) => p.class === 'Illegal dumpsite' && p.note_themes && /Burning reported/.test(p.note_themes)).length, 'dumpsites with burning noted only in free text'],
      none: [null, 'program-wide'],
    };
    return lessons.map((l) => ({ id: l.id, stage: l.stage, lesson: l.lesson, response: l.response, source: l.source, linked: link[l.link] ? link[l.link][0] : null, linked_what: link[l.link] ? link[l.link][1] : '' }));
  },
});
