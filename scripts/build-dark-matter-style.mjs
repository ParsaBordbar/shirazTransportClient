// Generates src/map/darkMatter.style.json — a MapLibre port of CARTO's
// *raster* Dark Matter basemap (the `dark_all` tiles this app used to load
// from basemaps.cartocdn.com).
//
//   node scripts/build-dark-matter-style.mjs [path-or-url-to-upstream-gl-style]
//
// Why not just use CARTO's own Dark Matter GL style? Because it is a different
// design: bluish, wider roads (rgba(65,71,88)) versus the raster's near-black
// fills with thin grey casings. The raster look is what the app's duotone map
// filters were tuned against, so this script ports the raster CartoCSS rules
// (github.com/CartoDB/basemap-styles, cartocss/web-styles/dark-matter.tm2,
// BSD-3-Clause) layer by layer:
//
//   - colours / widths / dash patterns / zoom ranges come from the CartoCSS
//   - zoom: raster tiles are 256 px, GL tiles are 512 px, so raster zoom z
//     is the same scale as GL zoom z - 1. Every CartoCSS zoom is shifted by
//     -1 and widths are applied as `step` expressions so integer Leaflet zooms
//     reproduce the raster values exactly.
//   - data: OpenFreeMap's OpenMapTiles tiles (free, no key) — the same schema
//     the CartoCSS was written against.
//   - labels: taken from CARTO's GL style (symbol layers only) and recoloured
//     with the raster palette; fonts mapped to OpenFreeMap's Noto Sans stack.
//   - sprite: filled in at runtime from /public/map/dark-matter
//     (src/map/vectorStyles.ts).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const UPSTREAM =
  process.argv[2] ??
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

const OUT = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../src/map/darkMatter.style.json",
);

// ---- CartoCSS variables (dark-matter.tm2/style.mss) -----------------------

const C = {
  landmass: "#090909",
  water: "#262626",
  riversStroke: "#242424",
  urban: "#000000",
  buildings: "#000000",
  buildingOutline: "#111111",
  aeroways: "#111111",

  motorway: "#030303",
  motorwayCase: "#2a2a2a",
  motorwayCaseLowzoom: "#1a1a1a",
  main: "#030303",
  mainCase: "#2a2a2a",
  mainCaseLowzoom: "#1a1a1a",
  secondary: "#030303",
  secondaryCase: "#222222",
  secondaryCaseLowzoom: "#1a1a1a",
  street: "#191919",
  streetLowzoom: "#131313",
  minorCase: "#080808",
  path: "#262626",
  tunnel: "#040404",
  tunnelCase: "#1a1a1a",
  rail: "#1a1a1a",
  railDash: "#000000",
  motorwayRampLowzoom: "#030303",
  minorRampHighzoom: "#030303",

  admin0_3: "#222222",
  admin0_4: "#292929",
  admin0_6: "#0e0e0e",
  admin0_7: "#292929",
  admin1Low: "#222222",
  admin1High: "#292929",

  // labels
  placeText: "#444444",
  placeHalo: "#191919",
  countryText: "#3a3a3a",
  countryHalo: "#111111",
  stateText: "#3c3c3c",
  stateHalo: "#111111",
  marineText: "#555555",
  marineHalo: "rgba(50,50,50,0.8)",
  waterText: "#444444",
  waterHalo: "#090909",
  roadText: "#333333",
  roadHalo: "#030303",
  poiText: "#444444",
  poiHalo: "#111111",
};

// Road widths by raster zoom (style.mss).
const HWY = {
  7: 0.5,
  8: 0.5,
  9: 0.5,
  10: 2.5,
  11: 3,
  12: 3,
  13: 4,
  14: 5,
  15: 6,
  16: 8,
  17: 12,
  18: 20,
};
const MAJ = {
  7: 0.5,
  8: 0.5,
  10: 0.5,
  11: 2,
  12: 2.5,
  13: 3,
  14: 4,
  15: 5,
  16: 7,
  17: 10,
  18: 15,
};
const SEC = {
  10: 0.5,
  11: 0.5,
  12: 1.5,
  13: 2,
  14: 3,
  15: 4.5,
  16: 6,
  17: 10,
  18: 15,
};
const MIN = { 12: 0.5, 13: 0.5, 14: 1, 15: 2.5, 16: 3, 17: 5, 18: 10 };

