import { ImageResponse } from 'next/og';

export const alt = 'Amrita Gupta Makeover Studio';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/* eslint-disable no-restricted-syntax */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAF8F5',
          color: '#1E1B18',
          padding: '72px 84px',
          border: '16px solid #F2EDE6',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 22,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: '#7A6249',
          }}
        >
          Bridal · Party · Editorial · Academy
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 78,
              lineHeight: 1.05,
              fontFamily: 'Georgia, serif',
            }}
          >
            Beauty that feels like you.
          </div>
          <div style={{ width: 96, height: 2, backgroundColor: '#9E8264' }} />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 28,
            fontFamily: 'Georgia, serif',
            color: '#1E1B18',
          }}
        >
          <span>Amrita Gupta Makeover Studio</span>
          <span style={{ fontSize: 22, fontFamily: 'sans-serif', color: '#7A6249' }}>
            Skin-first artistry
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
/* eslint-enable no-restricted-syntax */
