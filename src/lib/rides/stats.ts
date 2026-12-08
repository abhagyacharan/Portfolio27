type RideLike = { date: string; distanceKm: number; duration: number };

/** Average speed in km/h from distance and riding minutes, one decimal. */
export function avgSpeedKmh(distanceKm: number, durationMin: number): number {
  if (!(distanceKm > 0) || !(durationMin > 0)) return 0;
  return Math.round((distanceKm / (durationMin / 60)) * 10) / 10;
}

/** Number of rides and total km (one decimal) in calendar `year`, by the ride's ISO date. */
export function yearTotals(rides: RideLike[], year: number): { count: number; km: number } {
  const prefix = `${year}-`;
  const inYear = rides.filter((ride) => ride.date.startsWith(prefix));
  const km = inYear.reduce((sum, ride) => sum + ride.distanceKm, 0);
  return { count: inYear.length, km: Math.round(km * 10) / 10 };
}
