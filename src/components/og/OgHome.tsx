import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ReactNode } from 'react';
import type { Demos } from '@/content';
import { formatRupees } from '@/lib/demos';
import { BG, GOOD, GOOD_BG, INK, ORANGE, PART_INK, RED } from './OgFrame';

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

type OgHomeProps = {
  /** The name, one word to a line. */
  lines: string[];
  role: string;
  demos: Demos;
  /** The first dish of CalorEase (`photoData`). */
  dish: string;
};

/**
 * The site's share image: the first screen of Work. The name, and the loose parts around it. Everything
 * is large, because a chat shows it about 300 px wide.
 */
export function OgHome({ lines, role, demos, dish }: OgHomeProps) {
  const { safe } = demos.ledge;
  const set = demos.trackr.start;
  const used = 1 - safe.remaining / safe.budget;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: '44px 56px 50px',
        background: BG,
        color: INK,
        fontFamily: 'Host Grotesk',
      }}
    >
      <Part left={690} top={48} tilt={-5}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: 400,
            padding: '26px 30px 30px',
            borderRadius: 30,
            background: '#fff',
            color: PART_INK,
          }}
        >
          <div style={{ display: 'flex', fontSize: 28, letterSpacing: -0.6 }}>{safe.title}</div>
          <div style={{ display: 'flex', marginTop: 8, fontSize: 60, letterSpacing: -3 }}>
            {safe.left.replace('{amount}', formatRupees(safe.remaining))}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 18,
              height: 14,
              borderRadius: 7,
              background: '#e6e8e2',
            }}
          >
            <div
              style={{
                display: 'flex',
                width: Math.round(340 * used),
                borderRadius: 7,
                background: ORANGE,
              }}
            />
          </div>
        </div>
      </Part>
      <Part left={1010} top={196} tilt={-12}>
        <div
          style={{ display: 'flex', width: 136, height: 136, borderRadius: 68, background: ORANGE }}
        >
          <svg width="136" height="136" viewBox="0 0 64 64">
            <path d="M32 20v24M20 32h24" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
      </Part>
      <Part left={690} top={330} tilt={-8}>
        <div style={{ display: 'flex', position: 'relative', width: 230, height: 230 }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn by Satori */}
          <img src={dish} width={230} height={230} style={{ borderRadius: 30 }} />
          <svg
            width="230"
            height="230"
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
      <Part left={950} top={356} tilt={8}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '12px 24px 16px',
            borderRadius: 18,
            background: RED,
            color: '#fff',
            fontSize: 56,
            letterSpacing: -2,
          }}
        >
          {`${set.weight} × ${set.reps}`}
        </div>
      </Part>
      <Part left={858} top={482} tilt={-4}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '16px 26px 18px 20px',
            borderRadius: 22,
            border: `4px solid ${GOOD}`,
            background: GOOD_BG,
            color: GOOD,
            fontSize: 29,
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

      <div style={{ display: 'flex', flexDirection: 'column', marginLeft: -10 }}>
        {lines.map((line) => (
          <div
            key={line}
            style={{ display: 'flex', fontSize: 176, lineHeight: 0.86, letterSpacing: -10 }}
          >
            {line}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', fontSize: 42, lineHeight: 1.1, letterSpacing: -1.4 }}>
        {role}
      </div>
    </div>
  );
}
