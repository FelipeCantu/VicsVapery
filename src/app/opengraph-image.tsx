import { ImageResponse } from 'next/og';

export const alt = 'Halfmoon Vapor, an online vape shop for adults 21+, under a cold half moon';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, color: '#eceff5', background: 'radial-gradient(circle at 78% 18%, #2a3350 0%, #121722 38%, #0b0e14 75%)' }}>
        <svg width="120" height="120" viewBox="0 0 32 32"><path d="M21.5 4.2A12.5 12.5 0 1 0 27.8 21 10 10 0 0 1 21.5 4.2Z" fill="#c9d3ff" /></svg>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 132, lineHeight: 0.95, letterSpacing: -3, fontWeight: 600, fontFamily: 'serif' }}>Halfmoon Vapor</div>
          <div style={{ fontSize: 34, marginTop: 24, color: '#9ea7b8' }}>Online vape shop for adults 21+. Age checked at checkout.</div>
        </div>
      </div>
    ),
    size,
  );
}
