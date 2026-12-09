# Prepares the iGIS PwP Da Nang dashboard files from the final waste-point dataset.
# Rules applied (iGIS Guideline, Nov 2024, Table 10.1): owner names and phone numbers dropped;
# junk shops, mini-MRFs and the aggregator (private enterprises) shared only as 500 m grid counts.
import json, sys, pandas as pd
from shapely.geometry import shape, Point, mapping, Polygon, MultiPolygon
from shapely.geometry.polygon import orient
from pyproj import Transformer
D = sys.argv[1]; B = sys.argv[2]; OUT = sys.argv[3]
CODE = open(__file__).read()
EN = {'Quận Liên Chiểu':'Lien Chieu','Quận Thanh Khê':'Thanh Khe','Quận Hải Châu':'Hai Chau','Quận Sơn Trà':'Son Tra',
      'Quận Ngũ Hành Sơn':'Ngu Hanh Son','Quận Cẩm Lệ':'Cam Le','Huyện Hòa Vang':'Hoa Vang'}
g = json.load(open(B))
dist = []
for l2 in g['level2s']:
    if l2['name'] not in EN: continue
    geom = shape({'type': l2['type'], 'coordinates': l2['coordinates']})
    dist.append((EN[l2['name']], geom))
def district(lon, lat):
    p = Point(lon, lat)
    for n, geom in dist:
        if geom.contains(p): return n
    # nearest district for points on the coast or border
    return min(dist, key=lambda d: d[1].distance(p))[0]
def write(name, rows, meta):
    json.dump({'rows': rows, 'meta': meta}, open(f'{OUT}/{name}.json', 'w'), ensure_ascii=False)
base_meta = [{'label': 'prep.py', 'value': CODE, 'type': 'code', 'lang': 'python'},
             {'label': 'Input', 'value': 'iDE Vietnam PwP waste-point inventory, final dataset (01–07 CSV files, 986 points)'}]
# districts
def cw(geom):  # d3-geo expects clockwise exterior rings
    g = geom.simplify(0.0006, preserve_topology=True)
    if isinstance(g, Polygon): return orient(g, sign=-1.0)
    return MultiPolygon([orient(p, sign=-1.0) for p in g.geoms])
feats = [{'type': 'Feature', 'properties': {'district': n}, 'geometry': mapping(cw(geom))} for n, geom in dist]
json.dump({'type': 'FeatureCollection', 'features': feats}, open(f'{OUT}/districts.json', 'w'))
r = lambda x: None if pd.isna(x) else str(x).strip()
# Field notes are free Vietnamese text and can hold names or phone numbers, so only coded themes are shared.
import re, unicodedata
def norm(t):
    return unicodedata.normalize('NFC', str(t)).lower().strip()
NO_BURN = r'(không|ko|k)\s*(có\s*)?đốt'
YES_BURN = r'(có|cí)\s*(đ[ốo]i?t|đóit)|đốt rác thường|đốt rất nhiều|vết tích của việc đốt|^đốt|đốt nilon|đốt gỗ|có đốt'
THEMES = {
    'Illegal dumpsite': [
        ('Burning reported', lambda t: bool(re.search(YES_BURN, t)) and not re.search(NO_BURN, t)),
        ('No burning reported', lambda t: bool(re.search(NO_BURN, t))),
        ('Plastic, foam or nylon dominant', lambda t: bool(re.search(r'nhựa|xốp|nilon|ni long|nilong|ni lông|nylon', t))),
        ('Construction waste present', lambda t: 'xây dựng' in t),
        ('Waste scattered over several piles', lambda t: bool(re.search(r'không tập trung|k tập trung|rải rác|lung tung|ngổn ngang|nhiều đống|nhiều chỗ', t))),
        ('Next to a river', lambda t: 'sông' in t),
        ('Bins present but waste dumped outside', lambda t: 'thùng rác' in t),
    ],
    'Municipal collection point': [
        ('Burning reported', lambda t: bool(re.search(r'đốt', t)) and not re.search(NO_BURN, t)),
        ('No burning reported', lambda t: bool(re.search(NO_BURN, t))),
        ('Collectors or cleaners present', lambda t: bool(re.search(r'người tới lấy|người nhặt|lao công|dọn|vệ sinh|người đến', t))),
        ('Next to a market, apartment block or school', lambda t: bool(re.search(r'chợ|chung cư|trường', t))),
        ('Next to a construction site or factory', lambda t: bool(re.search(r'công trường|nhà máy', t))),
        ('High waste density or leakage noted', lambda t: bool(re.search(r'rò rỉ|mật độ|rải rác', t))),
    ],
    'Junk shop (collection centre)': [
        ('Has its own truck or cart', lambda t: bool(re.search(r'xe tải|xe kéo|xe môi trường', t))),
        ('Mainly metal or electronic parts', lambda t: bool(re.search(r'kim lo|kim la|sắt thép|tôn cũ|linh kiện', t))),
        ('Mainly plastic bags or nylon', lambda t: bool(re.search(r'nilon|ni lông|nilong|ni long|bao gạo|xốp', t))),
        ('Owner declined to give details', lambda t: bool(re.search(r'không cho|ko cho|thái độ|không có số', t))),
        ('Uses the pavement or vacant land', lambda t: bool(re.search(r'chiếm dụng|vỉa hè|lề đường|đất trống', t))),
        ('Owner absent or shop moved', lambda t: bool(re.search(r'không có chủ|ko có chủ|dời đi', t))),
    ],
}
def themes_of(cls, text):
    if text is None or (isinstance(text, float) and pd.isna(text)): return None
    t = norm(text)
    hits = [name for name, test in THEMES.get(cls, []) if test(t)]
    return ';'.join(hits) if hits else 'Other note'
