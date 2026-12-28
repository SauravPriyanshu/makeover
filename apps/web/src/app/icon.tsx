import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

/* eslint-disable no-restricted-syntax */
export default function Icon() {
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
          borderRadius: '8px',
          fontSize: 20,
          fontFamily: 'Georgia, serif',
        }}
      >
        A
      </div>
    ),
    { ...size },
  );
}
/* eslint-enable no-restricted-syntax */
