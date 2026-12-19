# Analysis scripts

These scripts produce every data file used by the website. They are published so that each figure on the dashboards can be traced to the code that made it.

The source files they read are **not** in this repository: the field dataset and the city list contain owner names, phone numbers and street addresses. The outputs in `data/` and `site/` are what the scripts produce after the data rules in [`../docs/data-protection.md`](../docs/data-protection.md) have been applied.

## Requirements

Python 3.10 or later.

```bash
pip install -r requirements.txt
```

## Run order

Run from one working directory, with `out` as the output folder. Copy the outputs into the site folder and run `suppress.py` last: it rewrites the cell-level files so that no published file shows fewer than 5 private businesses in a cell. `extend.py` reads `out/districts.json` and `out/junkshops.json`, which `prep.py` writes.

| Step | Script | Arguments | Output |
|---|---|---|---|
| 1 | `prep.py` | `<final dataset dir>/ <district boundaries.geojson> out` | Points, grid counts, junk-shop attributes and districts for the Da Nang dashboard |
| 2 | `spatialstats.py` | `<final dataset dir>/ out` | Nearest-neighbour ratios (`nni.json`), Getis-Ord Gi* hot spots (`gistar.json`) and sensitivity runs (`gisens.json`) |
| 3 | `knowledge.py` | `out` | Lessons and evidence-of-use records, transcribed from project documents |
| 4 | `compose_cities.py` | `<COMPOSE database dir> <out json>` | District indicators for six cities |
| 5 | `extend.py` | `<final dataset dir> <city list 2020 json> <COMPOSE indicators json> out` | Da Nang triangulation, Nha Trang extension and the COMPOSE benchmark |
| 6 | `compose_geo.py` | `<COMPOSE database dir> <dvhcvn gis dir> <out json>` | District polygons with indicator values for the city map |
| 7 | `suppress.py` | `<site folder>` | Applies small-cell suppression: private businesses per 1 km cell only where a cell holds 5 or more, district and ward totals, Gi* without point counts |

`compose_geo.py` reuses the indicator definitions in `compose_cities.py`, so keep the two files in the same folder.

## Method notes

- Projected coordinates use WGS 84 / UTM zone 49N (EPSG:32649).
- Gi* uses 500 m cells, binary queen contiguity, 999 conditional permutations with a fixed seed (12345) and a Benjamini–Hochberg false discovery rate of 5%. Two sensitivity runs change the study area (bounding box; convex hull buffered by 1 km).
- COMPOSE values resting on answers from fewer than 30% of a district's aggregators are withheld, and their coverage is reported instead.

Further detail is in [`../docs/methods.md`](../docs/methods.md).