// ---- helpers ---------------------------------------------------------------

const ZOOM_SHIFT = -1;
const g = (rasterZoom) => Math.max(0, rasterZoom + ZOOM_SHIFT);

/** `{rasterZoom: value}` → step expression in GL zoom. */
const step = (table) => {
  const zooms = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);
  const expr = ["step", ["zoom"], table[zooms[0]]];
  for (const z of zooms.slice(1)) expr.push(g(z), table[z]);
  return expr;
};

const LINE = { "line-cap": "round", "line-join": "round" };

const line = (id, { filter, minzoom, maxzoom, layout, paint }) => ({
  id,
  type: "line",
  source: "openmaptiles",
  "source-layer": "transportation",
  ...(minzoom !== undefined ? { minzoom: g(minzoom) } : {}),
  ...(maxzoom !== undefined ? { maxzoom: g(maxzoom) + 1 } : {}),
  filter,
  layout: { ...LINE, ...layout },
  paint,
});

const isLine = ["==", ["geometry-type"], "LineString"];
const cls = (...classes) => ["match", ["get", "class"], classes, true, false];
const noRamp = ["!=", ["coalesce", ["get", "ramp"], 0], 1];
const ramp = ["==", ["get", "ramp"], 1];
const tunnel = ["==", ["get", "brunnel"], "tunnel"];
const all = (...f) => ["all", ...f];

/** Colour that switches to the tunnel colour for brunnel=tunnel. */
const tunnelOr = (colour, tunnelColour) => [
  "case",
  tunnel,
  tunnelColour,
  colour,
];

// ---- layers (CartoCSS order: landuse, boundary, water, waterway, aeroway,
// building, transportation ::case, transportation ::fill, labels) ----------

const layers = [];

layers.push({
  id: "background",
  type: "background",
  paint: { "background-color": C.landmass },
});

// urban areas
layers.push({
  id: "landuse_residential",
  type: "fill",
  source: "openmaptiles",
  "source-layer": "landuse",
  minzoom: g(6),
  filter: ["==", ["get", "class"], "residential"],
  paint: {
    "fill-color": C.urban,
    "fill-opacity": step({ 6: 0.4, 13: 0.35, 16: 0.15 }),
  },
});

// green areas are the landmass colour in Dark Matter — nothing to draw.

// country boundaries
layers.push({
  id: "boundary_country_outline",
  type: "line",
  source: "openmaptiles",
  "source-layer": "boundary",
  minzoom: g(6),
  filter: all(
    ["==", ["get", "admin_level"], 2],
    ["!=", ["get", "maritime"], 1],
  ),
  paint: {
    "line-color": C.admin0_6,
    "line-width": 8,
    "line-opacity": 0.5,
  },
});

layers.push({
  id: "boundary_country",
  type: "line",
  source: "openmaptiles",
  "source-layer": "boundary",
  filter: all(
    ["==", ["get", "admin_level"], 2],
    ["!=", ["get", "maritime"], 1],
  ),
  paint: {
    "line-color": step({ 0: C.admin0_3, 4: C.admin0_4, 6: C.admin0_7 }),
    "line-width": step({ 0: 1, 6: 1.5 }),
  },
});

layers.push({
  id: "boundary_country_disputed",
  type: "line",
  source: "openmaptiles",
  "source-layer": "boundary",
  filter: all(
    ["==", ["get", "admin_level"], 2],
    ["==", ["get", "disputed"], 1],
    ["!=", ["get", "maritime"], 1],
  ),
  paint: {
    "line-color": C.landmass,
    "line-width": step({ 0: 1, 6: 1.5 }),
    "line-dasharray": [3, 3],
  },
});

