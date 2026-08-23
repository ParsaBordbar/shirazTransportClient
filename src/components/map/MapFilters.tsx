type RGB = [number, number, number];

interface Duotone {
  id: string;
  from: RGB;
  to: RGB;
  slope: number;
  intercept: number;
}

const DUOTONES: Duotone[] = [
  {
    id: "map-duotone-dark",
    from: [10, 22, 40],
    to: [92, 127, 168],
    slope: 8,
    intercept: -0.25,
  },
  {
    id: "map-duotone-cyberpunk",
    from: [10, 22, 40],
    to: [214, 179, 82],
    slope: 8,
    intercept: -0.25,
  },
  {
    id: "map-duotone-watchdogs",
    from: [22, 25, 27],
    to: [207, 216, 220],
    slope: 9,
    intercept: -0.28,
  },
];

const LUT_FILTERS: { id: string; pairs: [RGB, RGB][] }[] = [
  {
    id: "map-gta",
    pairs: [
      [
        [0xf2, 0xef, 0xe9],
        [0xd9, 0xdf, 0xd0],
      ],
      [
        [0xe0, 0xdf, 0xdd],
        [0xcf, 0xd3, 0xcd],
      ],
      [
        [0xc8, 0xd7, 0xab],
        [0xa0, 0xb7, 0x6f],
      ],
      [
        [0xaa, 0xd3, 0xdf],
        [0x8f, 0xc1, 0xde],
      ],
      [
        [0xf9, 0xb2, 0x9c],
        [0xf2, 0xea, 0xb0],
      ],
      [
        [0xfb, 0xd6, 0xa5],
        [0xf5, 0xef, 0xc0],
      ],
      [
        [0xf7, 0xf9, 0xbe],
        [0xfc, 0xfd, 0xdb],
      ],
      [
        [0xd4, 0xd4, 0xd3],
        [0xc2, 0xc2, 0xc2],
      ],
      [
        [0xff, 0xff, 0xff],
        [0xff, 0xff, 0xff],
      ],
      [
        [0x00, 0x00, 0x00],
        [0x33, 0x38, 0x2c],
      ],
    ],
  },
  {
    id: "map-persepolis",
    pairs: [
      [
        [0xf2, 0xef, 0xe9],
        [0xe6, 0xd8, 0xb8],
      ],
      [
        [0xe0, 0xdf, 0xdd],
        [0xdb, 0xc9, 0xa4],
      ],
      [
        [0xc8, 0xd7, 0xab],
        [0x9a, 0xa8, 0x6a],
      ],
      [
        [0xaa, 0xd3, 0xdf],
        [0x4b, 0x83, 0xb5],
      ],
      [
        [0xf9, 0xb2, 0x9c],
        [0xc8, 0x97, 0x3f],
      ],
      [
        [0xfb, 0xd6, 0xa5],
        [0xd4, 0xa9, 0x5e],
      ],
      [
        [0xf7, 0xf9, 0xbe],
        [0xe8, 0xcd, 0x8e],
      ],
      [
        [0xd4, 0xd4, 0xd3],
        [0xc4, 0xae, 0x86],
      ],
      [
        [0xff, 0xff, 0xff],
        [0xfb, 0xf3, 0xe2],
      ],
      [
        [0x00, 0x00, 0x00],
        [0x3b, 0x2f, 0x1e],
      ],
    ],
  },
];

const buildTable = (pairs: [RGB, RGB][], channel: number): string => {
  const byInput = new Map<number, number[]>();

  for (const [from, to] of pairs) {
    const key = from[channel];

    byInput.set(key, [...(byInput.get(key) ?? []), to[channel]]);
  }

  const xs = [...byInput.keys()].sort((a, b) => a - b);

  const ys = xs.map((x) => {
    const values = byInput.get(x)!;

    return values.reduce((sum, v) => sum + v, 0) / values.length;
  });

  const table: number[] = [];

  for (let v = 0; v < 256; v++) {
    if (v <= xs[0]) {
      table.push(ys[0] + (v - xs[0]));
      continue;
    }

    if (v >= xs[xs.length - 1]) {
      table.push(ys[ys.length - 1] + (v - xs[xs.length - 1]));
      continue;
    }

    const i = xs.findIndex((x, idx) => x <= v && v <= xs[idx + 1]);

    const f = (v - xs[i]) / (xs[i + 1] - xs[i]);

    table.push(ys[i] * (1 - f) + ys[i + 1] * f);
  }

  return table
    .map((v) => (Math.max(0, Math.min(255, v)) / 255).toFixed(4))
    .join(" ");
};

const LUT_TABLES = LUT_FILTERS.map(({ id, pairs }) => ({
  id,
  tables: [0, 1, 2].map((channel) => buildTable(pairs, channel)),
}));

const LUMINANCE = `0.2126 0.7152 0.0722 0 0
                   0.2126 0.7152 0.0722 0 0
                   0.2126 0.7152 0.0722 0 0
                   0      0      0      1 0`;

const round = (n: number) => Number(n.toFixed(4));

export default function MapFilters() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", width: 0, height: 0 }}
    >
      <defs>
        {DUOTONES.map(({ id, from, to, slope, intercept }) => {
          const ramp = from.map((channel, i) => ({
            slope: round((to[i] - channel) / 255),
            intercept: round(channel / 255),
          }));

          return (
            <filter
              key={id}
              id={id}
              colorInterpolationFilters="sRGB"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
            >
              <feColorMatrix type="matrix" values={LUMINANCE} />
              <feComponentTransfer>
                <feFuncR type="linear" slope={slope} intercept={intercept} />
                <feFuncG type="linear" slope={slope} intercept={intercept} />
                <feFuncB type="linear" slope={slope} intercept={intercept} />
              </feComponentTransfer>
              <feComponentTransfer>
                <feFuncR
                  type="linear"
                  slope={ramp[0].slope}
                  intercept={ramp[0].intercept}
                />
                <feFuncG
                  type="linear"
                  slope={ramp[1].slope}
                  intercept={ramp[1].intercept}
                />
                <feFuncB
                  type="linear"
                  slope={ramp[2].slope}
                  intercept={ramp[2].intercept}
                />
              </feComponentTransfer>
            </filter>
          );
        })}

        {LUT_TABLES.map(({ id, tables }) => (
          <filter
            key={id}
            id={id}
            colorInterpolationFilters="sRGB"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
          >
            <feComponentTransfer>
              <feFuncR type="table" tableValues={tables[0]} />
              <feFuncG type="table" tableValues={tables[1]} />
              <feFuncB type="table" tableValues={tables[2]} />
            </feComponentTransfer>
          </filter>
        ))}
      </defs>
    </svg>
  );
}
