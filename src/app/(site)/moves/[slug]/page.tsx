import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RideDetail } from '@/components/rides/RideDetail';
import { getPages, getRide, getRides } from '@/content';
import { formatDistance } from '@/lib/rides/format';
import { fillTemplate } from '@/lib/room/template';

type Props = { params: Promise<{ slug: string }> };

// Only the rides in content/ exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getRides().map((ride) => ({ slug: ride.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ride = getRide((await params).slug);
  if (!ride) return {};
  const labels = getPages().moves.rides;
  return {
    title: ride.title,
    description: fillTemplate(labels.metaDescription, {
      from: ride.from,
      to: ride.to,
      distance: formatDistance(ride.distanceKm),
      km: labels.km,
      bike: ride.bike,
    }),
  };
}

export default async function RidePage({ params }: Props) {
  const ride = getRide((await params).slug);
  if (!ride) notFound();
  return <RideDetail ride={ride} labels={getPages().moves.rides} />;
}
