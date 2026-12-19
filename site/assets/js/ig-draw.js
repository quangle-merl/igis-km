// Drawings: every element marked data-draw is filled here from the datasets and calculations.
// Colours (coral #FF5F4A, charcoal #414253, blue #51B8DE, green #3BC466, orange #F79646).
window.IG = window.IG || { layers: { ids: true, mcp: true, grid: true, ts: true, gaps: false, hot: false }, district: '' };
window.IG.color = { ids: '#FF5F4A', mcp: '#51B8DE', grid: '#3BC466', ts: '#414253', gaps: '#414253', hot: '#414253', t1: '#FF5F4A', t2: '#F79646', t3: '#ADD5A7', muted: '#B9BCC6', coral: '#FF5F4A', blue: '#51B8DE', green: '#3BC466' };
document.querySelectorAll('[data-sw]').forEach((s) => { s.style.background = window.IG.color[s.dataset.sw]; });
document.querySelectorAll('[data-sw="hot"]').forEach((s) => { s.style.background = 'transparent'; s.style.border = '2px solid ' + window.IG.color.hot; });
document.querySelectorAll('#map-controls input[data-layer]').forEach((cb) => {
  cb.addEventListener('change', () => { window.IG.layers[cb.dataset.layer] = cb.checked; dash.draw('map'); });
});
document.querySelectorAll('#district-select').forEach((sel) => {
  sel.addEventListener('change', () => { window.IG.district = sel.value; dash.draw('map'); dash.draw('bydist'); });
});
window.IG.tip = (el) => {
  let tip = el.querySelector('.ig-tip');
  if (!tip) { tip = document.createElement('div'); tip.className = 'ig-tip'; tip.hidden = true; el.appendChild(tip); }
  return {
    show(ev, lines) {
      tip.replaceChildren(...lines.map((t, i) => { const d = document.createElement('div'); d.textContent = t; if (i === 0) d.style.fontWeight = '600'; return d; }));
      tip.hidden = false;
      const box = el.getBoundingClientRect();
      let x = ev.clientX - box.left + 12, y = ev.clientY - box.top + 12;
      if (x + tip.offsetWidth > box.width) x = Math.max(0, ev.clientX - box.left - tip.offsetWidth - 12);
      if (y + tip.offsetHeight > box.height) y = Math.max(0, ev.clientY - box.top - tip.offsetHeight - 12);
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    },
    hide() { tip.hidden = true; },
  };
};
window.IG.failed = (el, msg) => { el.replaceChildren(); const p = document.createElement('p'); p.className = 'ig-note'; p.textContent = msg; el.appendChild(p); };

const intF = d3.format(','), pctF = (v) => v + '%';
const FMT = {
  total: intF, dumpsites: intF, mcps: intF, junkshops: intF, far500: intF, far500_pct: pctF, median_m: (v) => intF(v) + ' m', mcp_high_pct: pctF,
  top_cells: intF, cells: intF, top_share_pct: pctF, max_n: intF, gi_cells: intF, gi_km2: (v) => v.toFixed(1) + ' km²', gi_points: intF, gi_pct: pctF,
  inside: intF, outside: intF,
};
const spanDraw = (src) => (el) => {
  const k = dash.data(src);
  if (k.status === 'loading') return;
  el.classList.remove('dash-skeleton');
  if (k.status !== 'ok' || !k.data || !k.data.length) { el.textContent = '—'; return; }
  const v = k.data[0][el.dataset.field];
  el.textContent = v === null || v === undefined ? '—' : (FMT[el.dataset.field] || String)(v);
};
dash.draw('kpi', spanDraw('kpis'));
dash.draw('hot', spanDraw('hotspot'));
dash.draw('catch', spanDraw('catchment'));

