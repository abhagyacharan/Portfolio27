'use client';

import { useState } from 'react';

/** The door that does not open. Try the handle. */
export function Door() {
  const [tries, setTries] = useState(0);
  return (
    <div
      aria-hidden="true"
      onPointerDown={() => setTries((value) => value + 1)}
      className="h-full cursor-pointer select-none"
    >
      <svg
        key={tries}
        viewBox="0 0 300 470"
        className={tries > 0 ? 'door stuck h-full w-auto' : 'door h-full w-auto'}
      >
        <path d="M8 470V8H292V470" fill="none" stroke="var(--ink)" strokeWidth="16" />
        <g className="door-leaf">
          <path d="M24 24H276V470H24Z" fill="var(--ledge-orange)" />
          <path
            d="M58 60H242V206H58ZM58 246H242V430H58Z"
            fill="none"
            stroke="var(--ledge-ink)"
            strokeOpacity="0.3"
            strokeWidth="5"
          />
          <g className="door-handle">
            <path
              d="M246 228H188"
              stroke="var(--ledge-ink)"
              strokeWidth="13"
              strokeLinecap="round"
            />
          </g>
          <circle cx="248" cy="228" r="13" fill="var(--ledge-ink)" />
        </g>
      </svg>
    </div>
  );
}
