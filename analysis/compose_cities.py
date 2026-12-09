"""District-level indicators from the COMPOSE datasets on informal waste aggregators (2019-2021).

Each indicator is a share of aggregators (with a base that excludes 'no information' answers where the
dataset records them) or an average weighted by the number of aggregators with information.
Usage: python compose_cities.py <Compose Database dir> <out json>
"""
import glob, json, sys
import openpyxl

SRC, OUT = sys.argv[1:3]
CITY = {'01': 'Hanoi', '02': 'Vinh', '03': 'Da Nang', '04': 'Nha Trang', '05': 'Buon Ma Thuot', '06': 'Ho Chi Minh City'}
# id, group, label, kind, column of the value, base: for a share, the columns whose sum is the base (the answers given);
# for an average, the column of 'no information'. Values resting on answers from fewer than 30% of a district's or
# city's aggregators are not shown (None) and their coverage is reported instead.
MIN_COVER = 0.30
IND = [
    ('village', 'Location', 'Inside a village', 'share', 8, [8, 9]),
    ('tubehouse', 'Location', 'In a tube-house area', 'share', 3, [2, 3, 4, 5]),
    ('car', 'Location', 'Reachable by car', 'share', 14, [14, 15]),
    ('sidewalk', 'Location', 'With a sidewalk in front', 'share', 10, [10, 11]),
    ('road7', 'Location', 'Front road wider than 7 m', 'share', 20, [17, 18, 19, 20]),
    ('restaurant', 'Sources within 500 m', 'Restaurant within 500 m', 'share', 21, [21, 22]),
    ('grocery', 'Sources within 500 m', 'Grocery within 500 m', 'share', 27, [27, 28]),
    ('school', 'Sources within 500 m', 'School within 500 m', 'share', 25, [25, 26]),
    ('hotel', 'Sources within 500 m', 'Hotel or motel within 500 m', 'share', 31, [31, 32]),
    ('after2015', 'Activity', 'Founded after 2015', 'share', 38, [35, 36, 37, 38]),
    ('before1991', 'Activity', 'Founded before 1991', 'share', 35, [35, 36, 37, 38]),
    ('days', 'Activity', 'Opening days per week', 'avg', 41, 42),
    ('regular', 'Activity', 'Regular collectors per aggregator', 'avg', 45, 46),
    ('occasional', 'Activity', 'Occasional collectors per aggregator', 'avg', 47, 48),
    ('staff', 'Activity', 'Employees living on site', 'avg', 43, 44),
    ('temporary', 'Premises', 'Temporary structure under tarpaulin', 'share', 55, [55, 56]),
    ('brick', 'Premises', 'Brick building', 'share', 59, [59, 60]),
    ('warehouse40', 'Premises', 'Warehouse larger than 40 m²', 'share', 73, [68, 70, 71, 72, 73]),
    ('floor100', 'Premises', 'Ground floor larger than 100 m²', 'share', 81, [78, 79, 80, 81]),
    ('paper', 'Materials bought', 'Paper', 'share', 84, [84, 85]),
    ('carton', 'Materials bought', 'Carton', 'share', 87, [87, 88]),
    ('metal', 'Materials bought', 'Metal', 'share', 90, [90, 91]),
    ('aluminium', 'Materials bought', 'Aluminium', 'share', 93, [93, 94]),
    ('copper', 'Materials bought', 'Copper', 'share', 96, [96, 97]),
    ('can', 'Materials bought', 'Cans', 'share', 99, [99, 100]),
    ('hardplastic', 'Materials bought', 'Hard plastic', 'share', 105, [105, 106]),
    ('bottle', 'Materials bought', 'Plastic bottles', 'share', 108, [108, 109]),
    ('bag', 'Materials bought', 'Plastic bags and sacks', 'share', 111, [111, 112]),
    ('migrant', 'Owner', 'Owner from another province', 'share', 128, [127, 128]),
    ('onsite', 'Owner', 'Owner lives on site', 'share', 130, [130, 131]),
    ('age50', 'Owner', 'Owner older than 50', 'share', 125, [123, 124, 125]),
    ('family', 'Owner', 'Took up the trade through family', 'share', 133, [133, 134, 135]),
]

def num(x):
    try: return float(x)
    except (TypeError, ValueError): return None

def values(rows):
    N = sum(num(r[1]) or 0 for r in rows)
    out, cover = {}, {}
    for iid, _, _, kind, c, base_def in IND:
        if kind == 'share':
            w = sum(num(r[c]) or 0 for r in rows)
            base = sum(num(r[b]) or 0 for r in rows for b in base_def)
            v = round(100 * w / base, 1) if base > 0 else None
        else:
            pairs = [(num(r[c]), (num(r[1]) or 0) - (num(r[base_def]) or 0)) for r in rows if num(r[c]) is not None]
            base = sum(w for _, w in pairs)
            v = round(sum(x * w for x, w in pairs) / base, 1) if base > 0 else None
        cv = round(base / N, 2) if N else 0
        cover[iid] = cv
        out[iid] = v if cv >= MIN_COVER else None
    return int(N), out, cover

cities = []
for f in sorted(glob.glob(SRC + '/*/COMPOSE_IWC/COMPOSE_IWC_*.xlsx')):
    code = f.split('COMPOSE_IWC_')[1][:2]
    ws = openpyxl.load_workbook(f, data_only=True)['Data']
    rows = [r for r in ws.iter_rows(values_only=True) if any(v not in (None, '') for v in r)][1:]
    N, city_vals, city_cover = values(rows)
    districts = []
    for r in rows:
        n, v, cv = values([r])
        districts.append({'district': str(r[0]).strip(), 'aggregators': n, **v, 'cover': cv})
    districts.sort(key=lambda d: -d['aggregators'])
    cities.append({'city': CITY[code], 'aggregators': N, 'districts': len(rows), 'values': city_vals, 'cover': city_cover, 'by_district': districts})

order = ['Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Nha Trang', 'Buon Ma Thuot', 'Vinh']
cities.sort(key=lambda c: order.index(c['city']))
json.dump({'indicators': [{'id': i, 'group': g, 'label': l, 'kind': k} for i, g, l, k, _, _ in IND], 'cities': cities},
          open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
for c in cities:
    print(c['city'], c['aggregators'], c['districts'], {k: c['values'][k] for k in ['bag', 'bottle', 'regular', 'after2015', 'migrant']})
