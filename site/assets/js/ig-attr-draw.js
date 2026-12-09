// Drawings for the site-attribute analyses.
const A = {
  int: d3.format(','),
  pct: (v) => v + '%',
  span: (src, fmt) => (el) => {
    const k = dash.data(src);
    if (k.status === 'loading') return;
    el.classList.remove('dash-skeleton');
    if (k.status !== 'ok' || !k.data || !k.data.length) { el.textContent = '—'; return; }
    const v = k.data[0][el.dataset.field];
    el.textContent = v === null || v === undefined ? '—' : (fmt[el.dataset.field] || String)(v);
  },
  bar: (pct, color) => { const w = document.createElement('div'); w.className = 'ig-bar'; const b = document.createElement('span'); b.style.width = Math.max(0, Math.min(100, pct)) + '%'; b.style.background = color; w.appendChild(b); return w; },
  failRow: (tb, cols) => { const tr = tb.insertRow(); const td = tr.insertCell(); td.colSpan = cols; td.textContent = 'These figures failed to load.'; },
};
const AF = { iww_min: A.int, iww_max: A.int, target: A.int, per_shop: (v) => v.toFixed(1), shops_needed: A.int, tonnes_min: A.int, tonnes_max: A.int, open_bands: A.int, low_season_lower: A.int, good_day_higher: A.int, known: A.int, shops: A.int };
dash.draw('reach', A.span('js_target', AF));
dash.draw('vol', A.span('js_volume', AF));

dash.draw('reach_chart', (el) => {
  const S = dash.data('js_reach');
  if (S.status === 'loading') return;
  if (S.status !== 'ok') { window.IG.failed(el, 'These figures failed to load.'); return; }
  el.replaceChildren();
  const rows = S.data.filter((r) => r.district !== 'All districts');
  const W = Math.max(260, el.clientWidth), rowH = 30;
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', rows.length * rowH + 26).attr('role', 'img').attr('aria-label', 'Range of informal waste workers selling to junk shops, by district');
  const labels = svg.append('g').selectAll('text').data(rows).join('text').text((d) => d.district);
  const lw = d3.max(labels.nodes(), (n) => n.getComputedTextLength()) || 80;
  labels.attr('x', lw).attr('y', (d, i) => i * rowH + rowH / 2 + 4).attr('text-anchor', 'end');
  const x = d3.scaleLinear().domain([0, d3.max(rows, (d) => d.iww_max)]).nice().range([lw + 10, W - 120]);
  const tip = window.IG.tip(el);
  svg.append('g').selectAll('rect').data(rows).join('rect').attr('x', (d) => x(d.iww_min)).attr('width', (d) => Math.max(2, x(d.iww_max) - x(d.iww_min)))
    .attr('y', (d, i) => i * rowH + 8).attr('height', rowH - 16).attr('rx', 3).style('fill', window.IG.color.green)
    .on('pointermove', (ev, d) => tip.show(ev, [d.district, `${d.shops} junk shops`, `${A.int(d.iww_min)}–${A.int(d.iww_max)} informal waste workers`]))
    .on('pointerleave', () => tip.hide());
  svg.append('g').selectAll('rect').data(rows).join('rect').attr('x', (d) => x(0)).attr('width', (d) => Math.max(0, x(d.iww_min) - x(0)))
    .attr('y', (d, i) => i * rowH + 8).attr('height', rowH - 16).style('fill', window.IG.color.green).style('opacity', 0.35);
  svg.append('g').selectAll('text').data(rows).join('text').attr('x', (d) => x(d.iww_max) + 6).attr('y', (d, i) => i * rowH + rowH / 2 + 4)
    .text((d) => `${A.int(d.iww_min)}–${A.int(d.iww_max)} · ${d.shops} shops`);
  svg.append('g').attr('transform', `translate(0,${rows.length * rowH + 4})`).call(d3.axisBottom(x).ticks(4).tickFormat(A.int)).call((a) => a.select('.domain').style('stroke', 'var(--cds-chart-axis)'));
});

dash.draw('consistency', (tb) => {
  const S = dash.data('js_consistency');
  tb.replaceChildren();
  if (S.status !== 'ok') { if (S.status === 'error') A.failRow(tb, 2); return; }
  S.data.forEach((r, i) => { const tr = tb.insertRow(); if (i < 2) tr.style.fontWeight = '700'; tr.insertCell().textContent = r.pattern; const c = tr.insertCell(); c.className = 'num'; c.textContent = A.int(r.n); });
});

