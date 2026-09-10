import { APP_THEMES } from "../../components/themes/createAppTheme";
import type {
  DuotoneMapFilter,
  HexColor,
  LutMapFilter,
} from "../../components/themes/theme.types";

type RGB = [number, number, number];

const hexToRgb = (hex: HexColor): RGB => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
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

const LUMINANCE = `0.2126 0.7152 0.0722 0 0
                   0.2126 0.7152 0.0722 0 0
                   0.2126 0.7152 0.0722 0 0
                   0      0      0      1 0`;

const round = (n: number) => Number(n.toFixed(4));

const FILTER_BOUNDS = { x: "0%", y: "0%", width: "100%", height: "100%" };

function DuotoneFilter({
  id,
  filter: { from, to, slope, intercept },
}: {
  id: string;
  filter: DuotoneMapFilter;
}) {
  const fromRgb = hexToRgb(from);
  const toRgb = hexToRgb(to);

  const ramp = fromRgb.map((channel, i) => ({
    slope: round((toRgb[i] - channel) / 255),
    intercept: round(channel / 255),
  }));

  return (
    <filter id={id} colorInterpolationFilters="sRGB" {...FILTER_BOUNDS}>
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
}

function LutFilter({ id, filter }: { id: string; filter: LutMapFilter }) {
  const pairs = filter.pairs.map(
    ([from, to]) => [hexToRgb(from), hexToRgb(to)] as [RGB, RGB],
  );

  const tables = [0, 1, 2].map((channel) => buildTable(pairs, channel));

  return (
    <filter id={id} colorInterpolationFilters="sRGB" {...FILTER_BOUNDS}>
      <feComponentTransfer>
        <feFuncR type="table" tableValues={tables[0]} />
        <feFuncG type="table" tableValues={tables[1]} />
        <feFuncB type="table" tableValues={tables[2]} />
      </feComponentTransfer>
    </filter>
  );
}

/**
 * Renders one SVG <filter> per theme that declares `map.filter`. The theme
 * creator exposes the id as `--map-filter`, which the tile pane CSS consumes.
 */
export default function MapFilters() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", width: 0, height: 0 }}
    >
      <defs>
        {Object.values(APP_THEMES).map(({ id, map }) => {
          if (!map.filter || !map.filterId) return null;

          return map.filter.type === "duotone" ? (
            <DuotoneFilter key={id} id={map.filterId} filter={map.filter} />
          ) : (
            <LutFilter key={id} id={map.filterId} filter={map.filter} />
          );
        })}
      </defs>
    </svg>
  );
}