const igTable = (tb, id, cols, filter) => {
  const s = dash.data(id);
  tb.replaceChildren();
  if (s.status !== 'ok') {
    if (s.status === 'error') { const tr = tb.insertRow(); const td = tr.insertCell(); td.colSpan = cols.length; td.textContent = 'These figures failed to load.'; }
    return;
  }
  (filter ? s.data.filter(filter) : s.data).forEach((r) => {
    const tr = tb.insertRow();
    cols.forEach(([f, fmt, num]) => { const c = tr.insertCell(); if (num) c.className = 'num'; const v = r[f]; c.textContent = v === null || v === undefined || v === '' ? '—' : (fmt ? fmt(v, r) : String(v)); });
  });
};
const tagCell = (tb, col, good) => tb.querySelectorAll('tr').forEach((tr) => {
  const c = tr.cells[col]; if (!c || c.colSpan > 1) return;
  const t = c.textContent; c.replaceChildren(); const sp = document.createElement('span'); sp.className = 'ig-tag'; sp.textContent = t;
  sp.style.color = good(t) ? 'var(--color-ok)' : 'var(--color-warn)'; c.appendChild(sp);
});

dash.draw('signals', (tb) => igTable(tb, 'signals', [['signal'], ['count', intF, 1], ['base', intF, 1], ['pct', pctF, 1]]));
dash.draw('district_ind', (tb) => igTable(tb, 'district_ind', [['district'], ['area_km2', (v) => v.toFixed(1), 1], ['dumpsites', intF, 1], ['dumps_per_km2', (v) => v.toFixed(2), 1], ['mcps', intF, 1], ['dumps_per_mcp', String, 1], ['far500_pct', pctF, 1], ['median_m', (v) => intF(v) + ' m', 1], ['near_nature', intF, 1], ['mcp_high_pct', pctF, 1]]));
dash.draw('tier1', (tb) => igTable(tb, 'priority', [['id'], ['district'], ['distance_m', intF, 1], ['size']], (r) => r.tier === 'Tier 1'));
dash.draw('dq', (tb) => { igTable(tb, 'dq', [['check'], ['value', String, 1], ['detail'], ['status']]); tagCell(tb, 3, (t) => t === 'Pass'); });
dash.draw('nni', (tb) => { igTable(tb, 'nni', [['class'], ['n', intF, 1], ['observed_m', intF, 1], ['expected_m', intF, 1], ['R', (v) => v.toFixed(2), 1], ['z', (v) => v.toFixed(1), 1], ['pattern']]); tagCell(tb, 6, (t) => t === 'Clustered'); });
dash.draw('gisens', (tb) => igTable(tb, 'gisens', [['study_area'], ['area_km2', (v) => intF(Math.round(v)), 1], ['hot_cells', intF, 1], ['points_pct', pctF, 1], ['overlap_with_main_pct', pctF, 1]]));
dash.draw('indicators', (tb) => igTable(tb, 'indicators', [['level'], ['indicator'], ['baseline', (v) => (Number.isInteger(v) ? intF(v) : String(v)), 1], ['unit'], ['disaggregation'], ['frequency'], ['method']]));
dash.draw('lessons', (tb) => igTable(tb, 'lessons_linked', [['id'], ['stage'], ['lesson'], ['response'], ['linked', (v, r) => intF(v) + ' ' + r.linked_what, 0], ['source']]));

dash.draw('uses', (ol) => {
  const s = dash.data('uses');
  ol.replaceChildren();
  if (s.status !== 'ok') { if (s.status === 'error') { const li = document.createElement('li'); li.textContent = 'This list failed to load.'; ol.appendChild(li); } return; }
  [...s.data].sort((a, b) => a.order - b.order).forEach((u) => {
    const li = document.createElement('li'); li.className = 'ig-use';
    const when = document.createElement('div'); when.className = 'ig-use-when'; when.textContent = u.when;
    const body = document.createElement('div');
    const who = document.createElement('div'); who.className = 'ig-use-who'; who.textContent = u.who;
    const what = document.createElement('div'); what.className = 'ig-text'; what.textContent = u.what + ' ' + u.use;
    const src = document.createElement('div'); src.className = 'ig-note'; src.textContent = 'Source: ' + u.source;
    body.append(who, what, src); li.append(when, body); ol.appendChild(li);
  });
});

