'use client';

import { useEffect } from 'react';
import { parseFocus } from '@/lib/room/ids';
import { isPhoneWidth } from '@/lib/room/layout';
import { useRoomStore } from '../store';

/**
 * Opens the object named by `?focus=` when the page loads (read on the client so pages stay
 * static). Unknown ids do nothing. On phones the element `scrollToId` (the room) is scrolled into
 * view first, for pages with other content above it.
 */
export function FocusFromUrl({ scrollToId }: { scrollToId?: string }) {
  useEffect(() => {
    const id = parseFocus(new URLSearchParams(window.location.search).get('focus'));
    if (!id) return;
    if (scrollToId && isPhoneWidth(window.innerWidth)) {
      document.getElementById(scrollToId)?.scrollIntoView({ block: 'start' });
    }
    useRoomStore.getState().open(id);
  }, [scrollToId]);
  return null;
}
