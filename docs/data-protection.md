# Data protection rules

The rules below follow the iGIS Guideline (November 2024), Table 10.1, and are applied in the analysis scripts before any file is written to `data/` or `site/`.

## What is never published

- Names of owners, workers or respondents
- Phone numbers and street addresses
- Free-text field notes (they are coded into themes first; only the theme labels are published)

## Private businesses

Junk shops (collection centres), mini material recovery facilities, market points and aggregators are private enterprises, many of them household businesses. They are published only as **counts per 500 m grid cell**. Their survey attributes (`junk_shop_attributes.csv`) carry a project identifier and district, with no coordinates, so a record cannot be placed on a map.

Cells are anchored at the minimum easting and northing of all mapped points (UTM zone 49N), so the grid is the same in every file.

## Public waste points

Municipal collection points, illegal dumpsites and the transfer station are public places. They are published with coordinates, because their location is what the city and the project act on.

## Third-party data

- **COMPOSE**: only district- and city-level summaries are published. Values resting on answers from fewer than 30% of a district's aggregators are withheld.
- **City list of scrap-purchasing facilities (2020)**: published only as counts by ward and by 500 m cell.

## Reporting a problem

If you find information in this repository that could identify a person or a private business, please open an issue without repeating the information, and it will be removed.