dash.draw('map', (el) => {
  const P = dash.data('points'), G = dash.data('grid1km'), D = dash.data('districts'), Q = dash.data('gaps'), GI = dash.data('gistar');
  if ([P, G, D].some((x) => x.status === 'loading')) return;
  if ([P, G, D].some((x) => x.status !== 'ok')) { window.IG.failed(el, 'The map data failed to load.'); return; }
  el.replaceChildren();
  const IG = window.IG, C = IG.color;
  const fc = D.data;
  const W = Math.max(280, el.clientWidth), H = Math.round(Math.min(640, Math.max(380, W * 0.62)));
  const sel = IG.district ? fc.features.filter((f) => f.properties.district === IG.district) : [];
  const allPts = P.data.map((p) => [p.lon, p.lat]).concat(G.data.map((g) => [g.lon, g.lat]));
  const fitTo = sel.length ? { type: 'FeatureCollection', features: sel } : { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: allPts } };
  const proj = d3.geoMercator().fitExtent([[14, 14], [W - 14, H - 34]], fitTo);
  const path = d3.geoPath(proj);
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img')
    .attr('aria-label', 'Map of Da Nang showing illegal dumpsites, municipal collection points and the transfer station as points, private businesses as counts per 1 kilometre cell where a cell holds 5 or more, and optional Gi* hot-spot cells');
  svg.append('defs').append('clipPath').attr('id', 'ig-clip').append('rect').attr('width', W).attr('height', H);
  const g = svg.append('g').attr('clip-path', 'url(#ig-clip)');
  g.append('g').selectAll('path').data(fc.features).join('path').attr('d', path)
    .style('fill', (f) => f.properties.district === IG.district ? 'var(--color-panel)' : 'transparent')
    .style('stroke', 'var(--cds-chart-axis)').style('stroke-width', (f) => f.properties.district === IG.district ? 1.6 : 0.8);
  const tip = IG.tip(el);
  const inFocus = (d) => !IG.district || d.district === IG.district;
  const r = W < 500 ? 2.4 : 3.2;
  const square = (c, half = 250) => {
    const dLat = half / 111320, dLon = half / (111320 * Math.cos(c.lat * Math.PI / 180));
    const [x0, y0] = proj([c.lon - dLon, c.lat + dLat]), [x1, y1] = proj([c.lon + dLon, c.lat - dLat]);
    return `M${x0},${y0}H${x1}V${y1}H${x0}Z`;
  };
  if (IG.layers.grid) {
    const cells = G.data.filter(inFocus);
    const maxN = d3.max(cells, (c) => Number(c.n)) || 1;
    g.append('g').selectAll('path').data(cells).join('path').attr('d', (c) => square(c, 500))
      .style('fill', C.grid).style('fill-opacity', (c) => 0.2 + 0.55 * Number(c.n) / maxN).style('stroke', C.grid).style('stroke-width', 0.5)
      .on('pointermove', (ev, c) => tip.show(ev, ['Private businesses', `${c.n} in this 1 km cell`, `District: ${c.district}`]))
      .on('pointerleave', () => tip.hide());
  }
  if (IG.layers.hot && GI.status === 'ok') {
    g.append('g').selectAll('path').data(GI.data.filter((c) => c.hot === true)).join('path').attr('d', square)
      .style('fill', 'none').style('stroke', C.hot).style('stroke-width', 1.4)
      .on('pointermove', (ev, c) => tip.show(ev, ['Gi* hot-spot cell (500 m)', `z = ${c.z}, pseudo p = ${c.p_sim}`]))
      .on('pointerleave', () => tip.hide());
  }
  if (IG.layers.gaps && Q.status === 'ok') {
    g.append('g').selectAll('line').data(Q.data.filter((q) => q.distance_m > 500 && inFocus(q))).join('line')
      .attr('x1', (q) => proj([q.lon, q.lat])[0]).attr('y1', (q) => proj([q.lon, q.lat])[1])
      .attr('x2', (q) => proj([q.mcp_lon, q.mcp_lat])[0]).attr('y2', (q) => proj([q.mcp_lon, q.mcp_lat])[1])
      .style('stroke', C.gaps).style('stroke-width', 1.2).style('stroke-opacity', 0.85);
  }
  const layerOf = { 'Illegal dumpsite': 'ids', 'Municipal collection point': 'mcp', 'Municipal transfer station': 'ts' };
  const pts = P.data.filter((p) => IG.layers[layerOf[p.class]] && inFocus(p));
  const gapById = new Map(Q.status === 'ok' ? Q.data.map((q) => [q.id, q.distance_m]) : []);
  g.append('g').selectAll('circle').data(pts).join('circle')
    .attr('cx', (p) => proj([p.lon, p.lat])[0]).attr('cy', (p) => proj([p.lon, p.lat])[1])
    .attr('r', (p) => p.class === 'Municipal transfer station' ? r * 2.2 : r)
    .style('fill', (p) => C[layerOf[p.class]]).style('fill-opacity', 0.9)
    .style('stroke', 'var(--color-bg)').style('stroke-width', 0.6)
    .on('pointermove', (ev, p) => {
      const lines = [`${p.class} ${p.id}`, `District: ${p.district}`];
      if (p.size) lines.push(`Size: ${p.size}`);
      if (p.leakage) lines.push(`Leakage risk: ${p.leakage}; burning visible: ${p.burning}`);
      if (p.near_homes) lines.push(`Nearest homes or businesses: ${p.near_homes}`);
      if (p.near_nature) lines.push(`Distance to water or nature: ${p.near_nature}`);
      if (gapById.has(p.id)) lines.push(`Nearest collection point: ${intF(gapById.get(p.id))} m`);
      tip.show(ev, lines);
    })
    .on('pointerleave', () => tip.hide());
  if (!IG.district) {
    g.append('g').selectAll('text').data(fc.features.filter((f) => f.properties.district !== 'Hoa Vang')).join('text')
      .attr('x', (f) => path.centroid(f)[0]).attr('y', (f) => path.centroid(f)[1]).attr('text-anchor', 'middle')
      .style('font-weight', 600).style('paint-order', 'stroke').style('stroke', 'var(--color-bg)').style('stroke-width', 3)
      .text((f) => f.properties.district);
  }
  // scale bar and north arrow
  const c0 = proj.invert([W / 2, H / 2]);
  const mPerPx = (d3.geoDistance(proj.invert([W / 2 - 50, H / 2]), proj.invert([W / 2 + 50, H / 2])) * 6371008.8) / 100;
  const nice = [500, 1000, 2000, 5000, 10000].find((m) => m / mPerPx >= 60) || 10000;
  const len = nice / mPerPx, sx = 16, sy = H - 16;
  const sb = svg.append('g');
  sb.append('rect').attr('x', sx).attr('y', sy - 5).attr('width', len / 2).attr('height', 5).style('fill', 'var(--color-fg)');
  sb.append('rect').attr('x', sx + len / 2).attr('y', sy - 5).attr('width', len / 2).attr('height', 5).style('fill', 'var(--color-bg)').style('stroke', 'var(--color-fg)').style('stroke-width', 0.8);
  sb.append('text').attr('x', sx).attr('y', sy - 9).text('0');
  sb.append('text').attr('x', sx + len).attr('y', sy - 9).attr('text-anchor', 'middle').text(nice >= 1000 ? nice / 1000 + ' km' : nice + ' m');
  const na = svg.append('g').attr('transform', `translate(${W - 26},${H - 40})`);
  na.append('path').attr('d', 'M0,-14 L7,6 L0,1 L-7,6 Z').style('fill', 'var(--color-fg)');
  na.append('text').attr('y', 18).attr('text-anchor', 'middle').style('font-weight', 600).text('N');
  void c0;
});