dash.draw('chain', (tb) => {
  const S = dash.data('js_chain');
  tb.replaceChildren();
  if (S.status !== 'ok') { if (S.status === 'error') A.failRow(tb, 4); return; }
  S.data.forEach((r) => {
    const tr = tb.insertRow(); tr.dataset.key = encodeURIComponent(r.kind) + ',' + encodeURIComponent(r.item);
    tr.insertCell().textContent = r.kind; tr.insertCell().textContent = r.item;
    const c = tr.insertCell(); c.className = 'num'; c.textContent = A.int(r.n);
    const b = tr.insertCell(); b.className = 'ig-barcell'; b.append(A.bar(r.pct, r.item === 'Low-value plastic' ? window.IG.color.coral : window.IG.color.green)); const t = document.createElement('span'); t.textContent = r.pct + '%'; b.append(t);
  });
});

dash.draw('segments', (tb) => {
  const S = dash.data('js_segments');
  tb.replaceChildren();
  if (S.status !== 'ok') { if (S.status === 'error') A.failRow(tb, 5); return; }
  S.data.forEach((r) => {
    const tr = tb.insertRow();
    tr.insertCell().textContent = r.segment;
    const a = tr.insertCell(); a.className = 'num'; a.textContent = A.int(r.shops);
    const b = tr.insertCell(); b.className = 'num'; b.textContent = A.int(r.low_value_plastic);
    tr.insertCell().textContent = r.main_districts || '—';
    tr.insertCell().textContent = r.action;
  });
});

dash.draw('drivers', (tb) => {
  const S = dash.data('mcp_drivers');
  tb.replaceChildren();
  if (S.status !== 'ok') { if (S.status === 'error') A.failRow(tb, 4); return; }
  S.data.forEach((r) => {
    const tr = tb.insertRow(); tr.dataset.key = encodeURIComponent(r.factor) + ',' + encodeURIComponent(r.category);
    if (r.category === 'Test of association') {
      tr.className = 'ig-testrow';
      tr.insertCell().textContent = r.factor;
      const c = tr.insertCell(); c.colSpan = 3;
      const sig = r.p <= 0.05;
      c.textContent = `χ² = ${r.chi2}, df = ${r.df}, p ${r.p <= 0.001 ? '< 0.001' : '= ' + r.p}, Cramér's V = ${r.cramers_v}: ${sig ? 'associated with high leakage risk' : 'no clear association'}`;
      return;
    }
    tr.insertCell().textContent = r.factor; tr.insertCell().textContent = r.category;
    const n = tr.insertCell(); n.className = 'num'; n.textContent = A.int(r.sites);
    const b = tr.insertCell(); b.className = 'ig-barcell'; b.append(A.bar(r.pct_high, window.IG.color.coral)); const t = document.createElement('span'); t.textContent = r.pct_high + '%'; b.append(t);
  });
});

dash.draw('matrix', (tb) => {
  const S = dash.data('ids_matrix');
  tb.replaceChildren();
  if (S.status !== 'ok') { if (S.status === 'error') A.failRow(tb, 6); return; }
  const max = d3.max(S.data, (r) => Math.max(r.d0_10, r.d10_25, r.d25_100, r.d100)) || 1;
  S.data.forEach((r) => {
    const tr = tb.insertRow();
    tr.insertCell().textContent = r.size;
    ['d0_10', 'd10_25', 'd25_100', 'd100'].forEach((f, i) => {
      const c = tr.insertCell(); c.className = 'num ig-heat'; c.textContent = A.int(r[f]);
      const a = r[f] / max; c.style.background = `rgba(255, 95, 74, ${(0.08 + 0.6 * a).toFixed(2)})`;
      if (i === 0 && r.size === 'Above 20 m²') { c.style.outline = '2px solid #414253'; c.style.outlineOffset = '-2px'; }
    });
    const t = tr.insertCell(); t.className = 'num'; t.textContent = A.int(r.total);
  });
});

dash.draw('themes', (tb) => {
  const S = dash.data('note_themes');
  tb.replaceChildren();
  if (S.status !== 'ok') { if (S.status === 'error') A.failRow(tb, 4); return; }
  S.data.forEach((r) => {
    const tr = tb.insertRow();
    tr.insertCell().textContent = r.class; tr.insertCell().textContent = r.theme;
    const n = tr.insertCell(); n.className = 'num'; n.textContent = A.int(r.n);
    const o = tr.insertCell(); o.className = 'num'; o.textContent = `${A.int(r.notes)} of ${A.int(r.records)}`;
  });
});

dash.draw('fieldsum', (tb) => {
  const S = dash.data('field_summary');
  tb.replaceChildren();
  if (S.status !== 'ok') { if (S.status === 'error') A.failRow(tb, 8); return; }
  S.data.forEach((r) => {
    const tr = tb.insertRow();
    tr.insertCell().textContent = r.class;
    [['records', A.int], ['coded_fields', A.int], ['coded_fill_pct', A.pct], ['others_answers', A.int], ['note_pct', A.pct], ['street_pct', A.pct], ['personal_fields_removed', A.int]].forEach(([f, fmt]) => {
      const c = tr.insertCell(); c.className = 'num'; const v = r[f]; c.textContent = v === null || v === undefined ? '—' : fmt(v);
    });
  });
});
