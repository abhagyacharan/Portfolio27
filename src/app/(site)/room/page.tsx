import type { Metadata, Viewport } from 'next';
import { HomePage } from '@/components/site/home/HomePage';
import { getPages } from '@/content';

// The room's live data (loaded by the layout): rendered again at most once a minute (ADR 0013).
export const revalidate = 60;

export function generateMetadata(): Metadata {
  const page = getPages().room;
  return { title: page.name, description: page.intro };
}

// The room runs edge to edge, under the notch too; its overlays keep to the safe area.
export const viewport: Viewport = { viewportFit: 'cover' };

/**
 * /room: Work (the home page), with the room open over it. The room itself is the (site) layout's
 * RoomStage, which starts open on this path (rendered on the server, so there is no flash of the
 * page under it); closing it zooms the room down into the header's room button. `?focus=<id>` opens
 * that object's panel (FocusFromUrl, inside the stage).
 */
export default function RoomPage() {
  return <HomePage />;
}
