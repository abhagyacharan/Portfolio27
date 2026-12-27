import { readFile } from 'node:fs/promises';
import path from 'node:path';

/*
 * The Open Graph image frame (1200×630), drawn by Next's ImageResponse (Satori). Satori takes
 * inline styles only and cannot read CSS variables, so the colours are copied here from
 * src/styles/tokens.css; keep them in step.
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;

// Dark, as the site is.
const BG = '#1b1b19'; // --bg
const INK = '#f4f4f1'; // --ink
const SOFT = '#d6d6d0'; // --ink-soft
const PART_INK = '#16161d'; // --mockr-ink
const ORANGE = '#f26b21'; // --ledge-orange
const RED = '#d8322c'; // --trackr-red
const GOOD = '#137a3a'; // --mockr-good
const GOOD_BG = '#e9faef'; // --mockr-good-bg

/** The size plus the site's typeface (OFL), for ImageResponse. */
export async function ogOptions() {
  const file = path.join(process.cwd(), 'src', 'components', 'og', 'HostGrotesk-SemiBold.ttf');
  return {
    ...OG_SIZE,
    fonts: [{ name: 'Host Grotesk', data: await readFile(file), weight: 600 as const }],
  };
}

type OgFrameProps = {
  /** The big lines: the name in three, or a project's title (then there is less room for parts). */
  lines: string[];
  /** Under them: the role, or a project's one-liner. */
  subtitle: string;
  /** Small line at the bottom: the place, or the name on project images. */
  footer: string;
};

/** The name on plain ground with a few loose parts around it, as at the top of the site. */
export function OgFrame({ lines, subtitle, footer }: OgFrameProps) {
  const isName = lines.length > 1;
  const size = isName ? 148 : 156;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: '46px 60px 48px',
        background: BG,
        color: INK,
        fontFamily: 'Host Grotesk',
      }}
    >
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          top: 62,
          right: 340,
          width: 150,
          height: 150,
          borderRadius: 75,
          background: ORANGE,
          boxShadow: '0 30px 50px -10px rgba(204, 66, 11, 0.45)',
        }}
      >
        <svg width="150" height="150" viewBox="0 0 64 64">
          <path d="M32 20v24M20 32h24" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          top: 210,
          right: 60,
          padding: '16px 28px 20px',
          borderRadius: 16,
          background: RED,
          color: '#fff',
          fontSize: 58,
          letterSpacing: -2,
          transform: 'rotate(9deg)',
        }}
      >
        20 × 6
      </div>
      {isName ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            position: 'absolute',
            top: 372,
            right: 150,
            padding: '18px 34px 20px 24px',
            borderRadius: 24,
            border: `3px solid ${GOOD}`,
            background: GOOD_BG,
            color: PART_INK,
            fontSize: 36,
            letterSpacing: -1,
            transform: 'rotate(-6deg)',
          }}
        >
          <svg width="44" height="44" viewBox="0 0 24 24" style={{ marginRight: 18 }}>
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
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            HAVING
            <div style={{ display: 'flex', fontSize: 26, letterSpacing: -0.5, color: GOOD }}>
              Correct Answer
            </div>
          </div>
        </div>
      ) : null}
      <div style={{ display: 'flex', flexDirection: 'column', marginLeft: -8, color: INK }}>
        {lines.map((line) => (
          <div
            key={line}
            style={{
              display: 'flex',
              fontSize: size,
              lineHeight: 0.92,
              letterSpacing: -size * 0.055,
            }}
          >
            {line}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 1000 }}>
        <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.25, letterSpacing: -0.8 }}>
          {subtitle}
        </div>
        <div style={{ display: 'flex', marginTop: 10, fontSize: 26, color: SOFT }}>{footer}</div>
      </div>
    </div>
  );
}
