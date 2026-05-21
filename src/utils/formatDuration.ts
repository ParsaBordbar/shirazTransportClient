export function formatDuration(seconds: number): string {
  const minutes = seconds / 60;
  return minutes < 1
    ? `${seconds.toFixed(0)} sec`
    : `${minutes.toFixed(1)} min`;
}
