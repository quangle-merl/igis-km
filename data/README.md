# Data

All files are UTF-8. Coordinates are WGS 84 longitude/latitude (EPSG:4326). The same files are served to the website from `site/data/` and `site/danang/`.

## `da-nang/`: iGIS pilot, Plastic with Purpose (PwP)

Field mapping in 2022, used as the evidence base for the 14-month pilot (2023–2024). 986 waste points in total.

| File | Rows | Description |
|---|---|---|
| `public_waste_points.csv` | 737 | Public waste points: 353 municipal collection points, 383 illegal dumpsites, 1 municipal transfer station |
| `business_counts_by_district.csv` | 15 | Private businesses by district and class: 237 junk shops, 11 mini-MRFs or market points, 1 aggregator |
| `business_counts_1km.csv` | 10 | Private businesses of all classes per 1 km cell; only the 10 cells with 5 or more are listed (64 of 249 businesses) |
| `junk_shop_attributes.csv` | 237 | Survey attributes of each junk shop, without name, phone, address or coordinates |
| `gistar_500m_cells.csv` | 465 | Getis-Ord Gi* result for every 500 m cell in the study area, without the point count |
| `lessons.csv` | 11 | Lessons recorded across the data life cycle and the response to each |
| `districts_2024.geojson` | 7 | District boundaries used for the district summaries |
| `dn_citylist_wards.json` | | City list of scrap-purchasing facilities (2020), counted by ward |
| `dn_triangulation.json` | | Comparison of the 2020 city list with the 2022 iGIS mapping, by district and by 1 km cell (cells with 5 or more in one source; counts below 5 shown as null) |

### Field dictionary

**public_waste_points.csv**

| Field | Meaning |
|---|---|
| `id` | Point identifier (prefix shows the class) |
| `class` | Municipal collection point, illegal dumpsite or municipal transfer station |
| `lon`, `lat` | Location |
| `district` | District (2022 boundaries) |
| `size` | Area class of the point |
| `bins` | Number of bins, in classes |
| `burning` | Signs of open burning (Yes/No) |
| `leakage` | Observed risk of leakage to the environment |
| `near_homes`, `near_nature` | Distance class to the nearest homes and to water or natural areas |
| `note_themes` | Field notes coded into themes; the free text is not published |
| `cell` | 500 m grid cell (column-row) |

**business_counts_by_district.csv**: `district`, `class`, `n`.

**business_counts_1km.csv**: `cell` (1 km cell, column-row), `n` (private businesses of all classes in the cell), `lon`/`lat` (cell centre), `district` (district holding most of the cell's businesses).

**junk_shop_attributes.csv**: `id`, `district`, `size`, `workers`, `daily_volume`, `good_day_volume`, `monthly_volume`, `low_season_month`, `plastic_share`, `buys_from`, `sells_to`, `sells_to_aggregators`, `sells_to_recyclers`, `materials`, `note_themes`. Multiple answers are separated by `;`. Volumes are the answer classes used in the survey.

**gistar_500m_cells.csv**: `cell`, `lon`/`lat` (cell centre), `z` (Gi* z-score), `p_sim` (permutation p-value), `hot` (significant hot spot after the false discovery rate correction). The number of points per cell is not published: subtracting the public points would give the number of private businesses in each cell.

## `nha-trang/`: extension of iGIS (2024)

| File | Description |
|---|---|
| `nt_facilities.json` | 97 scrap-purchasing facilities mapped by field collaborators, summarised by type and ward, and per 1 km cell where a cell holds 5 or more, with the plastic-flow estimate and waste-composition sampling |
| `nt_wards.geojson` | 25 ward boundaries |

## `vietnam-cities/`: COMPOSE benchmark

District-level summaries for Hanoi, Ho Chi Minh City, Da Nang, Nha Trang, Buon Ma Thuot and Vinh, derived from the COMPOSE survey of informal waste aggregators (2019–2021). The original records are not redistributed; the summaries remain subject to the terms of the source datasets.

| File | Description |
|---|---|
| `compose_cities.json` | Indicator definitions and city and district values |
| `compose_geo.json` | District polygons joined to the indicator values |

Cite the source when using these files:

- Nguyen, T. H., Nguyen, H., Nguyen, T. T., Le, T. T. T., & Nguyen, T. H. Y. (2021). Recyclable waste collection by informal sector in Vietnam: Dataset from Vinh, Nha Trang, Buon Ma Thuot, Da Nang, Ho Chi Minh and Hanoi Cities. *Data in Brief*, 36, 106979. https://doi.org/10.1016/j.dib.2021.106979
- COMPOSE datasets on DataSuds: Hanoi https://doi.org/10.23708/QVLEUZ · Ho Chi Minh City https://doi.org/10.23708/YRAASG · Da Nang https://doi.org/10.23708/CGLFIL · Nha Trang https://doi.org/10.23708/JUKOFI · Buon Ma Thuot https://doi.org/10.23708/8LFPT4 · Vinh https://doi.org/10.23708/WQUVXF

District boundaries are simplified from the dvhcvn project (https://github.com/daohoangson/dvhcvn).
