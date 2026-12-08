import { HomePage } from '@/components/site/home/HomePage';

// The record on the teaser can be live (ListenBrainz): rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

export default function Home() {
  return <HomePage />;
}
