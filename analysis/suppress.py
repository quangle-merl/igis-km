"""Small-cell suppression for private businesses (iGIS Guideline, Section 10.3).

Private businesses (junk shops, mini-MRFs, the aggregator, scrap-purchasing facilities and the city's list of
facilities) are published only as counts per 1 km grid cell, and cells with fewer than 5 businesses are not shown.
Totals by district (Da Nang) and by ward or commune (Nha Trang) are kept. Run this script last, on the output
folder written by prep.py, spatialstats.py and extend.py; it rewrites the cell-level files in place.

1 km cells are blocks of 2 x 2 cells of the 500 m analysis grid, so they share its origin (minimum easting and
northing of the mapped points, WGS 84 / UTM zone 49N).

Usage: python suppress.py <site folder>
"""
import csv, json, os, re, statistics, sys
from collections import Counter, defaultdict
from pyproj import Transformer

SITE = sys.argv[1]
MIN_N = 5
fwd = Transformer.from_crs(4326, 32649, always_xy=True)
inv = Transformer.from_crs(32649, 4326, always_xy=True)


def p(*parts):
    return os.path.join(SITE, *parts)


def load(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def save(path, obj):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))


def ij(cell):
    m = re.match(r'^(-?\d+)-(-?\d+)$', cell)
    return int(m.group(1)), int(m.group(2))


def origin(rows):
    """Grid origin recovered from 500 m cell ids and their centre coordinates."""
    xs, ys = [], []
    for r in rows:
        i, j = ij(r['cell'])
        e, n = fwd.transform(r['lon'], r['lat'])
        xs.append(e - (i + 0.5) * 500)
        ys.append(n - (j + 0.5) * 500)
    return statistics.median(xs), statistics.median(ys)


def to_1km(rows, value_keys, extra=None):
    """Sum 500 m rows into 1 km cells. Returns {cell_id: {lon, lat, <sums>}}."""
    x0, y0 = origin(rows)
    out = {}
    for r in rows:
        i, j = ij(r['cell'])
        I, J = i // 2, j // 2
        key = f'{I}-{J}'
        if key not in out:
            lon, lat = inv.transform(x0 + (I + 0.5) * 1000, y0 + (J + 0.5) * 1000)
            out[key] = {'cell': key, 'lon': round(lon, 5), 'lat': round(lat, 5), **{k: 0 for k in value_keys}, '_d': Counter()}
        for k in value_keys:
            out[key][k] += int(r.get(k) or 0)
        if extra:
            out[key]['_d'][r[extra]] += int(r.get(value_keys[0]) or 0)
    return out