dash.draw('bydist', (el) => {
  const B = dash.data('bydist');
  if (B.status === 'loading') return;
  if (B.status !== 'ok') { window.IG.failed(el, 'These counts failed to load.'); return; }
  el.replaceChildren();
  const IG = window.IG, C = IG.color;
  const keys = ['Illegal dumpsite', 'Municipal collection point', 'Junk shop', 'Other'];
  const col = { 'Illegal dumpsite': C.ids, 'Municipal collection point': C.mcp, 'Junk shop': C.grid, 'Other': C.ts };
  const byD = d3.rollup(B.data, (v) => Object.fromEntries(keys.map((k) => [k, d3.sum(v.filter((x) => x.group === k), (x) => x.n)])), (d) => d.district);
  const rows = Array.from(byD, ([district, o]) => ({ district, ...o, total: d3.sum(keys, (k) => o[k]) })).sort((a, b) => b.total - a.total);
  const W = Math.max(260, el.clientWidth), rowH = 30;
  const svg = d3.select(el).append('svg').attr('width', W).attr('role', 'img').attr('aria-label', 'Stacked bars of waste points by district and class');
  const labels = svg.append('g').selectAll('text').data(rows).join('text').text((d) => d.district);
  const lw = d3.max(labels.nodes(), (n) => n.getComputedTextLength()) || 80;
  const left = lw + 10, H = rows.length * rowH + 6;
  svg.attr('height', H);
  labels.attr('x', lw).attr('y', (d, i) => i * rowH + rowH / 2 + 4).attr('text-anchor', 'end');
  const x = d3.scaleLinear().domain([0, d3.max(rows, (d) => d.total)]).range([0, Math.max(60, W - left - 40)]);
  const tip = IG.tip(el);
  svg.append('g').attr('transform', `translate(${left},0)`).selectAll('g').data(d3.stack().keys(keys)(rows)).join('g').style('fill', (s) => col[s.key])
    .selectAll('rect').data((s) => s.map((v) => Object.assign(v, { key: s.key }))).join('rect')
    .attr('x', (v) => x(v[0])).attr('width', (v) => Math.max(0, x(v[1]) - x(v[0])))
    .attr('y', (v, i) => i * rowH + 5).attr('height', rowH - 10)
    .style('opacity', (v) => !IG.district || v.data.district === IG.district ? 1 : 0.3)
    .on('pointermove', (ev, v) => tip.show(ev, [v.data.district, `${v.key}: ${v[1] - v[0]}`, `All classes: ${v.data.total}`]))
    .on('pointerleave', () => tip.hide());
  svg.append('g').selectAll('text').data(rows).join('text')
    .attr('x', (d) => left + x(d.total) + 6).attr('y', (d, i) => i * rowH + rowH / 2 + 4).text((d) => d.total);
});

