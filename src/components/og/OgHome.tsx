import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ReactNode } from 'react';
import type { Demos } from '@/content';
import { formatRupees } from '@/lib/demos';
import { fillTemplate } from '@/lib/template';
import {
  BG,
  DIAL,
  DIAL_SOFT,
  DIAL_WELL,
  GOOD,
  GOOD_BG,
  INK,
  ORANGE,
  PART_INK,
  RED,
} from './OgFrame';

/** A photo from public/ as a data URL: the image renderer has no server to ask for it. */
export async function photoData(src: string): Promise<string> {
  const bytes = await readFile(path.join(process.cwd(), 'public', src));
  return `data:image/jpeg;base64,${bytes.toString('base64')}`;
}

/** One loose part: where its top left corner is, and its tilt. */
function Part({
  left,
  top,
  tilt,
  children,
}: {
  left: number;
  top: number;
  tilt: number;
  children: ReactNode;
}) {
  return (
    <div
      style={{ display: 'flex', position: 'absolute', left, top, transform: `rotate(${tilt}deg)` }}
    >
      {children}
    </div>
  );
}

/** A round button of the dial. */
function Round({ sign }: { sign: string }) {
  return (
    <div
      style={{ display: 'flex', width: 62, height: 62, borderRadius: 31, background: DIAL_WELL }}
    >
      <svg width="62" height="62" viewBox="0 0 64 64">
        <path d={sign} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
}

type OgHomeProps = {
  /** The name, one word to a line. */
  lines: string[];
  role: string;
  demos: Demos;
  /** The first dish of CalorEase (`photoData`). */
  dish: string;
};

/**
 * The site's share image: the first screen of Work. The name in the middle, and loose parts on both
 * sides. Everything is large, because a chat shows it about 300 px wide.
 */
export function OgHome({ lines, role, demos, dish }: OgHomeProps) {
  const { safe } = demos.ledge;
  const set = demos.trackr.start;
  const { moods, chosen } = demos.ledge.journal;
  const used = 1 - safe.remaining / safe.budget;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        width: '100%',
        height: '100%',
        background: BG,
        color: INK,
        fontFamily: 'Host Grotesk',
      }}
    >
      <Part left={34} top={52} tilt={-6}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: 300,
            padding: '20px 24px 26px',
            borderRadius: 26,
            background: '#fff',
            color: PART_INK,
          }}
        >
          <div style={{ display: 'flex', fontSize: 25, letterSpacing: -0.6 }}>{safe.title}</div>
          <div style={{ display: 'flex', marginTop: 6, fontSize: 45, letterSpacing: -2.2 }}>
            {safe.left.replace('{amount}', formatRupees(safe.remaining))}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 16,
              height: 12,
              borderRadius: 7,
              background: '#e6e8e2',
            }}
          >
            <div
              style={{
                display: 'flex',
                width: Math.round(252 * used),
                borderRadius: 7,
                background: ORANGE,
              }}
            />
          </div>
        </div>
      </Part>
      <Part left={890} top={42} tilt={-10}>
        <div
          style={{ display: 'flex', width: 130, height: 130, borderRadius: 65, background: ORANGE }}
        >
          <svg width="130" height="130" viewBox="0 0 64 64">
            <path d="M32 20v24M20 32h24" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
      </Part>
      <Part left={92} top={252} tilt={-8}>
        <div style={{ display: 'flex', position: 'relative', width: 206, height: 206 }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn by Satori */}
          <img src={dish} width={206} height={206} style={{ borderRadius: 30 }} />
          <svg
            width="206"
            height="206"
            viewBox="0 0 200 200"
            style={{ position: 'absolute', top: 0, left: 0 }}
          >
            <path
              d="M20 48V30a10 10 0 0 1 10-10h18M152 20h18a10 10 0 0 1 10 10v18M180 152v18a10 10 0 0 1-10 10h-18M48 180H30a10 10 0 0 1-10-10v-18"
              fill="none"
              stroke="#fff"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </Part>
      <Part left={970} top={166} tilt={8}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '12px 24px 16px',
            borderRadius: 18,
            background: RED,
            color: '#fff',
            fontSize: 50,
            letterSpacing: -2,
          }}
        >
          {`${set.weight} × ${set.reps}`}
        </div>
      </Part>
      <Part left={34} top={502} tilt={4}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '16px 26px 18px 20px',
            borderRadius: 22,
            border: `4px solid ${GOOD}`,
            background: GOOD_BG,
            color: GOOD,
            fontSize: 27,
            letterSpacing: -1,
          }}
        >
          <svg width="38" height="38" viewBox="0 0 24 24" style={{ marginRight: 12 }}>
            <circle cx="12" cy="12" r="12" fill={GOOD} />
            <path
              d="m7 12.4 3.4 3.4L17 9"
              fill="none"
              stroke="#fff"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {demos.mockr.correct}
        </div>
      </Part>

      <Part left={884} top={316} tilt={-6}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: 276,
            padding: '20px 18px 24px',
            borderRadius: 26,
            background: DIAL,
          }}
        >
          <Round sign="M20 32h24" />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              color: DIAL_SOFT,
              whiteSpace: 'nowrap',
              fontSize: 22,
              letterSpacing: -0.6,
            }}
          >
            {fillTemplate(demos.trackr.weight, { unit: 'kg' })}
            <div
              style={{
                display: 'flex',
                color: INK,
                fontSize: 84,
                lineHeight: 1,
                letterSpacing: -4,
              }}
            >
              {set.weight}
            </div>
          </div>
          <Round sign="M32 20v24M20 32h24" />
        </div>
      </Part>
      <Part left={912} top={512} tilt={4}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: 8,
            borderRadius: 40,
            background: '#f0f0ec',
            color: PART_INK,
            fontSize: 27,
            letterSpacing: -0.8,
          }}
        >
          <div style={{ display: 'flex', padding: '8px 18px 11px' }}>{moods[chosen - 1]}</div>
          <div
            style={{
              display: 'flex',
              padding: '8px 22px 11px',
              borderRadius: 32,
              background: '#fff',
            }}
          >
            {moods[chosen]}
          </div>
        </div>
      </Part>

      {lines.map((line) => (
        <div
          key={line}
          style={{ display: 'flex', fontSize: 156, lineHeight: 0.86, letterSpacing: -8.5 }}
        >
          {line}
        </div>
      ))}
      <div
        style={{
          display: 'flex',
          marginTop: 40,
          fontSize: 35,
          lineHeight: 1.1,
          letterSpacing: -1.2,
        }}
      >
        {role}
      </div>
    </div>
  );
}
