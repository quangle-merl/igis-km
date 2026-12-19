// Minimal runtime for the iGIS dashboard.
// Loads the published datasets, runs the calculations in assets/js/ig-*calcs.js
// and draws every element that carries a data-draw attribute.
(function () {
  const DATASETS = ['points', 'grid', 'grid1km', 'cellcounts', 'junkshops', 'districts', 'gistar', 'gisens', 'nni', 'lessons', 'uses', 'fields'];
  const raw = {}, calcs = {}, draws = {}, cache = {}, failed = {};
  let ready = false, loadError = false;

  function run(name) {
    document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => {
      try { draws[name](el); } catch (e) { console.error('Drawing ' + name + ' failed:', e); }
    });
  }

  window.dash = {
    calc(id, spec) { calcs[id] = spec; },
    data(id) {
      if (!ready) return { status: loadError ? 'error' : 'loading', data: [] };
      if (id in raw) return { status: 'ok', data: raw[id] };
      if (calcs[id]) {
        if (failed[id]) return { status: 'error', data: [] };
        if (!(id in cache)) {
          const inputs = calcs[id].inputs.map((i) => dash.data(i));
          if (inputs.some((r) => r.status !== 'ok')) { failed[id] = true; return { status: 'error', data: [] }; }
          try { cache[id] = calcs[id].fn(...inputs.map((r) => r.data)); }
          catch (e) { console.error('Calculation ' + id + ' failed:', e); failed[id] = true; return { status: 'error', data: [] }; }
        }
        return { status: 'ok', data: cache[id] };
      }
      return { status: 'error', data: [] };
    },
    draw(name, fn) {
      if (fn) { draws[name] = fn; if (ready) run(name); } else if (draws[name]) run(name);
    },
    calculations() { return Object.entries(calcs).map(([id, c]) => ({ id, title: c.title, description: c.description, inputs: c.inputs })); },
  };

  function drawAll() { Object.keys(draws).forEach(run); }

  window.addEventListener('DOMContentLoaded', () => {
    Promise.all(DATASETS.map((id) => fetch('data/' + id + '.json').then((r) => {
      if (!r.ok) throw new Error(id + ': HTTP ' + r.status);
      return r.json();
    }).then((j) => { raw[id] = j.rows ? j.rows : j; })))
      .then(() => { ready = true; drawAll(); document.documentElement.classList.add('dash-ready'); })
      .catch((e) => { console.error(e); loadError = true; ready = false; drawAll(); document.getElementById('load-error')?.removeAttribute('hidden'); });
  });

  let t = null, lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (Math.abs(window.innerWidth - lastW) < 40) return;
    clearTimeout(t);
    t = setTimeout(() => { lastW = window.innerWidth; if (ready) drawAll(); }, 250);
  });
})();
