'use client';

import { Dust } from './Dust';
import { Interactive } from './Interactive';
import { Corkboard } from './objects/Corkboard';
import { GamingDesk } from './objects/GamingDesk';
import { Helmet } from './objects/Helmet';
import { MovesCorner } from './objects/MovesCorner';
import { Props } from './objects/Props';
import { RecordPlayer } from './objects/RecordPlayer';
import { Shelf } from './objects/Shelf';
import { Shell } from './Shell';

/**
 * The room's contents: shell, the clickable objects (each wrapped once in <Interactive>, see the
 * convention in registry.ts), decor and dust.
 */
export function Room() {
  return (
    <>
      <Shell />
      <Interactive id="shelf">
        <Shelf />
      </Interactive>
      <Interactive id="records">
        <RecordPlayer />
      </Interactive>
      <Interactive id="bike">
        <MovesCorner />
      </Interactive>
      <Interactive id="desk">
        <GamingDesk />
      </Interactive>
      <Interactive id="corkboard">
        <Corkboard />
      </Interactive>
      <Helmet />
      <Props />
      <Dust />
    </>
  );
}
