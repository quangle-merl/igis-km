// Small map helper for the iGIS pages: polygons plus grid cells (500 m unless opts.cellM is set), drawn with d3.
window.IGMap = (function () {
  function tip(el) {
    const t = document.createElement('div'); t.className = 'ig-tip'; t.style.display = 'none'; el.appendChild(t);
    return {
      show(ev, lines) {
        t.replaceChildren(...lines.map((l, i) => { const d = document.createElement('div'); if (i === 0) d.style.fontWeight = '700'; d.textContent = l; return d; }));
        const r = el.getBoundingClientRect();
        let x = ev.clientX - r.left + 12, y = ev.clientY - r.top + 12;
        t.style.display = 'block';
        if (x + t.offsetWidth > r.width) x = ev.clientX - r.left - t.offsetWidth - 12;
        t.style.left = x + 'px'; t.style.top = y + 'px';
      },
      hide() { t.style.display = 'none'; },
    };
  }

  // opts: polys (GeoJSON), labelProp, cells [{lon,lat,...}], fill(cell), tipLines(cell), height, polyTip(feature)
  function draw(el, opts) {
    el.replaceChildren();
    const W = Math.max(280, el.clientWidth), H = opts.height || Math.round(Math.min(560, Math.max(360, W * 0.8)));
    const proj = d3.geoMercator().fitExtent([[8, 8], [W - 8, H - 8]], opts.fitTo || opts.polys);
    const path = d3.geoPath(proj);
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', opts.label || 'Map');
    const t = tip(el);
    svg.append('g').selectAll('path').data(opts.polys.features).join('path').attr('d', path)
      .attr('fill', opts.polyFill || '#f3f1ec').attr('stroke', opts.polyStroke || '#9a958c').attr('stroke-width', 0.8)
      .on('pointermove', (ev, f) => { if (opts.polyTip) t.show(ev, opts.polyTip(f)); })
      .on('pointerleave', () => t.hide());
    const half = (opts.cellM || 500) / 2;
    const sq = (c) => {
      const dLat = half / 111320, dLon = half / (111320 * Math.cos(c.lat * Math.PI / 180));
      const a = proj([c.lon - dLon, c.lat + dLat]), b = proj([c.lon + dLon, c.lat - dLat]);
      return { x: a[0], y: a[1], w: Math.max(2, b[0] - a[0]), h: Math.max(2, b[1] - a[1]) };
    };
    svg.append('g').selectAll('rect').data(opts.cells || []).join('rect')
      .each(function (c) { const s = sq(c); d3.select(this).attr('x', s.x).attr('y', s.y).attr('width', s.w).attr('height', s.h); })
      .attr('fill', opts.fill).attr('stroke', '#fff').attr('stroke-width', 0.4).attr('opacity', 0.92)
      .on('pointermove', (ev, c) => t.show(ev, opts.tipLines(c)))
      .on('pointerleave', () => t.hide());
    if (opts.labelProp) {
      svg.append('g').selectAll('text').data(opts.polys.features.filter((f) => !opts.labelFilter || opts.labelFilter(f))).join('text')
        .attr('transform', (f) => `translate(${path.centroid(f)})`).attr('text-anchor', 'middle').attr('dy', '0.35em')
        .style('font-size', '11px').style('font-weight', '700').style('fill', '#414253').style('paint-order', 'stroke')
        .style('stroke', '#fff').style('stroke-width', '3px').style('pointer-events', 'none')
        .text((f) => f.properties[opts.labelProp]);
    }
    // scale bar
    const lat0 = proj.invert([W / 2, H / 2])[1];
    const p1 = proj.invert([20, H - 24]);
    const spanKm = (proj.invert([W - 8, H / 2])[0] - proj.invert([8, H / 2])[0]) * 111.32 * Math.cos(lat0 * Math.PI / 180);
    const km = [1, 2, 5, 10, 20, 50].find((k) => k >= spanKm / 8) || 50, dLon = (km * 1000) / (111320 * Math.cos(lat0 * Math.PI / 180));
    const x2 = proj([p1[0] + dLon, p1[1]])[0];
    const g = svg.append('g');
    g.append('line').attr('x1', 20).attr('x2', x2).attr('y1', H - 24).attr('y2', H - 24).attr('stroke', '#414253').attr('stroke-width', 2);
    g.append('text').attr('x', 20).attr('y', H - 30).text(km + ' km').style('font-size', '11px');
  }

  async function json(url) { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); }
  function onResize(fn) { let w = window.innerWidth, t; window.addEventListener('resize', () => { if (Math.abs(window.innerWidth - w) < 40) return; clearTimeout(t); t = setTimeout(() => { w = window.innerWidth; fn(); }, 250); }); }
  return { draw, json, onResize };
})();
