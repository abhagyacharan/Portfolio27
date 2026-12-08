import { ROOM_OBJECT_IDS, type RoomObjectId } from './ids';

/** Id of the element that holds the live room on the home page (tiles scroll to it on phones). */
export const ROOM_ELEMENT_ID = 'room';

/** The room object whose page lives at `href` ("/moves" gives "bike"), or null for any other link. */
export function roomIdForHref(
  href: string,
  objects: Record<RoomObjectId, { href: string }>,
): RoomObjectId | null {
  return ROOM_OBJECT_IDS.find((id) => objects[id].href === href) ?? null;
}

/** The link from a subpage back to the full-screen room with that object's panel open. */
export function roomFocusHref(id: RoomObjectId): string {
  return `/room?focus=${id}`;
}