# 500 m grid in WGS 84 / UTM 49N, anchored at the minimum easting and northing of all 986 points
fw = Transformer.from_crs(4326, 32649, always_xy=True); bw = Transformer.from_crs(32649, 4326, always_xy=True)
_all = pd.read_csv(D + '01. All Waste Points.csv', encoding='utf-8-sig')
_ex, _ny = fw.transform(_all['Longitute'].values, _all['Latitude'].values)
OX, OY = float(_ex.min()), float(_ny.min())
def cell_of(lon, lat):
    ex, ny = fw.transform(lon, lat)
    cx, cy = int((ex - OX) // 500), int((ny - OY) // 500)
    clon, clat = bw.transform(OX + cx * 500 + 250, OY + cy * 500 + 250)
    return f'{cx}-{cy}', round(clon, 5), round(clat, 5)
# public / internal classes at point level
rows = []
m = pd.read_csv(D + '03. Municipal collection points.csv', encoding='utf-8-sig')
for i, x in m.iterrows():
    rows.append({'id': f'MCP-{i+1:03d}', 'class': 'Municipal collection point', 'lon': round(x['Longitute'], 5), 'lat': round(x['Latitude'], 5), '_raw': (x['Longitute'], x['Latitude']),
                 'district': district(x['Longitute'], x['Latitude']), 'size': r(x['Size in square meter_18']), 'bins': r(x['Number of containers/bins']),
                 'burning': r(x['Waste burning practices visible on site (yes or no)?']), 'leakage': r(x['Likelihood of waste leakage (high/medium/low)']),
                 'near_homes': r(x['Proximity to households/businesses']), 'near_nature': None,
                 'note_themes': themes_of('Municipal collection point', x['Other comments'])})
d = pd.read_csv(D + '04. Illegal dumpsite.csv', encoding='utf-8-sig')
for i, x in d.iterrows():
    rows.append({'id': f'IDS-{i+1:03d}', 'class': 'Illegal dumpsite', 'lon': round(x['Longitute'], 5), 'lat': round(x['Latitude'], 5), '_raw': (x['Longitute'], x['Latitude']),
                 'district': district(x['Longitute'], x['Latitude']), 'size': r(x['Size in square meter']), 'bins': None, 'burning': None,
                 'leakage': None, 'near_homes': None, 'near_nature': r(x['Distance to the body of nature (water, forest, and other...)']),
                 'note_themes': themes_of('Illegal dumpsite', x['Other comments'])})
t = pd.read_csv(D + '06. Municipal transfer stations.csv', encoding='utf-8-sig')
for i, x in t.iterrows():
    rows.append({'id': f'TS-{i+1:03d}', 'class': 'Municipal transfer station', 'lon': round(x['Longitute'], 5), 'lat': round(x['Latitude'], 5), '_raw': (x['Longitute'], x['Latitude']),
                 'district': district(x['Longitute'], x['Latitude']), 'size': r(x['Size in square meter_20']), 'bins': None, 'burning': None,
                 'leakage': None, 'near_homes': None, 'near_nature': None})
for row in rows:
    row['cell'], row['cell_lon'], row['cell_lat'] = cell_of(*row.pop('_raw'))
write('points', rows, base_meta + [{'label': 'Rule', 'value': 'Public infrastructure and dumpsites at point level; no names or phone numbers'}])
# restricted classes on a 500 m grid (UTM 49N)
cells = {}
for f, cls in [('02. Collection Centers.csv', 'Junk shop (collection centre)'), ('05. Mini MRFs.csv', 'Mini-MRF / market point'), ('07. Aggregators.csv', 'Aggregator')]:
    for _, x in pd.read_csv(D + f, encoding='utf-8-sig').iterrows():
        k = (cell_of(x['Longitute'], x['Latitude']), cls)
        cells[k] = cells.get(k, 0) + 1
grid = []
for ((cid, lon, lat), cls), n in sorted(cells.items()):
    grid.append({'cell': cid, 'class': cls, 'n': n, 'lon': lon, 'lat': lat, 'district': district(lon, lat)})
write('grid', grid, base_meta + [{'label': 'Rule', 'value': 'Private enterprises counted per 500 m cell (WGS 84 / UTM 49N, grid anchored at the minimum easting and northing of all 986 points); cell centre shown, not the business location'}])
# junk-shop attributes without location or contact details
c = pd.read_csv(D + '02. Collection Centers.csv', encoding='utf-8-sig')
js = []
for i, x in c.iterrows():
    sells = str(x['Who do they sell to?'])
    js.append({'id': f'CC-{i+1:03d}', 'district': district(x['Longitute'], x['Latitude']), 'size': r(x['Size of collection centers in square meter']),
               'workers': r(x['How many of IWWs?']), 'daily_volume': r(x['The volume of waste do they collect on a normal day']),
               'monthly_volume': r(x['The volume of waste do they collect on a month?']), 'plastic_share': r(x['How many % ratios of plastic collected is sold?']),
               'sells_to_aggregators': 'Aggregators' in sells, 'sells_to_recyclers': 'Waste recycling companies' in sells,
               'good_day_volume': r(x['The volume of waste do they collect on a good day']),
               'low_season_month': r(x['The volume of waste do they collect on a month of low season?']),
               'buys_from': r(x['Who do they buy waste from?']), 'sells_to': r(x['Who do they sell to?']),
               'materials': r(x['What type of material do they trade?']),
               'note_themes': themes_of('Junk shop (collection centre)', x['Other comments_2'])})
write('junkshops', js, base_meta + [{'label': 'Rule', 'value': 'Attributes only: no coordinates, names or phone numbers'}])
# completeness of every field in the source tables (counts only; no values)
files = {'Municipal collection point': '03. Municipal collection points.csv', 'Illegal dumpsite': '04. Illegal dumpsite.csv',
         'Junk shop (collection centre)': '02. Collection Centers.csv', 'Mini-MRF / market point': '05. Mini MRFs.csv',
         'Municipal transfer station': '06. Municipal transfer stations.csv', 'Aggregator': '07. Aggregators.csv'}
fields = []
for cls, f in files.items():
    t = pd.read_csv(D + f, encoding='utf-8-sig')
    for col in t.columns:
        if col in ('Longitute', 'Latitude', 'Waste Points'): continue
        kind = 'Personal data (removed)' if re.search(r'name and phone', col, re.I) else ('Others free text' if 'Others option' in col else ('Free-text note' if re.search(r'comment', col, re.I) else ('Street name' if col == 'WP location' else 'Coded field')))
        others = int((t[col].astype(str).str.strip() == 'Others').sum()) if kind == 'Coded field' else None
        fields.append({'class': cls, 'field': re.sub(r'_\d+$', '', col).strip(), 'kind': kind, 'filled': int(t[col].notna().sum()), 'records': len(t),
                       'filled_pct': round(100 * t[col].notna().sum() / len(t), 1), 'others_answers': others})
write('fields', fields, base_meta + [{'label': 'Rule', 'value': 'Counts of filled cells only; no values from personal-data or free-text fields'}])
print(len(rows), len(grid), sum(g['n'] for g in grid), len(js))
