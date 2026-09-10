import type { StyleSpecification } from "maplibre-gl";
import type { VectorStyleId } from "../components/themes/theme.types";
import darkMatter from "./darkMatter.style.json";

export type { VectorStyleId };

const SPRITES: Record<VectorStyleId, string> = {
  "dark-matter": "map/dark-matter/sprite",
};

const STYLES: Record<VectorStyleId, unknown> = {
  "dark-matter": darkMatter,
};

/**
 * Resolves a bundled vector style. The sprite lives in /public so it ships
 * with the app; MapLibre needs it as an absolute URL, which depends on where
 * the app is served from, so it is filled in here rather than in the JSON.
 */
export const getVectorStyle = (id: VectorStyleId): StyleSpecification => {
  const sprite = new URL(
    import.meta.env.BASE_URL.replace(/\/?$/, "/") + SPRITES[id],
    window.location.origin,
  ).toString();

  return {
    ...(STYLES[id] as StyleSpecification),
    sprite,
  };
};
