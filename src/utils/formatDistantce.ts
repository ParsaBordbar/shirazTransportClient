export function formatDistance(meters: number): string {
  const km = meters / 1000;
  return km < 1 ? `${meters.toFixed(0)} m` : `${km.toFixed(2)} km`;
}
