"""iGIS extension and validation analyses.

Builds the published files for three further sources:
  A. Da Nang junk-shop list from the city (2020), checked against the iGIS field mapping (2022)
  B. Nha Trang extension of iGIS (2024): scrap-purchasing facilities mapped by field collaborators,
     plus the plastic-flow estimate and waste-composition sampling behind it
  C. COMPOSE research datasets (2019-2021) on informal aggregators in Vietnamese cities, used as a benchmark

Data rules (iGIS Guideline, Table 10.1) are applied to every source: names, phone numbers and
street addresses are dropped; private businesses are published only as counts per 500 m cell.
Usage: python extend.py <Final Dataset dir> <jk2020.json> <compose_ind.json> <out dir>
"""
import json, math, os, sys, collections
import numpy as np, pandas as pd, geopandas as gpd
from pyproj import Transformer
from shapely.geometry import Point, shape, mapping

SRC, JK, CMP, OUT = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
fw = Transformer.from_crs(4326, 32649, always_xy=True)
bw = Transformer.from_crs(32649, 4326, always_xy=True)

def save(name, obj):
    json.dump(obj, open(os.path.join(OUT, name), 'w'), ensure_ascii=False, separators=(',', ':'))

def metres(a, b):
    (lo1, la1), (lo2, la2) = a, b
    p1, p2 = math.radians(la1), math.radians(la2)
    dp, dl = p2 - p1, math.radians(lo2 - lo1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371008.8 * math.asin(math.sqrt(h))

def grid(origin_pts):
    ex, ny = fw.transform([p[0] for p in origin_pts], [p[1] for p in origin_pts])
    ox, oy = float(min(ex)), float(min(ny))
    def cell_of(lon, lat):
        e, n = fw.transform(lon, lat)
        cx, cy = int((e - ox) // 500), int((n - oy) // 500)
        clon, clat = bw.transform(ox + cx * 500 + 250, oy + cy * 500 + 250)
        return f'{cx}-{cy}', round(clon, 5), round(clat, 5)
    return cell_of

# ---------------------------------------------------------------- A. Da Nang
districts = json.load(open('out/districts.json'))
dpolys = [(f['properties']['district'], shape(f['geometry'])) for f in districts['features']]
def district_of(lon, lat):
    pt = Point(lon, lat)
    for name, g in dpolys:
        if g.contains(pt): return name
    return min(dpolys, key=lambda x: x[1].distance(pt))[0] + ' (nearest)'

VN = {'Hòa Vang': 'Hoa Vang', 'Sơn Trà': 'Son Tra', 'Cẩm Lệ': 'Cam Le', 'Thanh Khê': 'Thanh Khe',
      'Liên Chiểu': 'Lien Chieu', 'Ngũ Hành Sơn': 'Ngu Hanh Son', 'Hải Châu': 'Hai Chau'}
lst = json.load(open(JK))
for r in lst:
    r['district_en'] = VN[r['district']]
    ok = r['lat'] is not None and 15.85 < r['lat'] < 16.25 and 107.85 < r['lon'] < 108.35
    r['geo'] = ok

all_pts = pd.read_csv(SRC + '/01. All Waste Points.csv', encoding='utf-8-sig')
dn_cell = grid(list(zip(all_pts['Longitute'], all_pts['Latitude'])))
js = pd.read_csv(SRC + '/02. Collection Centers.csv', encoding='utf-8-sig')
igis = [(float(a), float(b)) for a, b in zip(js['Longitute'], js['Latitude'])]
other = []
for f in ['05. Mini MRFs.csv', '07. Aggregators.csv']:
    t = pd.read_csv(SRC + '/' + f, encoding='utf-8-sig')
    other += [(float(a), float(b)) for a, b in zip(t['Longitute'], t['Latitude'])]
igis_district = collections.Counter(district_of(*p).replace(' (nearest)', '') for p in igis)

geo = [r for r in lst if r['geo']]
dist_match = []
for r in geo:
    p = (r['lon'], r['lat'])
    d_js = min(metres(p, q) for q in igis)
    d_any = min(d_js, min(metres(p, q) for q in other))
    poly_d = district_of(*p)
    dist_match.append({'district': r['district_en'], 'd_junkshop': round(d_js), 'd_any_business': round(d_any),
                       'listed_district_agrees': poly_d.replace(' (nearest)', '') == r['district_en']})
bands = [50, 100, 250, 500]
match_rows = [{'band': f'Within {b} m', 'metres': b,
               'n': sum(m['d_any_business'] <= b for m in dist_match),
               'pct': round(100 * sum(m['d_any_business'] <= b for m in dist_match) / len(dist_match), 1)} for b in bands]
match_rows.append({'band': 'More than 500 m', 'metres': None, 'n': sum(m['d_any_business'] > 500 for m in dist_match),
                   'pct': round(100 * sum(m['d_any_business'] > 500 for m in dist_match) / len(dist_match), 1)})
med = float(np.median([m['d_any_business'] for m in dist_match]))
agree = sum(m['listed_district_agrees'] for m in dist_match)

by_d = []
for en in ['Hai Chau', 'Thanh Khe', 'Son Tra', 'Ngu Hanh Son', 'Lien Chieu', 'Cam Le', 'Hoa Vang']:
    L = [r for r in lst if r['district_en'] == en]
    G = [m for m in dist_match if m['district'] == en]
    by_d.append({'district': en, 'city_list': len(L), 'city_list_geo': sum(r['geo'] for r in L), 'igis': igis_district[en],
                 'difference': igis_district[en] - len(L),
                 'geo_within_100': sum(m['d_any_business'] <= 100 for m in G) if G else None})

# cells: iGIS junk shops vs georeferenced city-list shops
cells = {}
for lon, lat in igis:
    c, clon, clat = dn_cell(lon, lat); x = cells.setdefault(c, {'cell': c, 'lon': clon, 'lat': clat, 'igis': 0, 'city_list': 0}); x['igis'] += 1
for r in geo:
    c, clon, clat = dn_cell(r['lon'], r['lat']); x = cells.setdefault(c, {'cell': c, 'lon': clon, 'lat': clat, 'igis': 0, 'city_list': 0}); x['city_list'] += 1
for x in cells.values():
    x['status'] = 'Both sources' if x['igis'] and x['city_list'] else ('iGIS only' if x['igis'] else 'City list only')
cell_rows = sorted(cells.values(), key=lambda x: x['cell'])
geo_cells = [c for c in cell_rows if c['city_list']]
save('dn_triangulation.json', {
    'sources': [
        {'source': 'City list of scrap-purchasing facilities', 'type': 'Administrative list', 'period': '2020', 'count': len(lst),
         'note': f'{len(geo)} of {len(lst)} records ({round(100*len(geo)/len(lst))}%) carry coordinates; the rest have an address only.'},
        {'source': 'COMPOSE research survey (Nguyen et al., 2021)', 'type': 'Research dataset', 'period': 'Aug 2019 – Dec 2020', 'count': 259,
         'note': 'Aggregators surveyed in Da Nang (Table 2 of the data article; 254 with a known founding year).'},
        {'source': 'iGIS field mapping, PwP', 'type': 'Primary field data', 'period': '2022', 'count': len(igis),
         'note': f'Junk shops (collection centres); a further {len(other)} businesses were mapped as mini-MRFs or an aggregator.'},
    ],
    'by_district': by_d,
    'match': match_rows,
    'summary': {'geo': len(geo), 'listed': len(lst), 'median_m': round(med), 'within100': match_rows[1]['n'],
                'within100_pct': match_rows[1]['pct'], 'district_agree': agree, 'district_agree_pct': round(100 * agree / len(geo), 1),
                'cells_geo': len(geo_cells), 'cells_geo_both': sum(c['status'] == 'Both sources' for c in geo_cells),
                'igis_total': len(igis), 'list_total': len(lst)},
    'cells': cell_rows,
})

# ---------------------------------------------------------------- B. Nha Trang
G = SRC + '/Nha Trang Database/1. Data GIS/PL Nhatrang_Database/NTRANG project database.gdb'
pts = gpd.read_file(G, layer='PL_Nha_Trang').to_crs(4326)
wards = gpd.read_file(G, layer='RG_XaNTrang').to_crs(4326)
wards['ward'] = wards['Commune'].replace({'Phuong Long': 'Phuoc Long'})
wards['geometry'] = wards.geometry.simplify(0.0002, preserve_topology=True)
TYPE = {'Scrap collection facilities at level 1': 'Level-1 junk shop', 'Scrap collection facilities at level 2': 'Level-2 junk shop',
        'Specialized iron purchasing facility': 'Iron buyer', 'Facility for purchasing damaged fishing gear': 'Fishing-gear buyer',
        'Plastic pre-processing facility': 'Plastic pre-processor'}
pts['type'] = pts['phanloai'].map(TYPE)
pts['lon'] = pts.geometry.x; pts['lat'] = pts.geometry.y
j = gpd.sjoin(pts, wards[['ward', 'geometry']], how='left', predicate='within')
pts['ward'] = j['ward'].values
missing = pts['ward'].isna().sum()
if missing:
    for i in pts.index[pts['ward'].isna()]:
        pts.loc[i, 'ward'] = wards.loc[wards.distance(pts.loc[i, 'geometry']).idxmin(), 'ward']
nt_cell = grid(list(zip(pts['lon'], pts['lat'])))
nc = {}
for _, p in pts.iterrows():
    c, clon, clat = nt_cell(p['lon'], p['lat'])
    x = nc.setdefault(c, {'cell': c, 'lon': clon, 'lat': clat, 'n': 0, 'level1': 0, 'level2': 0, 'specialised': 0})
    x['n'] += 1
    x['level1' if p['type'] == 'Level-1 junk shop' else 'level2' if p['type'] == 'Level-2 junk shop' else 'specialised'] += 1
ward_rows = []
for w in wards['ward']:
    sub = pts[pts['ward'] == w]
    ward_rows.append({'ward': w, 'n': len(sub), 'level1': int((sub['type'] == 'Level-1 junk shop').sum()),
                      'level2': int((sub['type'] == 'Level-2 junk shop').sum()), 'specialised': int((~sub['type'].isin(['Level-1 junk shop', 'Level-2 junk shop'])).sum())})
ward_rows.sort(key=lambda r: -r['n'])
wards_gj = json.loads(wards[['ward', 'geometry']].to_json())
for f in wards_gj['features']:
    f['properties'] = {'ward': f['properties']['ward']}
    f.pop('id', None)
area_km2 = float(wards.to_crs(32649).area.sum() / 1e6)

# plastic-flow estimate, transcribed from 'Ver 2_Tinh toan khoi luong nhua phat sinh_Nha trang 9.5.xlsx'
gen = [
    {'source': 'Households', 'basis': '422,893 residents × 0.72 kg/person/day', 'waste_kg': 304483, 'plastic_share': 16.9, 'plastic_kg': 51458},
    {'source': 'Hotels and homestays', 'basis': '727 establishments by star rating', 'waste_kg': 34715, 'plastic_share': 20.3, 'plastic_kg': 7047},
    {'source': 'Restaurants', 'basis': '415 licensed restaurants × 60 kg/day', 'waste_kg': 24900, 'plastic_share': 14.6, 'plastic_kg': 3643},
    {'source': 'Markets', 'basis': 'Market waste', 'waste_kg': 21200, 'plastic_share': 15.1, 'plastic_kg': 3201},
    {'source': 'Businesses and production', 'basis': 'Business and production waste', 'waste_kg': 132000, 'plastic_share': 15.0, 'plastic_kg': 19840},
]
chain = [
    {'actor': 'Street sweepers', 'number': 700, 'per_person_kg': 2.0, 'high_value_t': 1.4, 'low_value_t': 0.0},
    {'actor': 'Informal waste collectors', 'number': 650, 'per_person_kg': 7.0, 'high_value_t': 4.225, 'low_value_t': 0.325},
    {'actor': 'Level-1 junk shops', 'number': 81, 'per_person_kg': 65.0, 'high_value_t': 5.265, 'low_value_t': 0.235},
    {'actor': 'Level-2 junk shops', 'number': 9, 'per_person_kg': None, 'high_value_t': 4.529, 'low_value_t': 0.325},
    {'actor': 'Plastic pre-processors', 'number': 2, 'per_person_kg': None, 'high_value_t': 5.0, 'low_value_t': 0.0},
]
summary_nt = {'facilities': int(len(pts)), 'wards': int(len(wards)), 'wards_with_facility': int(sum(r['n'] > 0 for r in ward_rows)),
              'cells': len(nc), 'area_km2': round(area_km2, 1), 'plastic_t_day': round(sum(g['plastic_kg'] for g in gen) / 1000, 1),
              'recycled_t_day': 6.96, 'leak_t_day': 1.12, 'recycled_pct': round(100 * 6.96 / (sum(g['plastic_kg'] for g in gen) / 1000), 1),
              'lvp_share_l1': round(100 * 0.235 / 5.5, 1), 'mapped_l1': int((pts['type'] == 'Level-1 junk shop').sum()),
              'mapped_l2': int((pts['type'] == 'Level-2 junk shop').sum()), 'calc_l1': 81, 'calc_l2': 9, 'compose_surveyed': 66}
types = pts['type'].value_counts()
save('nt_facilities.json', {
    'summary': summary_nt,
    'types': [{'type': t, 'n': int(types.get(t, 0))} for t in TYPE.values()],
    'wards': ward_rows, 'cells': sorted(nc.values(), key=lambda x: x['cell']),
    'generation': gen, 'chain': chain,
    'sampling': [
        {'unit': 'Households, Phuoc Long ward', 'n': 10, 'days': '2 days, April 2024'},
        {'unit': 'Households, Vinh Ngoc commune', 'n': 10, 'days': '2 days, April 2024'},
        {'unit': 'Hotels (1 to 4 stars)', 'n': 4, 'days': '2 days, April 2024'},
        {'unit': 'Restaurant', 'n': 1, 'days': '2 days, April 2024'},
        {'unit': 'Business', 'n': 1, 'days': '2 days, April 2024'},
    ],
})
save('nt_wards.geojson', wards_gj)

# ---------------------------------------------------------------- C. COMPOSE benchmark
cmp = {c['city']: c for c in json.load(open(CMP))}
t1 = {'Vinh': (31, 25.81), 'Nha Trang': (58, 34.48), 'Buon Ma Thuot': (57, 42.11), 'Da Nang': (254, 35.04), 'Ho Chi Minh City': (365, 47.67), 'Hanoi': (775, 7.87)}
t2 = {'Vinh': 35, 'Nha Trang': 66, 'Buon Ma Thuot': 63, 'Da Nang': 259, 'Ho Chi Minh City': 417, 'Hanoi': 674}
dn_js = json.load(open('out/junkshops.json'))['rows']
lvp = round(100 * sum('Low-value plastic' in (j.get('materials') or '') for j in dn_js) / len(dn_js), 1)
bench = []
for city in ['Da Nang', 'Nha Trang', 'Hanoi', 'Ho Chi Minh City', 'Buon Ma Thuot', 'Vinh']:
    c = cmp.get(city)
    bench.append({
        'city': city,
        'igis': {'Da Nang': f'{len(igis)} junk shops (2022)', 'Nha Trang': f'{len(pts)} facilities (2024)'}.get(city, '—'),
        'compose_count': c['aggregators'] if c else t2[city],
        'compose_basis': 'identified in the city dataset' if c else 'surveyed (data article, Table 2)',
        'after2015_pct': t1[city][1],
        'collectors_per_shop': {'Da Nang': 'about 8 (iGIS, band midpoints)', 'Nha Trang': '4–8 per level-1 shop; 15–25 per level-2 shop (iGIS survey)'}.get(city,
                               f"{c['familiar_collectors']} regular + {c['unknown_collectors']} occasional (COMPOSE)" if c else '—'),
        'low_value_plastic': {'Da Nang': f'{lvp}% trade low-value plastic (iGIS)', 'Nha Trang': f"{summary_nt['lvp_share_l1']}% of level-1 plastic tonnage is low-value (iGIS)"}.get(city,
                               f"{c['plastic_bag_pct']}% buy plastic bags (COMPOSE)" if c else '—'),
    })
save('compose_benchmark.json', {'rows': bench, 'compose_detail': list(cmp.values())})
print(json.dumps({'dn': {k: v for k, v in json.load(open(os.path.join(OUT, 'dn_triangulation.json')))['summary'].items()}, 'nt': summary_nt}, indent=1, ensure_ascii=False))
print(by_d)
