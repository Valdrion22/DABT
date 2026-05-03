'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useProductionQRScanner } from '@/lib/scanner/use-production-scanner';

const PRIMARY = "#A855F7";
const INK = "#1A0B33";
const INK_SOFT = "rgba(26, 11, 51, 0.62)";
const PAPER = "#FFFFFF";

export default function QRLoginPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [cameraEnabled, setCameraEnabled] = useState(true);

  const t = (ar: string, en: string) => (language === 'ar' ? ar : en);

  const handleQRData = async (data: string) => {
    if (loading) return;
    
    setError('');
    setLoading(true);

    try {
      // Validate QR format: TEACHER_LOGIN:{user_id}:{token}
      if (!data.startsWith('TEACHER_LOGIN:')) {
        setError(t('رمز QR غير صالح', 'Invalid QR code'));
        setLoading(false);
        return;
      }

      const response = await fetch('/api/auth/qr-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrData: data }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || t('فشل تسجيل الدخول', 'Login failed'));
        setLoading(false);
        return;
      }

      // Set session tokens
      if (result.session) {
        const { createClient } = await import('@/lib/supabase/client');
        const supabase = createClient();
        
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token,
        });
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          setError(t('فشل إنشاء الجلسة', 'Failed to create session'));
          setLoading(false);
          return;
        }
      }

      // Success - redirect to dashboard
      router.push(result.redirectUrl || '/dashboard');
    } catch (err) {
      console.error('QR login error:', err);
      setError(t('حدث خطأ أثناء تسجيل الدخول', 'An error occurred during login'));
      setLoading(false);
    }
  };

  const { cameraReady, cameraError } = useProductionQRScanner(
    videoRef,
    cameraEnabled,
    handleQRData,
    'single'
  );

  useEffect(() => {
    if (cameraError) {
      setError(t('فشل تشغيل الكاميرا', 'Failed to start camera'));
    }
  }, [cameraError, language]);

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      style={{
        width: '100%',
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #F5F0FF 0%, #E9DDFF 35%, #D8C4FF 100%)',
        fontFamily: "'IBM Plex Sans Arabic', system-ui, sans-serif",
        color: INK,
        padding: '20px',
      }}
    >
      {/* Header */}
      <div style={{ maxWidth: '600px', margin: '0 auto', marginBottom: '32px' }}>
        <button
          onClick={() => router.push('/login')}
          style={{
            background: 'none',
            border: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 0',
            color: INK_SOFT,
            fontSize: '14px',
            cursor: 'pointer',
            fontFamily: 'inherit',
            transition: 'color 180ms ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = INK)}
          onMouseLeave={(e) => (e.currentTarget.style.color = INK_SOFT)}
        >
          <ArrowLeft size={16} style={{ transform: language === 'ar' ? 'scaleX(-1)' : 'none' }} />
          {t('العودة لتسجيل الدخول', 'Back to login')}
        </button>

        <div style={{ marginTop: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ width: '24px', height: '2px', background: PRIMARY }} />
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '11px',
                letterSpacing: '0.26em',
                color: PRIMARY,
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
            >
              {t('مسح سريع', 'QUICK SCAN')}
            </span>
          </div>

          <h1
            style={{
              fontFamily: "'Noto Kufi Arabic', sans-serif",
              fontWeight: 900,
              fontSize: 'clamp(32px, 5vw, 48px)',
              lineHeight: 1.2,
              letterSpacing: '-0.01em',
              color: INK,
              margin: '0 0 12px 0',
            }}
          >
            {t('تسجيل الدخول برمز QR', 'QR Code Login')}
          </h1>

          <p
            style={{
              fontSize: '16px',
              lineHeight: 1.6,
              color: INK_SOFT,
              margin: 0,
            }}
          >
            {t(
              'امسح رمز QR الموجود على بطاقتك للدخول مباشرة',
              'Scan the QR code on your card to sign in instantly'
            )}
          </p>
        </div>
      </div>

      {/* Scanner */}
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div
          style={{
            background: PAPER,
            borderRadius: '24px',
            padding: '24px',
            boxShadow: '0 20px 60px rgba(168, 85, 247, 0.15)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Decorative corner brackets */}
          <div
            style={{
              position: 'absolute',
              top: '32px',
              left: '32px',
              width: '40px',
              height: '40px',
              borderTop: `3px solid ${PRIMARY}`,
              borderLeft: `3px solid ${PRIMARY}`,
              borderRadius: '4px 0 0 0',
              opacity: 0.3,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '32px',
              right: '32px',
              width: '40px',
              height: '40px',
              borderTop: `3px solid ${PRIMARY}`,
              borderRight: `3px solid ${PRIMARY}`,
              borderRadius: '0 4px 0 0',
              opacity: 0.3,
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '32px',
              left: '32px',
              width: '40px',
              height: '40px',
              borderBottom: `3px solid ${PRIMARY}`,
              borderLeft: `3px solid ${PRIMARY}`,
              borderRadius: '0 0 0 4px',
              opacity: 0.3,
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '32px',
              right: '32px',
              width: '40px',
              height: '40px',
              borderBottom: `3px solid ${PRIMARY}`,
              borderRight: `3px solid ${PRIMARY}`,
              borderRadius: '0 0 4px 0',
              opacity: 0.3,
            }}
          />

          <div
            style={{
              aspectRatio: '1',
              borderRadius: '16px',
              overflow: 'hidden',
              background: '#000',
              position: 'relative',
            }}
          >
            {loading && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0, 0, 0, 0.7)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 10,
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    border: '3px solid rgba(255, 255, 255, 0.3)',
                    borderTopColor: 'white',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
                <p style={{ color: 'white', fontSize: '14px' }}>
                  {t('جارٍ تسجيل الدخول...', 'Logging in...')}
                </p>
              </div>
            )}

            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </div>

          {error && (
            <div
              style={{
                marginTop: '20px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '16px',
                background: 'rgba(196, 30, 30, 0.04)',
                border: '1px solid rgba(196, 30, 30, 0.15)',
                borderRadius: '12px',
                color: '#8B1E1E',
                fontSize: '14px',
                lineHeight: 1.5,
              }}
            >
              <AlertCircle size={18} style={{ marginTop: '2px', flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <div
            style={{
              marginTop: '20px',
              padding: '16px',
              background: 'rgba(168, 85, 247, 0.04)',
              border: '1px solid rgba(168, 85, 247, 0.15)',
              borderRadius: '12px',
              fontSize: '13px',
              color: INK_SOFT,
              lineHeight: 1.6,
            }}
          >
            <p style={{ margin: 0 }}>
              {t(
                '💡 ضع رمز QR في منتصف الإطار. سيتم تسجيل الدخول تلقائياً عند المسح.',
                '💡 Place the QR code in the center of the frame. Login will happen automatically when scanned.'
              )}
            </p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