dash.draw('gaphist', (el) => {
  const Q = dash.data('gaps');
  if (Q.status === 'loading') return;
  if (Q.status !== 'ok') { window.IG.failed(el, 'The distances failed to load.'); return; }
  el.replaceChildren();
  const C = window.IG.color;
  const W = Math.max(260, el.clientWidth), H = 240, m = { t: 18, r: 10, b: 34, l: 34 };
  const top = Math.ceil(d3.max(Q.data, (q) => q.distance_m) / 100) * 100;
  const bins = d3.bin().domain([0, top]).thresholds(d3.range(100, top, 100))(Q.data.map((q) => q.distance_m));
  const x = d3.scaleLinear().domain([0, top]).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(bins, (b) => b.length)]).nice().range([H - m.b, m.t]);
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img')
    .attr('aria-label', 'Histogram of distance from each illegal dumpsite to the nearest municipal collection point, in 100 metre bands');
  svg.append('g').selectAll('line').data(y.ticks(4)).join('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y).attr('y2', y).style('stroke', 'var(--cds-chart-grid)');
  const tip = window.IG.tip(el);
  svg.append('g').selectAll('rect').data(bins).join('rect')
    .attr('x', (b) => x(b.x0) + 1).attr('width', (b) => Math.max(0, x(b.x1) - x(b.x0) - 2))
    .attr('y', (b) => y(b.length)).attr('height', (b) => y(0) - y(b.length))
    .style('fill', (b) => b.x0 >= 500 ? C.coral : C.muted)
    .on('pointermove', (ev, b) => tip.show(ev, [`${b.x0}–${b.x1} m`, `${b.length} dumpsites`]))
    .on('pointerleave', () => tip.hide());
  svg.append('line').attr('x1', x(500)).attr('x2', x(500)).attr('y1', m.t - 6).attr('y2', H - m.b).style('stroke', 'var(--cds-chart-reference)').style('stroke-dasharray', '4 3');
  svg.append('text').attr('x', x(500) + 4).attr('y', m.t + 2).text('500 m');
  const ticks = W < 420 ? d3.range(0, top + 1, 500) : d3.range(0, top + 1, 250);
  svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).tickValues(ticks).tickFormat(intF)).call((a) => a.select('.domain').style('stroke', 'var(--cds-chart-axis)'));
  svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4)).call((a) => a.select('.domain').remove());
  svg.append('text').attr('x', W - m.r).attr('y', H - 4).attr('text-anchor', 'end').text('metres');
});

