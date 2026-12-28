import { ImageResponse } from 'next/og';

/* eslint-disable no-restricted-syntax */
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#49372F',
          color: '#F8F1EA',
          borderRadius: '36px',
          fontSize: 96,
          fontFamily: 'Georgia, serif',
        }}
      >
        A
      </div>
    ),
    { width: 192, height: 192 },
  );
}
/* eslint-enable no-restricted-syntax */
