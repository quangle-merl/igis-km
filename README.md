# iGIS-KM: Integrated GIS into Knowledge Management

[![Code: MIT](https://img.shields.io/badge/code-MIT-2C5F7C.svg)](LICENSE)
[![Data and docs: CC BY 4.0](https://img.shields.io/badge/data%20%26%20docs-CC%20BY%204.0-2A9D8F.svg)](LICENSE-DATA.md)

iGIS-KM links three things that programme teams usually keep apart: **where** services are delivered, **what results** are achieved, and **what lessons** are learned. This repository publishes the evidence base and dashboards from the iGIS pilot (Da Nang, 2023–2024) and its extensions, together with the analysis code and data rules behind them.

**Live site:** https://igis-km.drquang-le.workers.dev

## What is in this repository

| Folder | Contents |
|---|---|
| [`site/`](site/) | The static website: Da Nang dashboard, Nha Trang extension, six-city comparison, guideline summary, publications and a question-and-answer page (Ask iGIS-KM) |
| [`data/`](data/) | Public datasets behind the dashboards, with a data dictionary |
| [`analysis/`](analysis/) | Python scripts that turn the source datasets into the published files |
| [`docs/`](docs/) | Methods and data-protection rules |

## The evidence base

| Source | Period | What it holds |
|---|---|---|
| iGIS pilot, Plastic with Purpose (PwP), Da Nang | 2022 mapping; 2023–2024 pilot (14 months) | 986 waste points in six classes, each linked to the project's M&E indicators |
| Da Nang city list of scrap-purchasing facilities | 2020 | 338 facilities in 49 wards and communes, used to add context on the informal sector |
| Nha Trang extension | 2024 | 97 scrap-purchasing facilities mapped by field collaborators, with a plastic-flow estimate |
| COMPOSE research datasets | 2019–2021 | District-level summaries for six Vietnamese cities (cited, not redistributed) |

## Run the site locally

The site is plain HTML, CSS, JavaScript and JSON, with no build step.

```bash
cd site
python -m http.server 8000
# open http://localhost:8000
```

Pages must be served over HTTP; opening the files directly from disk blocks the data requests.

## Reproduce the analysis

See [`analysis/README.md`](analysis/README.md). The scripts expect the original project files, which contain personal data and are not published. The published outputs in `data/` and `site/` are the result of these scripts.

## Data protection

No names, phone numbers or exact locations of private businesses are published. Junk shops, mini material recovery facilities and the aggregator appear only as counts by district, or per 1 km grid cell where a cell holds 5 or more; free-text field notes are coded into themes. The full rules are in [`docs/data-protection.md`](docs/data-protection.md).

## Status

This repository is a public demonstration of the iGIS pilot evidence base and dashboards. It is not yet an openly released iGIS-KM toolkit; the toolkit (data model, templates and guidance under an open license) is planned work.

## How to cite

Use the "Cite this repository" button on GitHub, or see [`CITATION.cff`](CITATION.cff). The underlying framework draws on:

Le, Q. N., & Tuamsuk, K. (2025). Knowledge management model for nonprofit sector in Thailand. *Information Development*, 41(1), 187–198. https://doi.org/10.1177/02666669231192855

## License

- Code (`site/assets/js`, `analysis/`): [MIT](LICENSE)
- Data, text and documentation: [CC BY 4.0](LICENSE-DATA.md)
- COMPOSE-derived summaries remain subject to the terms of the original datasets (see [`data/README.md`](data/README.md)).

## Author

Quang Ngoc Le, PhD · [ORCID 0000-0001-6677-1885](https://orcid.org/0000-0001-6677-1885) · [LinkedIn](https://www.linkedin.com/in/drquang-le/) · [Google Scholar](https://scholar.google.com/citations?hl=en&user=q-Bh1CEAAAAJ)
