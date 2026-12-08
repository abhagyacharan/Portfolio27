'use client';

import { Interactive } from './Interactive';
import { Corkboard } from './objects/Corkboard';
import { GamingDesk } from './objects/GamingDesk';
import { Motorcycle } from './objects/Motorcycle';
import { Props } from './objects/Props';
import { RecordPlayer } from './objects/RecordPlayer';
import { Road } from './objects/Road';
import { Shelf } from './objects/Shelf';
import { WallMap } from './objects/WallMap';
import { Shell } from './Shell';

/**
 * The room's contents: shell, the road beside it, the clickable objects (each wrapped once in
 * <Interactive>, see the convention in registry.ts) and decor.
 */
export function Room() {
  return (
    <>
      <Shell />
      <Road />
      <Interactive id="shelf">
        <Shelf />
      </Interactive>
      <Interactive id="records">
        <RecordPlayer />
      </Interactive>
      <Interactive id="bike">
        <Motorcycle />
      </Interactive>
      <Interactive id="desk">
        <GamingDesk />
      </Interactive>
      <Interactive id="corkboard">
        <Corkboard />
      </Interactive>
      <WallMap />
      <Props />
    </>
  );
}