const hbars = (el, rows, label, value, color, text, aria) => {
  const W = Math.max(260, el.clientWidth), rowH = 32;
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', rows.length * rowH + 6).attr('role', 'img').attr('aria-label', aria);
  const labels = svg.append('g').selectAll('text').data(rows).join('text').text(label);
  const lw = d3.max(labels.nodes(), (n) => n.getComputedTextLength()) || 80;
  labels.attr('x', lw).attr('y', (d, i) => i * rowH + rowH / 2 + 4).attr('text-anchor', 'end');
  return { svg, lw, rowH, W };
};

dash.draw('plastic', (el) => {
  const S = dash.data('plastic');
  if (S.status === 'loading') return;
  if (S.status !== 'ok') { window.IG.failed(el, 'These counts failed to load.'); return; }
  el.replaceChildren();
  const { svg, lw, rowH, W } = hbars(el, S.data, (d) => d.band, null, null, null, 'Bars of junk shops by share of plastic in their sales');
  const x = d3.scaleLinear().domain([0, d3.max(S.data, (d) => d.n)]).range([0, Math.max(60, W - lw - 50)]);
  svg.append('g').selectAll('rect').data(S.data).join('rect').attr('x', lw + 10).attr('y', (d, i) => i * rowH + 6).attr('height', rowH - 12)
    .attr('width', (d) => x(d.n)).style('fill', (d, i) => i === 0 ? window.IG.color.coral : window.IG.color.green);
  svg.append('g').selectAll('text').data(S.data).join('text').attr('x', (d) => lw + 16 + x(d.n)).attr('y', (d, i) => i * rowH + rowH / 2 + 4).text((d) => d.n);
});

dash.draw('coverage', (el) => {
  const S = dash.data('coverage');
  if (S.status === 'loading') return;
  if (S.status !== 'ok') { window.IG.failed(el, 'These figures failed to load.'); return; }
  el.replaceChildren();
  const { svg, lw, rowH, W } = hbars(el, S.data, (d) => d.band, null, null, null, 'Share of illegal dumpsites within 250, 500, 750 and 1000 metres of a collection point');
  const x = d3.scaleLinear().domain([0, 100]).range([0, Math.max(60, W - lw - 110)]);
  svg.append('g').selectAll('rect').data(S.data).join('rect').attr('x', lw + 10).attr('y', (d, i) => i * rowH + 7).attr('height', rowH - 14).attr('width', x(100)).style('fill', 'var(--cds-chart-grid)');
  svg.append('g').selectAll('rect').data(S.data).join('rect').attr('x', lw + 10).attr('y', (d, i) => i * rowH + 7).attr('height', rowH - 14)
    .attr('width', (d) => x(d.pct)).style('fill', (d) => d.metres === 500 ? window.IG.color.blue : window.IG.color.muted);
  svg.append('g').selectAll('text').data(S.data).join('text').attr('x', lw + 16 + x(100)).attr('y', (d, i) => i * rowH + rowH / 2 + 4).text((d) => `${d.pct}% (${d.n})`);
});

