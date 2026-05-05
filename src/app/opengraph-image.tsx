import { ImageResponse } from 'next/og';

// Image metadata
export const alt = 'Dabt Edu - School Management System';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

// Image generation
export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 128,
          background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontFamily: 'system-ui',
        }}
      >
        <div style={{ fontSize: 140, fontWeight: 'bold', marginBottom: 20 }}>
          Dabt Edu
        </div>
        <div style={{ fontSize: 48, opacity: 0.9 }}>
          School Management System
        </div>
        <div style={{ fontSize: 36, opacity: 0.8, marginTop: 20 }}>
          نظام إدارة المدارس
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
