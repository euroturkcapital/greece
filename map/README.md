# Street map data (projects map page, #map)

- `greece-1.pmtiles`: all of Greece and around it, zoom 4-10 (land, forests, lakes, main roads).
- `cities-1.pmtiles`: Athens/Attica and Thessaloniki in full detail, zoom 11-14 (every street with its name, buildings, parks, water, land use).
- `fonts/noto`, `fonts/notom`: Noto Sans letters (Latin + Greek) for street names, from github.com/protomaps/basemaps-assets (SIL Open Font License).
- Drawn by `js/mapgl.js` with MapLibre GL (`js/vendor/ml`, BSD licence) and pmtiles.js (BSD licence). Everything is served from this site; no map service is called.

Data: © OpenStreetMap contributors (ODbL), via Overture Maps Foundation release 2026-12-16.0 (some building shapes come from Microsoft/Google open building data through Overture). The credit «© OpenStreetMap · Overture Maps» must stay visible on the map.

How it was made (22 Dec 2026): Overture GeoParquet files on its public S3 bucket were read for the boxes
Attica 23.40,37.70,24.10,38.20 / Thessaloniki 22.85,40.55,23.08,40.70 / Greece 19.0,34.6,29.9,42.2 (land 12,31,38,47),
turned into line-delimited GeoJSON (roads: r 1 motorway/trunk ... 5 residential, 6 service, 7 pedestrian, 8 footway/path; names n (Greek) and ne (English)),
then into tiles with tippecanoe 2.49 (--no-tile-compression) and joined with tile-join.
Roads of each rank were tiled from their own first zoom (r5 from 12, r6 from 13, r7-8 and buildings at 14), because tippecanoe's per-feature minzoom dropped them.
To add a city: read the same Overture themes for its box, make the same layers, and add them to cities-1 (rename to cities-2 and change the name in js/mapgl.js so browsers don't keep the old file).
