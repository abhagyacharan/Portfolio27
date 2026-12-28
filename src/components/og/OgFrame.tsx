import { readFile } from 'node:fs/promises';
import path from 'node:path';

/*
 * The Open Graph image frame (1200×630), drawn by Next's ImageResponse (Satori). Satori takes
 * inline styles only and cannot read CSS variables, so the colours are copied here from
 * src/styles/tokens.css; keep them in step.
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;

// Dark, as the site is.
export const BG = '#1b1b19'; // --bg
export const INK = '#f4f4f1'; // --ink
const SOFT = '#d6d6d0'; // --ink-soft
export const PART_INK = '#16161d'; // --mockr-ink
export const ORANGE = '#f26b21'; // --ledge-orange
export const RED = '#d8322c'; // --trackr-red
export const DIAL = '#292724'; // --trackr-well
export const DIAL_WELL = '#141312'; // --trackr-bg
export const DIAL_SOFT = '#aba59b'; // --trackr-soft
export const GOOD = '#137a3a'; // --mockr-good
export const GOOD_BG = '#e9faef'; // --mockr-good-bg

/** The size plus the site's typeface (OFL), for ImageResponse. */
export async function ogOptions() {
  const file = path.join(process.cwd(), 'src', 'components', 'og', 'HostGrotesk-SemiBold.ttf');
  return {
    ...OG_SIZE,
    fonts: [{ name: 'Host Grotesk', data: await readFile(file), weight: 600 as const }],
  };
}

type OgFrameProps = {
  title: string;
  /** Under it: the project's one-liner. */
  subtitle: string;
  /** Small line at the bottom: my name. */
  footer: string;
};

/** A project's share image: its title on plain ground, with two loose parts. The site's own is OgHome. */
export function OgFrame({ title, subtitle, footer }: OgFrameProps) {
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
      <div
        style={{
          display: 'flex',
          marginLeft: -8,
          fontSize: 156,
          lineHeight: 0.92,
          letterSpacing: -8.6,
        }}
      >
        {title}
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
