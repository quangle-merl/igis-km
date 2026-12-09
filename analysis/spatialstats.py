# Spatial statistics for the iGIS PwP dashboard, following the iGIS Guideline (Nov 2024), Section 11.2.
# 1) Average nearest neighbour (Clark-Evans R) per class, UTM 49N, study area = convex hull of each class.
# 2) Local Getis-Ord Gi* on point counts per 500 m cell (grid anchored at the minimum easting/northing of all
#    986 points), binary queen contiguity, 999 conditional permutations (seed 12345), Benjamini-Hochberg FDR 5%.
#    Main run: cells intersecting the convex hull of all points. Sensitivity: bounding box; hull buffered by 1 km.
import json, sys, math
import numpy as np, pandas as pd
from pyproj import Transformer
from shapely.geometry import MultiPoint, box
import libpysal, esda
D = sys.argv[1]; OUT = sys.argv[2]
CODE = open(__file__).read()
fw = Transformer.from_crs(4326, 32649, always_xy=True); bw = Transformer.from_crs(32649, 4326, always_xy=True)
a = pd.read_csv(D + '01. All Waste Points.csv', encoding='utf-8-sig')
a['x'], a['y'] = fw.transform(a['Longitute'].values, a['Latitude'].values)
NAMES = {'Illegal dumpsite': 'Illegal dumpsite', 'Municipal collection points': 'Municipal collection point',
         'Collection Centers': 'Junk shop (collection centre)', 'Mini-MRF/Market waste points': 'Mini-MRF / market point'}
def clark_evans(xy):
    n = len(xy); hull = MultiPoint([tuple(p) for p in xy]).convex_hull; A = hull.area
    from scipy.spatial import cKDTree
    d, _ = cKDTree(xy).query(xy, k=2); obs = d[:, 1].mean()
    exp = 0.5 / math.sqrt(n / A); se = 0.26136 / math.sqrt(n * n / A)
    return n, obs, exp, obs / exp, (obs - exp) / se, A / 1e6
nni = []
classes = a['Waste Points'].value_counts()
for raw, label in NAMES.items():
    sub = a[a['Waste Points'] == raw]
    if len(sub) < 3: continue
    n, obs, exp, R, z, area = clark_evans(sub[['x', 'y']].values)
    nni.append({'class': label, 'n': int(n), 'observed_m': round(obs), 'expected_m': round(exp), 'R': round(R, 2), 'z': round(z, 2), 'hull_km2': round(area, 1), 'pattern': 'Clustered' if z < -1.96 else ('Dispersed' if z > 1.96 else 'Not different from random')})
n, obs, exp, R, z, area = clark_evans(a[['x', 'y']].values)
nni.append({'class': 'All waste points', 'n': int(n), 'observed_m': round(obs), 'expected_m': round(exp), 'R': round(R, 2), 'z': round(z, 2), 'hull_km2': round(area, 1), 'pattern': 'Clustered' if z < -1.96 else 'Not different from random'})
# Gi* on the 500 m grid
OX, OY = a['x'].min(), a['y'].min()
a['cx'] = ((a['x'] - OX) // 500).astype(int); a['cy'] = ((a['y'] - OY) // 500).astype(int)
counts = a.groupby(['cx', 'cy']).size().to_dict()
NX, NY = a['cx'].max(), a['cy'].max()
hull = MultiPoint(list(zip(a['x'], a['y']))).convex_hull
cellbox = lambda cx, cy: box(OX + cx * 500, OY + cy * 500, OX + cx * 500 + 500, OY + cy * 500 + 500)
def gistar(cells):
    idx = {c: i for i, c in enumerate(cells)}
    neigh = {i: [idx[(cx + dx, cy + dy)] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and (cx + dx, cy + dy) in idx] for (cx, cy), i in idx.items()}
    w = libpysal.weights.W(neigh, silence_warnings=True)
    yv = np.array([counts.get(c, 0) for c in cells], dtype=float)
    g = esda.G_Local(yv, w, transform='B', permutations=999, star=True, seed=12345)
    thr = esda.fdr(g.p_sim, 0.05)
    hot = {cells[i] for i in range(len(cells)) if g.p_sim[i] <= thr and g.Zs[i] > 0}
    return idx, yv, g, thr, hot
extents = {
    'Convex hull of all points (main run)': [(i, j) for i in range(-1, NX + 2) for j in range(-1, NY + 2) if cellbox(i, j).intersects(hull)],
    'Bounding box of all points': [(i, j) for i in range(NX + 1) for j in range(NY + 1)],
    'Convex hull buffered by 1 km': [(i, j) for i in range(-3, NX + 4) for j in range(-3, NY + 4) if cellbox(i, j).intersects(hull.buffer(1000))],
}
runs = {k: gistar(v) for k, v in extents.items()}
main = 'Convex hull of all points (main run)'
idx, yv, g, thr, hotmain = runs[main]
cells = extents[main]
gi = []
for (cx, cy), i in idx.items():
    hot = (cx, cy) in hotmain
    if hot or yv[i] > 0:
        lon, lat = bw.transform(OX + cx * 500 + 250, OY + cy * 500 + 250)
        gi.append({'cell': f'{cx}-{cy}', 'lon': round(lon, 5), 'lat': round(lat, 5), 'n': int(yv[i]), 'z': round(float(g.Zs[i]), 2), 'p_sim': round(float(g.p_sim[i]), 3), 'hot': hot})
sens = []
for k, (ix, y2, g2, t2, h2) in runs.items():
    pts = int(sum(counts.get(c, 0) for c in h2))
    sens.append({'study_area': k, 'cells': len(extents[k]), 'area_km2': round(len(extents[k]) * 0.25, 1), 'hot_cells': len(h2), 'hot_km2': round(len(h2) * 0.25, 1),
                 'points_in_hot': pts, 'points_pct': round(100 * pts / 986, 1), 'overlap_with_main_pct': round(100 * len(h2 & hotmain) / len(hotmain), 1)})
meta = [{'label': 'spatialstats.py', 'value': CODE, 'type': 'code', 'lang': 'python'},
        {'label': 'Input', 'value': 'iDE Vietnam PwP waste-point inventory, 01. All Waste Points.csv (986 points)'},
        {'label': 'Grid', 'value': f'{len(cells)} cells of 500 m intersecting the convex hull of all points ({len(cells) * 0.25:.1f} km2); FDR threshold p <= {thr:.4f}'}]
json.dump({'rows': nni, 'meta': meta}, open(f'{OUT}/nni.json', 'w'), ensure_ascii=False)
json.dump({'rows': gi, 'meta': meta}, open(f'{OUT}/gistar.json', 'w'), ensure_ascii=False)
json.dump({'rows': sens, 'meta': meta}, open(f'{OUT}/gisens.json', 'w'), ensure_ascii=False)
print(json.dumps(sens, indent=0))
hotc = [r for r in gi if r['hot']]
print(json.dumps(nni, indent=0))
hotc = [r for r in gi if r['hot']]
print('grid cells', len(cells), 'km2', len(cells) * .25, 'hot cells', len(hotc), 'km2', len(hotc) * .25, 'points in hot', sum(r['n'] for r in hotc), round(100 * sum(r['n'] for r in hotc) / 986, 1), 'share area', round(100 * len(hotc) / len(cells), 1), 'thr', thr)
