/**
 * The clickable objects in the room, in the room's reading order (left to right on screen).
 * This order is the Tab order of the hotspot buttons.
 */
export const ROOM_OBJECT_IDS = ['shelf', 'records', 'bike', 'desk', 'corkboard'] as const;

export type RoomObjectId = (typeof ROOM_OBJECT_IDS)[number];

export function isRoomObjectId(value: unknown): value is RoomObjectId {
  return typeof value === 'string' && (ROOM_OBJECT_IDS as readonly string[]).includes(value);
}

/**
 * Reads a `?focus=` value (from URLSearchParams.get or Next's searchParams) as an object id.
 * Unknown, empty or repeated values give null, so a bad link just shows the room.
 */
export function parseFocus(value: string | string[] | null | undefined): RoomObjectId | null {
  if (Array.isArray(value)) return value.length === 1 ? parseFocus(value[0]) : null;
  if (typeof value !== 'string') return null;
  const id = value.trim().toLowerCase();
  return isRoomObjectId(id) ? id : null;
}
