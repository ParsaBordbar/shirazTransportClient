/** MapLibre needs WebGL; without it the map falls back to raster tiles. */
export const supportsWebGL = (): boolean => {
  try {
    const canvas = document.createElement("canvas");

    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl"),
    );
  } catch {
    return false;
  }
};