// state / province boundaries
layers.push({
  id: "boundary_state",
  type: "line",
  source: "openmaptiles",
  "source-layer": "boundary",
  minzoom: g(4),
  filter: all(
    [">", ["get", "admin_level"], 2],
    ["<=", ["get", "admin_level"], 6],
    ["!=", ["get", "maritime"], 1],
  ),
  paint: {
    "line-color": step({ 4: C.admin1Low, 6: C.admin1High }),
    "line-width": [
      "step",
      ["zoom"],
      0.5,
      g(7),
      1,
      g(9),
      ["case", ["==", ["get", "admin_level"], 6], 1, 1.2],
    ],
    "line-dasharray": [2, 2],
  },
});

// water
layers.push({
  id: "water",
  type: "fill",
  source: "openmaptiles",
  "source-layer": "water",
  filter: [
    "any",
    cls("ocean", "lake"),
    all(["==", ["get", "class"], "river"], [">=", ["zoom"], g(10)]),
  ],
  paint: { "fill-color": C.water, "fill-antialias": true },
});

layers.push({
  id: "waterway",
  type: "line",
  source: "openmaptiles",
  "source-layer": "waterway",
  filter: [
    "any",
    ["==", ["get", "class"], "river"],
    all(["==", ["get", "class"], "canal"], [">=", ["zoom"], g(12)]),
    all(["==", ["get", "class"], "stream"], [">=", ["zoom"], g(14)]),
  ],
  paint: {
    "line-color": C.riversStroke,
    "line-width": step({ 0: 0.5, 9: 1, 15: 2, 16: 3 }),
  },
});

// aeroways
layers.push({
  id: "aeroway_runway",
  type: "line",
  source: "openmaptiles",
  "source-layer": "aeroway",
  minzoom: g(12),
  filter: ["==", ["get", "class"], "runway"],
  layout: { "line-cap": "square", "line-join": "miter" },
  paint: {
    "line-color": C.aeroways,
    "line-width": step({ 12: 1, 13: 2, 14: 4, 15: 6, 16: 8 }),
  },
});

layers.push({
  id: "aeroway_taxiway",
  type: "line",
  source: "openmaptiles",
  "source-layer": "aeroway",
  minzoom: g(13),
  filter: ["==", ["get", "class"], "taxiway"],
  layout: { "line-cap": "square", "line-join": "miter" },
  paint: {
    "line-color": C.aeroways,
    "line-width": step({ 13: 0.5, 14: 1, 15: 2, 16: 4 }),
  },
});

// buildings
layers.push({
  id: "building",
  type: "fill",
  source: "openmaptiles",
  "source-layer": "building",
  minzoom: g(13),
  paint: {
    "fill-color": C.buildings,
    "fill-opacity": step({ 13: 0.8, 15: 1 }),
  },
});

layers.push({
  id: "building_outline",
  type: "line",
  source: "openmaptiles",
  "source-layer": "building",
  minzoom: g(15),
  maxzoom: g(17) + 1,
  paint: { "line-color": C.buildingOutline, "line-width": 0.5 },
});

// ---- roads: casings ----------------------------------------------------------

