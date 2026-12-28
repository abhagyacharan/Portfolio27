import { WorkPage } from '@/components/work/WorkPage';
import { liveData } from '@/server/live';

// The commit calendar is live: rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

/** Work, the home page. */
export default async function Home() {
  const { calendar } = await liveData();
  return <WorkPage calendar={calendar} />;
}
