import { readFile } from 'node:fs/promises';
import path from 'node:path';

/*
 * The Open Graph image frame (1200×630), drawn by Next's ImageResponse (Satori). Satori takes
 * inline styles only and cannot read CSS variables, so the Signal values it needs are copied here
 * from src/styles/tokens.css; keep them in step. It uses Satori's built-in sans-serif: the site's
 * fonts are self-hosted by next/font as woff2, which Satori cannot read.
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;

const INK = '#0f0f0e'; // --bg in the ink theme
const FIELD = '#0b63ce'; // --field
const ON_FIELD = '#fbfbf9'; // --on-field
const SIGNAL = '#ff4a1c'; // --signal
const LINE = 'rgba(251, 251, 249, 0.3)'; // --line on the field

/** The room still as a data URL (read from public/ at build time). */
export async function roomImage(): Promise<string> {
  const file = await readFile(path.join(process.cwd(), 'public', 'room-preview.png'));
  return `data:image/png;base64,${file.toString('base64')}`;
}

type OgFrameProps = {
  /** Big line: the name, or a project's title. */
  title: string;
  /** Under the title: the role, or a project's one-liner. */
  subtitle: string;
  /** Small line at the bottom: the place, or the name on project images. */
  footer: string;
  room: string;
};

/** Blue field with the words on the left, the room on ink on the right, one orange full stop. */
export function OgFrame({ title, subtitle, footer, room }: OgFrameProps) {
  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', background: INK }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: 560,
          height: '100%',
          padding: '64px 56px',
          background: FIELD,
          color: ON_FIELD,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {/* Satori has no inline flow: one item per word, the full stop inside the last one, so
              it stays after the last word when a long title wraps. */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              columnGap: 18,
              fontSize: 76,
              letterSpacing: -3,
              lineHeight: 1.05,
            }}
          >
            {title.split(/\s+/).map((word, index, words) => (
              <span key={index} style={{ display: 'flex' }}>
                {word}
                {index === words.length - 1 ? <span style={{ color: SIGNAL }}>.</span> : null}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.3, maxWidth: 440 }}>
            {subtitle}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            borderTop: `2px dashed ${LINE}`,
            paddingTop: 22,
            fontSize: 22,
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}
        >
          {footer}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> only */}
        <img src={room} alt="" width={640} height={400} style={{ objectFit: 'cover' }} />
      </div>
    </div>
  );
}