const caseLayers = [
  line("road_minor_case", {
    filter: all(isLine, cls("minor"), noRamp),
    minzoom: 12,
    paint: {
      "line-color": step({
        12: tunnelOr(C.streetLowzoom, C.tunnelCase),
        14: tunnelOr(C.minorCase, C.tunnelCase),
      }),
      "line-width": step({
        12: MIN[12],
        13: MIN[13],
        14: MIN[14] + 1.5,
        15: MIN[15] + 2,
        16: MIN[16] + 2,
        17: MIN[17] + 3,
        18: MIN[18] + 3,
      }),
    },
  }),

  line("road_service_case", {
    filter: all(isLine, cls("service")),
    minzoom: 15,
    paint: {
      "line-color": step({ 15: C.street, 16: C.minorCase }),
      "line-width": step({
        15: (MIN[15] / 4) * 2,
        16: (MIN[16] / 2) * 2,
        17: (MIN[17] / 2) * 2,
        18: (MIN[18] / 3) * 2,
      }),
    },
  }),

  line("road_secondary_case", {
    filter: all(isLine, cls("secondary", "tertiary"), noRamp),
    minzoom: 11,
    paint: {
      "line-color": step({
        11: tunnelOr(C.secondaryCaseLowzoom, C.tunnelCase),
        12: tunnelOr(C.secondaryCase, C.tunnelCase),
      }),
      "line-width": step({
        11: SEC[11],
        12: SEC[12] + 1.5,
        13: SEC[13] + 2,
        14: SEC[14] + 2.5,
        15: SEC[15] + 2.5,
        16: SEC[16] + 2.5,
        17: SEC[17] + 3,
        18: SEC[18] + 3,
      }),
    },
  }),

  line("road_primary_case", {
    filter: all(isLine, cls("primary"), noRamp),
    minzoom: 7,
    paint: {
      "line-color": step({
        7: tunnelOr(C.mainCaseLowzoom, C.tunnelCase),
        12: tunnelOr(C.mainCase, C.tunnelCase),
      }),
      "line-width": step({
        7: 0.25,
        10: 0.5,
        11: MAJ[11] + 1.5,
        12: MAJ[12] + 2,
        13: MAJ[13] + 2,
        14: MAJ[14] + 2.5,
        15: MAJ[15] + 2.5,
        16: MAJ[16] + 2.5,
        17: MAJ[17] + 3,
        18: MAJ[18] + 3,
      }),
    },
  }),

  line("road_trunk_case", {
    filter: all(isLine, cls("trunk"), noRamp),
    minzoom: 5,
    paint: {
      "line-color": C.motorwayCaseLowzoom,
      "line-opacity": step({ 5: 0.5, 7: 1 }),
      "line-width": step({
        5: 0,
        7: MAJ[7],
        8: MAJ[8],
        10: MAJ[10],
        11: MAJ[11] + 1.5,
        12: MAJ[12] + 2,
        13: MAJ[13] + 2,
        14: MAJ[14] + 2.5,
        15: MAJ[15] + 2.5,
        16: MAJ[16] + 2.5,
        17: MAJ[17] + 3,
        18: MAJ[18] + 3,
      }),
    },
  }),

  line("road_motorway_case", {
    filter: all(isLine, cls("motorway"), noRamp),
    minzoom: 5,
    paint: {
      "line-color": step({
        5: tunnelOr(C.motorwayCaseLowzoom, C.tunnelCase),
        10: tunnelOr(C.motorwayCase, C.tunnelCase),
      }),
      "line-opacity": step({ 5: 0.5, 7: 1 }),
      "line-width": step({
        5: 0,
        7: HWY[7],
        8: HWY[8],
        9: HWY[9],
        10: HWY[10],
        11: HWY[11] + 2,
        12: HWY[12] + 2.5,
        13: HWY[13] + 2.5,
        14: HWY[14] + 3,
        15: HWY[15] + 3,
        16: HWY[16] + 4,
        17: HWY[17] + 4,
        18: HWY[18] + 5,
      }),
    },
  }),

  line("road_ramp_case", {
    filter: all(
      isLine,
      cls("motorway", "trunk", "primary", "secondary", "tertiary"),
      ramp,
    ),
    minzoom: 12,
    paint: {
      "line-color": step({
        12: tunnelOr(C.motorwayRampLowzoom, C.tunnelCase),
        14: [
          "case",
          tunnel,
          C.tunnelCase,
          [
            "match",
            ["get", "class"],
            ["primary"],
            C.mainCase,
            ["secondary", "tertiary"],
            C.secondaryCase,
            C.motorwayCase,
          ],
        ],
      }),
      "line-width": [
        "step",
        ["zoom"],
        ["match", ["get", "class"], ["motorway", "trunk"], 0.8, 0],
        g(13),
        0.8,
        g(14),
        HWY[14] / 2 + 1,
        g(15),
        HWY[15] / 2 + 2,
        g(16),
        HWY[16] / 2 + 2,
        g(17),
        HWY[17] / 2 + 2,
        g(18),
        HWY[18] / 2 + 2,
      ],
    },
  }),
];

