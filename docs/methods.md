# Methods

## Framework

iGIS-KM joins three functions in one system:

1. **Monitoring and evaluation**: each mapped point is linked to the indicators it reports against.
2. **Knowledge management**: lessons are recorded at each stage of the data life cycle, together with the response taken, so that they are reused in later work.
3. **Programme management**: maps and counts feed work planning, targeting and partner decisions.

The knowledge management side builds on the model in Le & Tuamsuk (2025), *Information Development*, 41(1), 187–198, https://doi.org/10.1177/02666669231192855.

## Da Nang pilot

### Data collection

Field teams mapped waste points across the city in 2022 with mobile forms. Each record holds the point class, location and a set of structured attributes; junk shops were also interviewed about size, workforce, volumes, materials and buyers.

### Spatial analysis

- **Average nearest neighbour** (Clark–Evans R) for each class, in UTM zone 49N, with the convex hull of the class as the study area. R < 1 indicates clustering.
- **Local Getis-Ord Gi\*** on point counts in 500 m cells, binary queen contiguity, 999 conditional permutations (seed 12345), with Benjamini–Hochberg correction at a 5% false discovery rate. The main run uses cells intersecting the convex hull of all points; two sensitivity runs use the bounding box and the hull buffered by 1 km.

### Triangulation with the city list

The 2020 city list of scrap-purchasing facilities is compared with the 2022 field mapping by district and by 500 m cell, to show where each source records facilities the other does not.

## Nha Trang extension (2024)

Field collaborators mapped 97 scrap-purchasing facilities. The facility counts, combined with waste-composition sampling, give an estimate of the plastic passing through the informal chain.

## Six-city benchmark

District indicators from the COMPOSE survey of informal waste aggregators (2019–2021) place Da Nang and Nha Trang alongside Hanoi, Ho Chi Minh City, Buon Ma Thuot and Vinh. Values based on answers from fewer than 30% of a district's aggregators are withheld.

## Limitations

- The Da Nang mapping is a single snapshot (2022); facilities open and close often.
- Volumes reported by junk-shop owners are self-reported answer classes, not measurements.
- The COMPOSE and iGIS surveys used different instruments and years, so the benchmark compares patterns rather than exact values.
