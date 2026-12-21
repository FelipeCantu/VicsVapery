import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

// The Halfmoon mark: a pale crescent on the night ground.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0b0e14', borderRadius: 0 }}>
        <svg width="118" height="118" viewBox="0 0 32 32"><path d="M21.5 4.2A12.5 12.5 0 1 0 27.8 21 10 10 0 0 1 21.5 4.2Z" fill="#c9d3ff" /></svg>
      </div>
    ),
    size,
  );
}
