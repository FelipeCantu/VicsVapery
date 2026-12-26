import { ImageResponse } from 'next/og';

export const alt = 'Saltglass Pool & Spa: clear water, every visit. Pool maintenance, cleaning, repair and spa care. Call 772-555-0177.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// A composed card, not a crop: deep pool blue, a net of light, the wordmark and the phone number.
export default function OG() {
  const cells = Array.from({ length: 18 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: 'linear-gradient(160deg, #06264a 0%, #0b4a86 70%, #1667c2 100%)', color: '#fff', padding: '64px 72px', position: 'relative', fontFamily: 'sans-serif' }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: 'absolute', left: 0, top: 0, opacity: 0.35 }}>
          <path d="M0 120 C 140 60 260 180 420 110 S 700 40 860 130 S 1100 180 1200 100 M0 260 C 180 200 300 320 480 250 S 760 190 940 280 S 1120 300 1200 240 M0 410 C 160 350 330 460 520 390 S 820 330 990 420 S 1140 440 1200 380 M140 0 C 90 140 210 260 150 420 S 190 560 140 630 M460 0 C 410 160 530 250 470 410 S 520 560 470 630 M800 0 C 760 140 870 270 820 410 S 860 560 810 630 M1080 0 C 1040 140 1150 270 1090 410 S 1130 560 1090 630" fill="none" stroke="#9fe6f5" strokeWidth="3" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 120, fontStyle: 'italic', fontWeight: 700, lineHeight: 1 }}>Saltglass</div>
          <div style={{ fontSize: 30, letterSpacing: 8, textTransform: 'uppercase', opacity: 0.9, marginTop: 10 }}>Pool &amp; Spa</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2, lineHeight: 1 }}>Clear water, every visit.</div>
          <div style={{ fontSize: 30, marginTop: 18, color: '#cdeff7' }}>Maintenance · Cleaning · Repair · Spa</div>
          <div style={{ display: 'flex', marginTop: 30 }}>
            <div style={{ fontSize: 40, fontWeight: 800, background: '#fff', color: '#0b2540', padding: '14px 28px', borderRadius: 8 }}>Call 772-555-0177 for a free quote</div>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, display: 'flex' }}>
          {cells.map((i) => <div key={i} style={{ flex: 1, background: i % 2 ? '#1667c2' : '#8fe3ee' }} />)}
        </div>
      </div>
    ),
    size,
  );
}
