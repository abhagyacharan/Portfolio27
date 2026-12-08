import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RideDetail } from '@/components/rides/RideDetail';
import { getPages, getRide, getRides } from '@/content';
import { formatDistance } from '@/lib/rides/format';

type Props = { params: Promise<{ slug: string }> };

// Only the rides in content/ exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getRides().map((ride) => ({ slug: ride.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ride = getRide((await params).slug);
  if (!ride) return {};
  const km = getPages().moves.rides.km;
  return {
    title: ride.title,
    description: `${ride.from} to ${ride.to}, ${formatDistance(ride.distanceKm)} ${km} on the ${ride.bike}.`,
  };
}

export default async function RidePage({ params }: Props) {
  const ride = getRide((await params).slug);
  if (!ride) notFound();
  return <RideDetail ride={ride} labels={getPages().moves.rides} />;
}
