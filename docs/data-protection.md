# Data protection rules

The rules below follow the iGIS Guideline (November 2024), Table 10.1, and are applied in the analysis scripts before any file is written to `data/` or `site/`.

## What is never published

- Names of owners, workers or respondents
- Phone numbers and street addresses
- Free-text field notes (they are coded into themes first; only the theme labels are published)

## Private businesses

Junk shops (collection centres), mini material recovery facilities, market points and aggregators are private enterprises, many of them household businesses. Following Section 10.3 of the guideline, they are published only as:

- **counts by district** (Da Nang) or by ward or commune (Nha Trang), by class; and
- **counts per 1 km grid cell**, all classes together, and only for cells holding **5 or more** businesses. Cells with fewer than 5 are not shown; their businesses are still counted in the district or ward totals.

In Da Nang, 10 of 116 occupied 1 km cells meet the threshold (64 of 249 businesses); in Nha Trang, 4 of 52 cells (21 of 97 facilities).

Their survey attributes (`junk_shop_attributes.csv`) carry a project identifier and district, with no coordinates, so a record cannot be placed on a map. The analysis itself uses a 500 m grid, which is not published at business level. Cells are anchored at the minimum easting and northing of all mapped points (UTM zone 49N), and each 1 km cell is a block of 2 x 2 analysis cells.

Published 500 m files avoid indirect disclosure: the Gi* results omit the point count per cell, and the counts behind the densest-cell statistics are published without cell ids or locations.

## Public waste points

Municipal collection points, illegal dumpsites and the transfer station are public places. They are published with coordinates, because their location is what the city and the project act on.

## Third-party data

- **COMPOSE**: only district- and city-level summaries are published. Values resting on answers from fewer than 30% of a district's aggregators are withheld.
- **City list of scrap-purchasing facilities (2020)**: published only as counts by ward, and per 1 km cell where a cell holds 5 or more.

## Reporting a problem

If you find information in this repository that could identify a person or a private business, please open an issue without repeating the information, and it will be removed.
