import { HomePage } from '@/components/site/home/HomePage';

/**
 * Work: the home page (phase 8). Its own content is all files; the layout's room data renders it
 * again at most once a minute (ADR 0013).
 */
export default function Home() {
  return <HomePage />;
}
