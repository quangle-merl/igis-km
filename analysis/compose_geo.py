"""Joins the COMPOSE district indicators to district boundaries (dvhcvn, level-2 units) for the city map.

Boundaries: https://github.com/daohoangson/dvhcvn (data/gis/<province>.json), simplified for the web.
Ho Chi Minh City: COMPOSE (2019-2020) reports District 2, District 9 and Thu Duc separately; they were merged
into Thu Duc City in 2021, so the three are combined for the map.
Usage: python compose_geo.py <Compose Database dir> <dvhcvn gis dir> <out json>
"""
import json, os, sys, unicodedata
from shapely.geometry import shape, mapping
import glob, openpyxl

SRC, GIS, OUT = sys.argv[1:4]
# reuse the indicator definitions and the values() function
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'compose_cities.py')).read()
ns = {}
exec(src[:src.index('cities = []')], ns)
values, IND = ns['values'], ns['IND']

PROV = {'Hanoi': '01', 'Ho Chi Minh City': '79', 'Da Nang': '48', 'Nha Trang': '56', 'Buon Ma Thuot': '66', 'Vinh': '40'}
CODE = {'01': 'Hanoi', '02': 'Vinh', '03': 'Da Nang', '04': 'Nha Trang', '05': 'Buon Ma Thuot', '06': 'Ho Chi Minh City'}
CITYPOLY = {'Nha Trang': 'Thành phố Nha Trang', 'Buon Ma Thuot': 'Thành phố Buôn Ma Thuột', 'Vinh': 'Thành phố Vinh'}
MERGE = {'Ho Chi Minh City': {'Thu Duc City': ['District 2', 'District 9', 'Thu Duc']}}

def key(name):
    n = unicodedata.normalize('NFD', name.replace('Đ', 'D').replace('đ', 'd'))
    n = ''.join(ch for ch in n if unicodedata.category(ch) != 'Mn').lower()
    for p in ['thanh pho ', 'thi xa ', 'quan ', 'huyen ', 'district ']:
        if n.startswith(p): n = n[len(p):]
    return n.replace(' city', '').replace("'", '').strip()

out = {'cities': []}
for f in sorted(glob.glob(SRC + '/*/COMPOSE_IWC/COMPOSE_IWC_*.xlsx')):
    city = CODE[f.split('COMPOSE_IWC_')[1][:2]]
    ws = openpyxl.load_workbook(f, data_only=True)['Data']
    rows = [r for r in ws.iter_rows(values_only=True) if any(v not in (None, '') for v in r)][1:]
    units = {}
    for r in rows:
        name = str(r[0]).strip()
        for target, parts in MERGE.get(city, {}).items():
            if name in parts: name = target
        units.setdefault(name, []).append(r)
    gis = json.load(open(f'{GIS}/{PROV[city]}.json'))
    polys = {key(l['name']): l for l in gis['level2s']}
    feats, unmatched = [], []
    for name, rs in units.items():
        n, v, cv = values(rs)
        k = key(CITYPOLY[city]) if city in CITYPOLY else key(name)
        l = polys.get(k)
        if l is None:
            unmatched.append(name); continue
        g = shape({'type': 'MultiPolygon', 'coordinates': l['coordinates']}).simplify(0.0006, preserve_topology=True)
        feats.append({'type': 'Feature', 'properties': {'district': name, 'aggregators': n, 'values': v, 'cover': cv,
                      'merged': ', '.join(MERGE.get(city, {}).get(name, []))}, 'geometry': mapping(g)})
    assert not unmatched, (city, unmatched)
    out['cities'].append({'city': city, 'units': len(feats), 'geo': {'type': 'FeatureCollection', 'features': feats}})
order = ['Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Nha Trang', 'Buon Ma Thuot', 'Vinh']
out['cities'].sort(key=lambda c: order.index(c['city']))
s = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
# round coordinates to 5 decimals (about 1 m)
import re
s = re.sub(r'(-?\d+\.\d{5})\d+', r'\1', s)
open(OUT, 'w').write(s)
print({c['city']: c['units'] for c in out['cities']}, round(len(s) / 1024), 'KB')
