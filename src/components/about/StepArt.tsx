// Line illustrations for the three shipping steps, drawn in the site's ink and amber.
// Deliberately generic: the ID card carries no name, photo or number, only blank lines and a 21+ mark.

const ink = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const amber = { ...ink, stroke: 'var(--c-accent)' } as const;

export function IdCheckArt() {
  return (
    <svg viewBox="0 0 400 220" role="img" aria-label="An ID card with a 21+ mark and a check">
      <rect x="70" y="38" width="220" height="140" rx="10" {...ink} />
      <rect x="92" y="62" width="62" height="74" rx="4" {...ink} opacity=".7" />
      <circle cx="123" cy="90" r="13" {...ink} opacity=".7" />
      <path d="M100 132c5-14 14-20 23-20s18 6 23 20" {...ink} opacity=".7" />
      <path d="M172 72h88M172 92h70M172 112h80M92 156h120" {...ink} opacity=".45" />
      <rect x="226" y="140" width="48" height="26" rx="13" {...amber} />
      <text x="250" y="158" textAnchor="middle" fill="var(--c-accent)" fontSize="15" fontWeight="800">21+</text>
      <circle cx="312" cy="60" r="26" {...amber} />
      <path d="M300 60l9 9 16-18" {...amber} strokeWidth="3" />
    </svg>
  );
}

export function PlainBoxArt() {
  return (
    <svg viewBox="0 0 400 220" role="img" aria-label="A plain, unbranded shipping box">
      <path d="M200 40l110 42v92l-110 34-110-34V82z" {...ink} />
      <path d="M90 82l110 36 110-36M200 118v90" {...ink} />
      <path d="M145 61l110 39v30" {...amber} strokeWidth="3" />
      <rect x="222" y="140" width="56" height="34" rx="3" transform="rotate(-17 250 157)" {...ink} opacity=".6" />
      <path d="M232 153l34-10M234 161l24-7" {...ink} opacity=".45" transform="rotate(-3 250 157)" />
    </svg>
  );
}

export function DoorstepArt() {
  return (
    <svg viewBox="0 0 400 220" role="img" aria-label="A package at a front door, signed for on a clipboard">
      <path d="M70 200V30h110v170" {...ink} />
      <path d="M82 200V42h86v158" {...ink} opacity=".45" />
      <circle cx="156" cy="120" r="4" {...ink} />
      <path d="M40 200h330" {...ink} opacity=".5" />
      <path d="M190 160l34-12 34 12v36l-34 10-34-10z M190 160l34 12 34-12M224 172v34" {...ink} />
      <rect x="282" y="70" width="70" height="96" rx="6" {...ink} />
      <rect x="302" y="62" width="30" height="14" rx="4" {...ink} />
      <path d="M294 100h46M294 116h34" {...ink} opacity=".45" />
      <path d="M294 146c8-14 12 6 18-4s8-10 12 2 8-6 14-2" {...amber} strokeWidth="2.5" />
    </svg>
  );
}