dash.draw('concentration', (el) => {
  const S = dash.data('cells500');
  if (S.status === 'loading') return;
  if (S.status !== 'ok') { window.IG.failed(el, 'The grid counts failed to load.'); return; }
  el.replaceChildren();
  const cells = S.data, total = d3.sum(cells, (c) => c.n);
  let run = 0;
  const pts = [{ x: 0, y: 0 }].concat(cells.map((c, i) => { run += c.n; return { x: (i + 1) / cells.length, y: run / total }; }));
  const W = Math.max(260, el.clientWidth), H = 240, m = { t: 12, r: 14, b: 34, l: 40 };
  const x = d3.scaleLinear().domain([0, 1]).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([0, 1]).range([H - m.b, m.t]);
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', 'Cumulative share of waste points by share of occupied 500 metre cells, densest first');
  svg.append('g').selectAll('line').data([0.25, 0.5, 0.75, 1]).join('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y).attr('y2', y).style('stroke', 'var(--cds-chart-grid)');
  svg.append('line').attr('x1', x(0)).attr('y1', y(0)).attr('x2', x(1)).attr('y2', y(1)).style('stroke', 'var(--cds-chart-reference)').style('stroke-dasharray', '4 3');
  svg.append('path').datum(pts).attr('d', d3.line().x((d) => x(d.x)).y((d) => y(d.y))).style('fill', 'none').style('stroke', window.IG.color.coral).style('stroke-width', 2.2);
  const k = cells.filter((c) => c.top).length, p10 = pts[k];
  if (p10) {
    svg.append('line').attr('x1', x(p10.x)).attr('x2', x(p10.x)).attr('y1', y(0)).attr('y2', y(p10.y)).style('stroke', window.IG.color.ts).style('stroke-dasharray', '3 3');
    svg.append('circle').attr('cx', x(p10.x)).attr('cy', y(p10.y)).attr('r', 4).style('fill', window.IG.color.ts);
    svg.append('text').attr('x', x(p10.x) + 6).attr('y', y(p10.y) + 14).text(`densest 10% of cells: ${d3.format('.1%')(p10.y)} of points`);
  }
  svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(4).tickFormat(d3.format('.0%'))).call((a) => a.select('.domain').style('stroke', 'var(--cds-chart-axis)'));
  svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('.0%'))).call((a) => a.select('.domain').remove());
  svg.append('text').attr('x', W - m.r).attr('y', H - 4).attr('text-anchor', 'end').text('share of occupied cells');
  const tip = window.IG.tip(el);
  svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).style('fill', 'transparent')
    .on('pointermove', (ev) => { const [mx] = d3.pointer(ev); const i = Math.max(1, Math.min(cells.length, Math.round(x.invert(mx) * cells.length))); tip.show(ev, [`Densest ${i} cells`, `${d3.format('.1%')(pts[i].y)} of all points`]); })
    .on('pointerleave', () => tip.hide());
});

dash.draw('tiers', (el) => {
  const B = dash.data('priority_by_district');
  if (B.status === 'loading') return;
  if (B.status !== 'ok') { window.IG.failed(el, 'These counts failed to load.'); return; }
  el.replaceChildren();
  const C = window.IG.color, keys = ['Tier 1', 'Tier 2', 'Tier 3'], col = { 'Tier 1': C.t1, 'Tier 2': C.t2, 'Tier 3': C.t3 };
  const byD = d3.rollup(B.data, (v) => Object.fromEntries(keys.map((k) => [k, d3.sum(v.filter((x) => x.tier === k), (x) => x.n)])), (d) => d.district);
  const rows = Array.from(byD, ([district, o]) => ({ district, ...o, total: d3.sum(keys, (k) => o[k]) })).sort((a, b) => b['Tier 1'] - a['Tier 1'] || b.total - a.total);
  const { svg, lw, rowH, W } = hbars(el, rows, (d) => d.district, null, null, null, 'Stacked bars of dumpsites by verification tier and district');
  const x = d3.scaleLinear().domain([0, d3.max(rows, (d) => d.total)]).range([0, Math.max(60, W - lw - 130)]);
  const tip = window.IG.tip(el);
  svg.append('g').attr('transform', `translate(${lw + 10},0)`).selectAll('g').data(d3.stack().keys(keys)(rows)).join('g').style('fill', (s) => col[s.key])
    .selectAll('rect').data((s) => s.map((v) => Object.assign(v, { key: s.key }))).join('rect')
    .attr('x', (v) => x(v[0])).attr('width', (v) => Math.max(0, x(v[1]) - x(v[0]))).attr('y', (v, i) => i * rowH + 6).attr('height', rowH - 12)
    .on('pointermove', (ev, v) => tip.show(ev, [v.data.district, `${v.key}: ${v[1] - v[0]}`]))
    .on('pointerleave', () => tip.hide());
  svg.append('g').selectAll('text').data(rows).join('text').attr('x', (d) => lw + 16 + x(d.total)).attr('y', (d, i) => i * rowH + rowH / 2 + 4)
    .text((d) => `Tier 1: ${d['Tier 1']} · all: ${d.total}`);
});
