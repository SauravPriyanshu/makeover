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
          backgroundColor: '#F8F1EA',
          color: '#49372F',
          padding: '72px 84px',
          border: '16px solid #E9DDD3',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 22,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: '#85524C',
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
          <div style={{ width: 96, height: 2, backgroundColor: '#C6A477' }} />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 28,
            fontFamily: 'Georgia, serif',
            color: '#49372F',
          }}
        >
          <span>Amrita Gupta Makeover Studio</span>
          <span style={{ fontSize: 22, fontFamily: 'sans-serif', color: '#85524C' }}>
            Skin-first artistry
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
/* eslint-enable no-restricted-syntax */