// ---- roads: fills ------------------------------------------------------------

const fillLayers = [
  line("road_minor_fill", {
    filter: all(isLine, cls("minor"), noRamp),
    minzoom: 14,
    paint: {
      "line-color": tunnelOr(C.street, C.tunnel),
      "line-width": step({
        14: MIN[14],
        15: MIN[15],
        16: MIN[16],
        17: MIN[17],
        18: MIN[18],
      }),
    },
  }),

  line("road_service_fill", {
    filter: all(isLine, cls("service")),
    minzoom: 16,
    paint: {
      "line-color": tunnelOr(C.street, C.tunnel),
      "line-width": step({ 16: MIN[16] / 2, 17: MIN[17] / 2, 18: MIN[18] / 3 }),
    },
  }),

  line("road_secondary_fill", {
    filter: all(isLine, cls("secondary", "tertiary"), noRamp),
    minzoom: 12,
    paint: {
      "line-color": tunnelOr(C.secondary, C.tunnel),
      "line-width": step({
        12: 1.4,
        13: SEC[13],
        14: SEC[14],
        15: SEC[15],
        16: SEC[16],
        17: SEC[17],
        18: SEC[18],
      }),
    },
  }),

  line("road_primary_trunk_fill", {
    filter: all(isLine, cls("primary", "trunk"), noRamp),
    minzoom: 11,
    paint: {
      "line-color": tunnelOr(C.main, C.tunnel),
      "line-width": step({
        11: MAJ[11],
        12: MAJ[12],
        13: MAJ[13],
        14: MAJ[14],
        15: MAJ[15],
        16: MAJ[16],
        17: MAJ[17],
        18: MAJ[18],
      }),
    },
  }),

  line("road_motorway_fill", {
    filter: all(isLine, cls("motorway"), noRamp),
    minzoom: 10,
    paint: {
      "line-color": tunnelOr(C.motorway, C.tunnel),
      "line-width": step({
        10: 1,
        11: HWY[11],
        12: HWY[12],
        13: HWY[13],
        14: HWY[14],
        15: HWY[15],
        16: HWY[16],
        17: HWY[17],
        18: HWY[18],
      }),
    },
  }),

  line("road_ramp_fill", {
    filter: all(
      isLine,
      cls("motorway", "trunk", "primary", "secondary", "tertiary"),
      ramp,
    ),
    minzoom: 14,
    paint: {
      "line-color": tunnelOr(C.motorway, C.tunnel),
      "line-width": step({
        14: HWY[14] / 2,
        15: HWY[15] / 2,
        16: HWY[16] / 2,
        17: HWY[17] / 2,
        18: HWY[18] / 2,
      }),
    },
  }),

  line("road_path", {
    filter: [
      "any",
      all(isLine, cls("path"), [">=", ["zoom"], g(15)]),
      all(isLine, cls("track"), [">=", ["zoom"], g(16)]),
    ],
    minzoom: 15,
    layout: { "line-cap": "butt" },
    paint: {
      "line-color": C.path,
      "line-opacity": 0.8,
      "line-width": step({ 15: 1.2, 16: 1.5, 17: 2, 18: 2.5 }),
      "line-dasharray": [1, 1],
    },
  }),

  line("rail", {
    filter: all(isLine, cls("rail"), ["!=", ["get", "brunnel"], "tunnel"]),
    minzoom: 13,
    layout: { "line-cap": "butt" },
    paint: {
      "line-color": C.rail,
      "line-width": step({ 13: 0.5, 15: 2, 17: 3, 18: 6 }),
    },
  }),

  line("rail_dash", {
    filter: all(isLine, cls("rail"), ["!=", ["get", "brunnel"], "tunnel"]),
    minzoom: 15,
    layout: { "line-cap": "butt" },
    paint: {
      "line-color": C.railDash,
      "line-width": step({ 15: 1, 17: 2, 18: 4 }),
      // 6 px dashes regardless of width
      "line-dasharray": step({
        15: ["literal", [6, 6]],
        17: ["literal", [3, 3]],
        18: ["literal", [1.5, 1.5]],
      }),
    },
  }),
];

