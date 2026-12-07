import Image from 'next/image';

type RoomStillProps = {
  alt: string;
  sizes: string;
  /** Preload when the still is the largest thing on screen (the /room page). */
  preload?: boolean;
};

/** The still of the room (public/room-preview.png), covering its positioned parent. */
export function RoomStill({ alt, sizes, preload = false }: RoomStillProps) {
  return (
    <Image
      src="/room-preview.png"
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      className="object-cover"
    />
  );
}
