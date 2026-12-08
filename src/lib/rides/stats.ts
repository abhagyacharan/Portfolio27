/** Average speed in km/h from distance and riding minutes, one decimal. */
export function avgSpeedKmh(distanceKm: number, durationMin: number): number {
  if (!(distanceKm > 0) || !(durationMin > 0)) return 0;
  return Math.round((distanceKm / (durationMin / 60)) * 10) / 10;
}