layers.push(...caseLayers, ...fillLayers);

// ---- labels: CARTO's GL symbol layers, recoloured -----------------------------

const FONT = {
  "Montserrat Regular": "Noto Sans Regular",
  "Montserrat Medium": "Noto Sans Bold",
  "Montserrat Regular Italic": "Noto Sans Italic",
  "Montserrat Medium Italic": "Noto Sans Italic",
};

const labelPalette = (id) => {
  if (/country|continent/.test(id)) return [C.countryText, C.countryHalo];
  if (/state/.test(id)) return [C.stateText, C.stateHalo];
  if (/ocean|sea/.test(id)) return [C.marineText, C.marineHalo];
  if (/water/.test(id)) return [C.waterText, C.waterHalo];
  if (/road|highway|transportation|shield/.test(id))
    return [C.roadText, C.roadHalo];
  if (/poi|park/.test(id)) return [C.poiText, C.poiHalo];
  return [C.placeText, C.placeHalo];
};

const upstream = /^https?:/.test(UPSTREAM)
  ? await (await fetch(UPSTREAM)).json()
  : JSON.parse(readFileSync(UPSTREAM, "utf8"));

let labelCount = 0;

for (const layer of upstream.layers) {
  if (layer.type !== "symbol") continue;
  if (/housenumber/.test(layer.id)) continue; // transparent in Dark Matter

  const copy = structuredClone(layer);
  copy.source = "openmaptiles";

  const font = copy.layout?.["text-font"];
  if (font) copy.layout["text-font"] = [FONT[font[0]] ?? "Noto Sans Regular"];

  // The raster labels use the local name (`[name]`) at every zoom and Dark
  // Matter sets @text_transform: none; only countries, states and continents
  // are English and uppercase. The GL style switches from name_en to name
  // partway through the zoom range, which shows "SHIRAZ" where the raster
  // showed "شیراز".
  if (copy.layout?.["text-field"] && !/country|state|continent/.test(copy.id)) {
    copy.layout["text-field"] = "{name}";
    if (copy.layout["text-transform"] !== undefined) {
      copy.layout["text-transform"] = "none";
    }
  }

  const [text, halo] = labelPalette(copy.id);
  copy.paint ??= {};
  if ("text-color" in copy.paint || copy.layout?.["text-field"]) {
    copy.paint["text-color"] = text;
    copy.paint["text-halo-color"] = halo;
  }
  if ("icon-color" in copy.paint) copy.paint["icon-color"] = text;

  layers.push(copy);
  labelCount++;
}

// ---- style -----------------------------------------------------------------

const style = {
  version: 8,
  name: "Dark Matter (Shiraz Transport)",
  metadata: {
    origin:
      "Port of CARTO's raster Dark Matter (dark_all) CartoCSS, BSD-3-Clause (https://github.com/CartoDB/basemap-styles). Labels from CARTO's Dark Matter GL style. Generated by scripts/build-dark-matter-style.mjs — do not edit by hand.",
    zoomShift: ZOOM_SHIFT,
  },
  sources: {
    openmaptiles: {
      type: "vector",
      url: "https://tiles.openfreemap.org/planet",
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://openfreemap.org">OpenFreeMap</a>',
    },
  },
  sprite: "__SPRITE__",
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  layers,
};

writeFileSync(OUT, JSON.stringify(style, null, 2) + "\n");
console.log(
  `wrote ${OUT}: ${layers.length} layers (${labelCount} label layers)`,
);
