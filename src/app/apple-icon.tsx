import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

// A pool tile with a white wave: the wordmark's wave on the flyer blue.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1667c2', borderRadius: 0 }}>
        <svg width="130" height="130" viewBox="0 0 48 48">
          <path d="M6 20c6-6 12-6 18 0s12 6 18 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <path d="M6 32c6-6 12-6 18 0s12 6 18 0" fill="none" stroke="#8fe3ee" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </div>
    ),
    size,
  );
}
