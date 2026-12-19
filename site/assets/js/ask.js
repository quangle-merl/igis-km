/* Ask iGIS-KM: question-and-answer page.
   Answers are fixed texts from ask-data.js; free-text questions are matched to the closest question by keywords.
   The map panel draws layers from the public data files of this site. */
(function () {
  'use strict';
  var QA = window.ASK_QA, TOPICS = window.ASK_TOPICS;
  var byId = {}; QA.forEach(function (x) { byId[x.id] = x; });

  var thread = document.getElementById('ask-thread');
  var form = document.getElementById('ask-form');
  var input = document.getElementById('ask-input');
  var topicsEl = document.getElementById('ask-topics');
  var srcEl = document.getElementById('ask-sources');
  var mapTitle = document.getElementById('ask-map-title');
  var mapNote = document.getElementById('ask-map-note');
  var legendEl = document.getElementById('ask-legend');
  var svg = d3.select('#ask-map');

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ------------------------------------------------------------ left panel
  TOPICS.forEach(function (t, i) {
    var items = QA.filter(function (x) { return x.topic === t.id; });
    var d = document.createElement('details');
    d.className = 'ask-topic';
    if (i === 0) d.open = true;
    d.innerHTML = '<summary>' + esc(t.label) + '<span>' + items.length + '</span></summary>' +
      '<ul>' + items.map(function (x) { return '<li><button type="button" data-q="' + x.id + '">' + esc(x.q) + '</button></li>'; }).join('') + '</ul>';
    topicsEl.appendChild(d);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]');
    if (b) { e.preventDefault(); ask(byId[b.getAttribute('data-q')], null); }
  });
  document.getElementById('ask-new').addEventListener('click', function () { thread.innerHTML = ''; welcome(); input.focus(); });

  // ------------------------------------------------------------ matching
  var STOP = 'a an and are as at be by can do does for from has have how i in is it its me of on or the this to was were what when where which who why will with you your about tell please there their they did dr le quang'.split(' ');
  function tokens(s) {
    return (s.toLowerCase().replace(/[^a-z0-9\u00c0-\u024f\- ]+/g, ' ').split(/[\s]+/))
      .map(function (w) { return w.replace(/^-+|-+$/g, ''); })
      .filter(function (w) { return w && STOP.indexOf(w) < 0; });
  }
  QA.forEach(function (x) { x._kw = tokens(x.kw); x._q = tokens(x.q); });
  function match(text) {
    var qt = tokens(text);
    if (!qt.length) return [];
    var scored = QA.map(function (x) {
      var s = 0;
      qt.forEach(function (w) {
        if (x._kw.indexOf(w) >= 0 || x._q.indexOf(w) >= 0) { s += 2; return; }
        if (w.length >= 4) {
          var hit = x._kw.concat(x._q).some(function (k) { return k.length >= 4 && (k.indexOf(w.slice(0, 5)) === 0 || w.indexOf(k.slice(0, 5)) === 0); });
          if (hit) s += 1;
        }
      });
      return { x: x, s: s, r: s / (2 * qt.length) };
    }).filter(function (o) { return o.s > 0; });
    scored.sort(function (a, b) { return b.s - a.s || b.r - a.r; });
    return scored;
  }

  // ------------------------------------------------------------ thread
  function bubble(cls, html) {
    var d = document.createElement('div');
    d.className = 'ask-msg ' + cls;
    d.innerHTML = html;
    thread.appendChild(d);
    thread.scrollTo({ top: Math.max(0, d.offsetTop - 12), behavior: 'smooth' });
    return d;
  }
  function chips(ids) {
    return '<div class="ask-chips">' + ids.filter(function (id) { return byId[id]; }).map(function (id) {
      return '<button type="button" data-q="' + id + '">' + esc(byId[id].q) + '</button>';
    }).join('') + '</div>';
  }
  function srcList(x) {
    return x.src.map(function (s) {
      return s[1] ? '<a href="' + esc(s[1]) + '"' + (/^https?:/.test(s[1]) ? ' rel="noopener" target="_blank"' : '') + '>' + esc(s[0]) + '</a>'
                  : '<span>' + esc(s[0]) + ' (internal report)</span>';
    });
  }
  function ask(x, typed) {
    if (!x) return;
    bubble('ask-user', esc(typed || x.q));
    var note = typed ? '<p class="ask-matched">Closest question in the evidence base: <b>' + esc(x.q) + '</b></p>' : '';
    bubble('ask-bot', '<div class="ask-who">iGIS-KM</div>' + note + '<div class="ask-answer">' + x.a + '</div>' +
      '<div class="ask-src"><b>Sources</b> ' + srcList(x).join('<i>·</i>') + '</div>' +
      '<div class="ask-next">Related questions</div>' + chips(x.next));
    srcEl.innerHTML = '<h3>Sources for this answer</h3><ul>' + srcList(x).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>';
    if (x.map) showLayer(x.map);
    if (history.replaceState) history.replaceState(null, '', '?q=' + x.id);
  }
  function welcome() {
    bubble('ask-bot', '<div class="ask-who">iGIS-KM</div><div class="ask-answer"><p>Ask about the knowledge management approach behind iGIS-KM, Dr. Le\u2019s research, the iGIS pilot in Da Nang, the iGIS Guideline, or the lessons learned.</p>' +
      '<p>Answers are fixed texts written from the project\u2019s documents, papers and data, and each one lists its sources. Pick a question below or on the left, or type your own.</p></div>' +
      chips(['what-is', 'km-npo', 'points', 'lessons-main']));
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    var m = match(text);
    if (m.length && m[0].s >= 2) { ask(m[0].x, text); return; }
    bubble('ask-user', esc(text));
    var sugg = (m.length ? m.slice(0, 3).map(function (o) { return o.x.id; }) : ['what-is', 'pilot-what', 'lessons-main']);
    bubble('ask-bot', '<div class="ask-who">iGIS-KM</div><div class="ask-answer"><p>That question is not covered in the evidence base yet. These are the closest topics:</p></div>' + chips(sugg));
  });

  // ------------------------------------------------------------ map
  var W = 360, H = 300, cache = {};
  svg.attr('viewBox', '0 0 ' + W + ' ' + H);
  function load(url) { if (!cache[url]) cache[url] = d3.json(url); return cache[url]; }
  function metres(a, b) { // equirectangular distance, adequate for a city
    var R = 6371000, la = (a[1] + b[1]) / 2 * Math.PI / 180;
    var dx = (b[0] - a[0]) * Math.PI / 180 * Math.cos(la) * R, dy = (b[1] - a[1]) * Math.PI / 180 * R;
    return Math.sqrt(dx * dx + dy * dy);
  }
  function legend(items) {
    legendEl.innerHTML = items.map(function (i) {
      return '<span><i style="background:' + i[0] + (i[2] ? ';border-radius:50%' : '') + '"></i>' + esc(i[1]) + '</span>';
    }).join('');
  }
  function frame(fc, pad) {
    var proj = d3.geoMercator().fitExtent([[pad, pad], [W - pad, H - pad]], fc);
    return { proj: proj, path: d3.geoPath(proj) };
  }
  function outlines(g, fc, path) {
    g.append('g').selectAll('path').data(fc.features).join('path')
      .attr('d', path).attr('fill', '#F4F6F8').attr('stroke', '#B7C3CC').attr('stroke-width', 0.7);
  }
  var current = null;
  var LAYERS = {
    dn_points: function (g) {
      return Promise.all([load('data/dn_districts.geojson'), load('danang/data/points.json')]).then(function (r) {
        var pts = r[1].rows, ext = { type: 'FeatureCollection', features: pts.map(function (p) { return { type: 'Feature', geometry: { type: 'Point', coordinates: [p.lon, p.lat] } }; }) };
        var f = frame(ext, 14); outlines(g, r[0], f.path);
        var col = { 'Illegal dumpsite': '#D1495B', 'Municipal collection point': '#2C5F7C', 'Municipal transfer station': '#1D2B36' };
        g.append('g').selectAll('circle').data(pts).join('circle')
          .attr('cx', function (p) { return f.proj([p.lon, p.lat])[0]; }).attr('cy', function (p) { return f.proj([p.lon, p.lat])[1]; })
          .attr('r', function (p) { return p['class'] === 'Municipal transfer station' ? 4 : 1.8; })
          .attr('fill', function (p) { return col[p['class']] || '#888'; }).attr('fill-opacity', 0.75);
        legend([['#D1495B', 'Illegal dumpsite (383)', 1], ['#2C5F7C', 'Municipal collection point (353)', 1], ['#1D2B36', 'Transfer station (1)', 1]]);
        return ['Da Nang: public waste points', 'Public sites only. Junk shops and other private businesses are not shown as points. Source: public_waste_points.csv.'];
      });
    },
    dn_hot: function (g) {
      return Promise.all([load('data/dn_districts.geojson'), load('danang/data/gistar.json')]).then(function (r) {
        var cells = r[1].rows;
        var sq = cells.map(function (c) {
          var dl = 250 / 111320, dg = 250 / (111320 * Math.cos(c.lat * Math.PI / 180));
          return { type: 'Feature', properties: c, geometry: { type: 'Polygon', coordinates: [[[c.lon - dg, c.lat - dl], [c.lon - dg, c.lat + dl], [c.lon + dg, c.lat + dl], [c.lon + dg, c.lat - dl], [c.lon - dg, c.lat - dl]]] } };
        });
        var fc = { type: 'FeatureCollection', features: sq };
        var f = frame(fc, 10); outlines(g, r[0], f.path);
        var nHot = cells.filter(function (c) { return c.hot; }).length;
        g.append('g').selectAll('path').data(sq).join('path').attr('d', f.path)
          .attr('fill', function (d) { return d.properties.hot ? '#D1495B' : '#DCE3E8'; })
          .attr('stroke', '#fff').attr('stroke-width', 0.3);
        legend([['#D1495B', 'Hot-spot cell (' + nHot + ')'], ['#DCE3E8', 'Other cell in the study area']]);
        return ['Da Nang: Getis\u2013Ord Gi* hot spots, 500 m grid', 'Main run (study area: convex hull of all points), 999 permutations, false discovery rate 5%. Source: gistar_500m_cells.csv.'];
      });
    },
    dn_gap: function (g) {
      return Promise.all([load('data/dn_districts.geojson'), load('danang/data/points.json')]).then(function (r) {
        var pts = r[1].rows;
        var mcp = pts.filter(function (p) { return p['class'] === 'Municipal collection point'; }).map(function (p) { return [p.lon, p.lat]; });
        var ids = pts.filter(function (p) { return p['class'] === 'Illegal dumpsite'; }).map(function (p) {
          var a = [p.lon, p.lat], best = Infinity;
          mcp.forEach(function (b) { var d = metres(a, b); if (d < best) best = d; });
          return { lon: p.lon, lat: p.lat, d: best };
        });
        var ds = ids.map(function (x) { return x.d; }).sort(d3.ascending);
        var med = d3.quantile(ds, 0.5), over500 = ds.filter(function (d) { return d > 500; }).length, over1k = ds.filter(function (d) { return d > 1000; }).length;
        var ext = { type: 'FeatureCollection', features: pts.map(function (p) { return { type: 'Feature', geometry: { type: 'Point', coordinates: [p.lon, p.lat] } }; }) };
        var f = frame(ext, 14); outlines(g, r[0], f.path);
        g.append('g').selectAll('circle').data(mcp).join('circle')
          .attr('cx', function (p) { return f.proj(p)[0]; }).attr('cy', function (p) { return f.proj(p)[1]; }).attr('r', 1.3).attr('fill', '#9FB0BD');
        var col = function (d) { return d > 1000 ? '#7A1E2C' : d > 500 ? '#D1495B' : d > 250 ? '#F0A35E' : '#F3D9A4'; };
        g.append('g').selectAll('circle').data(ids.sort(function (a, b) { return a.d - b.d; })).join('circle')
          .attr('cx', function (p) { return f.proj([p.lon, p.lat])[0]; }).attr('cy', function (p) { return f.proj([p.lon, p.lat])[1]; })
          .attr('r', 2.4).attr('fill', function (p) { return col(p.d); }).attr('stroke', '#fff').attr('stroke-width', 0.3);
        legend([['#F3D9A4', 'Under 250 m', 1], ['#F0A35E', '250\u2013500 m', 1], ['#D1495B', '500 m\u20131 km', 1], ['#7A1E2C', 'Over 1 km', 1], ['#9FB0BD', 'Collection point', 1]]);
        return ['Da Nang: distance from each dumpsite to the nearest collection point',
          'Computed on this page: median ' + Math.round(med) + ' m; ' + over500 + ' dumpsites over 500 m, ' + over1k + ' over 1 km. Straight-line distance.'];
      });
    },
    dn_business: function (g) {
      return Promise.all([load('data/dn_districts.geojson'), load('danang/data/grid1km.json')]).then(function (r) {
        var cells = r[1].rows, m = r[1].meta;
        var f = frame(r[0], 10); outlines(g, r[0], f.path);
        var sq = cells.map(function (c) {
          var dl = 500 / 111320, dg = 500 / (111320 * Math.cos(c.lat * Math.PI / 180));
          return { type: 'Feature', properties: c, geometry: { type: 'Polygon', coordinates: [[[c.lon - dg, c.lat - dl], [c.lon - dg, c.lat + dl], [c.lon + dg, c.lat + dl], [c.lon + dg, c.lat - dl], [c.lon - dg, c.lat - dl]]] } };
        });
        g.append('g').selectAll('path').data(sq).join('path').attr('d', f.path)
          .attr('fill', function (d) { return d.properties.n >= 10 ? '#1F7A70' : '#2A9D8F'; }).attr('fill-opacity', 0.8).attr('stroke', '#fff').attr('stroke-width', 0.5);
        legend([['#2A9D8F', '5–9 businesses per 1 km cell'], ['#1F7A70', '10 or more']]);
        return ['Da Nang: private businesses per 1 km cell', m.cells_shown + ' cells with 5 or more businesses are shown (' + m.businesses_shown + ' businesses). ' + m.cells_suppressed + ' cells with fewer than 5 (' + m.businesses_suppressed + ' businesses) are not shown; they are counted in the district totals. Source: business_counts_1km.csv.'];
      });
    },
    nt: function (g) {
      return Promise.all([load('data/nt_wards.geojson'), load('data/nt_facilities.json')]).then(function (r) {
        var cells = r[1].cells, m = r[1].cells_meta;
        var byWard = {}; r[1].wards.forEach(function (w) { byWard[w.ward] = w.n; });
        var wc = function (n) { return n >= 10 ? '#9CC3D6' : n >= 5 ? '#C4DCE7' : n >= 1 ? '#E3EEF3' : '#F4F6F8'; };
        var f = frame(r[0], 10);
        g.append('g').selectAll('path').data(r[0].features).join('path').attr('d', f.path)
          .attr('fill', function (w) { return wc(byWard[w.properties.ward] || 0); }).attr('stroke', '#B7C3CC').attr('stroke-width', 0.7);
        var sq = cells.map(function (c) {
          var dl = 500 / 111320, dg = 500 / (111320 * Math.cos(c.lat * Math.PI / 180));
          return { type: 'Feature', properties: c, geometry: { type: 'Polygon', coordinates: [[[c.lon - dg, c.lat - dl], [c.lon - dg, c.lat + dl], [c.lon + dg, c.lat + dl], [c.lon + dg, c.lat - dl], [c.lon - dg, c.lat - dl]]] } };
        });
        g.append('g').selectAll('path').data(sq).join('path').attr('d', f.path)
          .attr('fill', '#2C5F7C').attr('fill-opacity', 0.8).attr('stroke', '#fff').attr('stroke-width', 0.5);
        legend([['#C4DCE7', 'Ward or commune with 5–9 facilities'], ['#9CC3D6', '10 or more'], ['#2C5F7C', '1 km cell with 5 or more facilities']]);
        return ['Nha Trang: scrap-purchasing facilities, 2024', r[1].summary.facilities + ' facilities in ' + r[1].summary.wards + ' wards and communes. ' + m.cells_shown + ' cells with 5 or more facilities are shown; ' + m.facilities_suppressed + ' facilities in cells with fewer than 5 are counted only in ward totals. Source: nt_facilities.json.'];
      });
    }
  };
  function showLayer(key) {
    if (key === current || !LAYERS[key]) return;
    current = key;
    svg.selectAll('*').remove();
    var g = svg.append('g');
    LAYERS[key](g).then(function (t) {
      if (current !== key) return;
      mapTitle.textContent = t[0]; mapNote.textContent = t[1];
    }).catch(function () { mapTitle.textContent = 'Map'; mapNote.textContent = 'The map data could not be loaded.'; });
  }

  // ------------------------------------------------------------ start
  welcome();
  showLayer('dn_points');
  var start = (location.search.match(/[?&]q=([a-z0-9-]+)/) || [])[1];
  if (start && byId[start]) ask(byId[start], null);
})();
