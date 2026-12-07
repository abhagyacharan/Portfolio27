import { cn } from '@/lib/cn';

/**
 * The "Powered by Strava" credit (spec phase 4 D2): small mono text wherever Strava data shows.
 * The owner checks Strava's brand guidelines before launch (phase 5 checklist).
 */
export function StravaCredit({ label, className }: { label: string; className?: string }) {
  return <p className={cn('label', className)}>{label}</p>;
}