def write_csv(path, rows, fields):
    with open(path, 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        for r in rows:
            w.writerow({k: r.get(k) for k in fields})


# ---------------------------------------------------------------- Da Nang businesses
grid = load(p('danang', 'data', 'grid.json'))
rows500 = grid['rows']
points = load(p('danang', 'data', 'points.json'))['rows']

# counts per occupied 500 m cell (all waste points, public and private), without cell ids or coordinates
occ = Counter()
for q in points:
    occ[q['cell']] += 1
for r in rows500:
    occ[r['cell']] += int(r['n'])
save(p('danang', 'data', 'cellcounts.json'), {
    'rows': [{'n': n} for n in sorted(occ.values(), reverse=True)],
    'meta': {'note': 'Number of waste points in each occupied 500 m cell, sorted; cell ids and locations are not published.'}})

# totals by district and class (no location)
by_dc = Counter()
for r in rows500:
    by_dc[(r['district'], r['class'])] += int(r['n'])
dist_rows = [{'cell': None, 'class': c, 'n': n, 'lon': None, 'lat': None, 'district': d} for (d, c), n in sorted(by_dc.items())]
save(p('danang', 'data', 'grid.json'), {'rows': dist_rows, 'meta': {
    'note': 'Private businesses counted by district and class. Cell-level counts are in grid1km.json.'}})

# 1 km cells, all private classes together, cells with fewer than 5 not shown
cells = to_1km(rows500, ['n'], extra='district')
shown = [c for c in cells.values() if c['n'] >= MIN_N]
hidden = [c for c in cells.values() if c['n'] < MIN_N]
km_rows = [{'cell': c['cell'], 'n': c['n'], 'lon': c['lon'], 'lat': c['lat'], 'district': c['_d'].most_common(1)[0][0]} for c in shown]
km_rows.sort(key=lambda r: (-r['n'], r['cell']))
save(p('danang', 'data', 'grid1km.json'), {'rows': km_rows, 'meta': {
    'cells_shown': len(km_rows), 'businesses_shown': sum(r['n'] for r in km_rows),
    'cells_suppressed': len(hidden), 'businesses_suppressed': sum(c['n'] for c in hidden),
    'rule': 'Private businesses per 1 km cell; cells with fewer than 5 are not shown (iGIS Guideline 10.3).'}})

dl = p('danang', 'downloads')
write_csv(os.path.join(dl, 'business_counts_1km.csv'), km_rows, ['cell', 'n', 'lon', 'lat', 'district'])
write_csv(os.path.join(dl, 'business_counts_by_district.csv'), dist_rows, ['district', 'class', 'n'])
old = os.path.join(dl, 'business_counts_500m.csv')
if os.path.exists(old):
    os.remove(old)

# Gi*: the count per cell is dropped, because public points are published as points and the difference
# would give the number of private businesses in each 500 m cell.
gi = load(p('danang', 'data', 'gistar.json'))
for r in gi['rows']:
    r.pop('n', None)
save(p('danang', 'data', 'gistar.json'), gi)
write_csv(os.path.join(dl, 'gistar_500m_cells.csv'), gi['rows'], ['cell', 'lon', 'lat', 'z', 'p_sim', 'hot'])

# ---------------------------------------------------------------- Da Nang: city list vs iGIS footprint
tri = load(p('data', 'dn_triangulation.json'))
c1 = to_1km(tri['cells'], ['igis', 'city_list'])
tri_rows = []
for c in c1.values():
    a, b = c['igis'], c['city_list']
    if max(a, b) < MIN_N:
        continue
    status = 'Both 5 or more' if min(a, b) >= MIN_N else ('iGIS 5 or more' if a >= MIN_N else 'City list 5 or more')
    tri_rows.append({'cell': c['cell'], 'lon': c['lon'], 'lat': c['lat'],
                     'igis': a if a >= MIN_N else None, 'city_list': b if b >= MIN_N else None, 'status': status})
tri['cells'] = sorted(tri_rows, key=lambda r: r['cell'])
tri['cells_note'] = '1 km cells with 5 or more businesses in at least one source; counts below 5 are shown as null.'
save(p('data', 'dn_triangulation.json'), tri)

# ---------------------------------------------------------------- Nha Trang
nt = load(p('data', 'nt_facilities.json'))
c1 = to_1km(nt['cells'], ['n'])
nt_rows = [{'cell': c['cell'], 'lon': c['lon'], 'lat': c['lat'], 'n': c['n']} for c in c1.values() if c['n'] >= MIN_N]
nt_hidden = [c for c in c1.values() if c['n'] < MIN_N]
nt['cells'] = sorted(nt_rows, key=lambda r: (-r['n'], r['cell']))
nt['cells_meta'] = {'cells_shown': len(nt_rows), 'facilities_shown': sum(r['n'] for r in nt_rows),
                    'cells_suppressed': len(nt_hidden), 'facilities_suppressed': sum(c['n'] for c in nt_hidden),
                    'rule': 'Facilities per 1 km cell; cells with fewer than 5 are not shown (iGIS Guideline 10.3).'}
nt['summary'].pop('cells', None)
save(p('data', 'nt_facilities.json'), nt)

print(json.dumps({'dn_1km': json.load(open(p('danang', 'data', 'grid1km.json')))['meta'],
                  'triangulation_cells': len(tri_rows), 'nt': nt['cells_meta']}, indent=1))
