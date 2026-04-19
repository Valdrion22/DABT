'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const PRIMARY = "#A855F7";
const INK = "#1A0B33";
const INK_SOFT = "rgba(26, 11, 51, 0.62)";
const PAPER = "#FFFFFF";

export default function PrivacyPage() {
  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        background: "#F5F5F7",
        fontFamily: "'IBM Plex Sans Arabic', system-ui, sans-serif",
        color: INK,
        padding: "40px 20px",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Noto+Kufi+Arabic:wght@400;700;900&family=JetBrains+Mono:wght@400;500;600&display=swap');
      `}</style>

      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <Link
          href="/login"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: PRIMARY,
            textDecoration: "none",
            fontSize: "14px",
            fontWeight: 600,
            marginBottom: "32px",
            transition: "opacity 200ms ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
          <ArrowLeft size={16} style={{ transform: "scaleX(-1)" }} />
          العودة لتسجيل الدخول
        </Link>

        <div
          style={{
            background: PAPER,
            borderRadius: "16px",
            padding: "48px",
            boxShadow: "0 4px 24px rgba(0, 0, 0, 0.06)",
          }}
        >
          <h1
            style={{
              fontFamily: "'Noto Kufi Arabic', sans-serif",
              fontWeight: 900,
              fontSize: "48px",
              lineHeight: 1.2,
              color: INK,
              marginBottom: "16px",
            }}
          >
            سياسة الخصوصية
          </h1>

          <p style={{ fontSize: "14px", color: INK_SOFT, marginBottom: "40px" }}>
            آخر تحديث: يناير 2026
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
            <section>
              <h2
                style={{
                  fontFamily: "'Noto Kufi Arabic', sans-serif",
                  fontWeight: 700,
                  fontSize: "24px",
                  color: INK,
                  marginBottom: "16px",
                }}
              >
                1. جمع البيانات
              </h2>
              <p style={{ fontSize: "16px", lineHeight: 1.8, color: INK_SOFT }}>
                نقوم بجمع البيانات الضرورية فقط لتشغيل النظام، بما في ذلك معلومات الموظفين والطلاب
                والحضور والسلوك. جميع البيانات مشفرة ومحمية وفقاً لأعلى معايير الأمان الدولية.
              </p>
            </section>

            <section>
              <h2
                style={{
                  fontFamily: "'Noto Kufi Arabic', sans-serif",
                  fontWeight: 700,
                  fontSize: "24px",
                  color: INK,
                  marginBottom: "16px",
                }}
              >
                2. استخدام البيانات
              </h2>
              <p style={{ fontSize: "16px", lineHeight: 1.8, color: INK_SOFT }}>
                نستخدم البيانات المجمعة فقط لأغراض تشغيل النظام التعليمي وتحسين الخدمات المقدمة. لا
                نشارك بياناتك مع أطراف ثالثة دون موافقتك الصريحة.
              </p>
            </section>

            <section>
              <h2
                style={{
                  fontFamily: "'Noto Kufi Arabic', sans-serif",
                  fontWeight: 700,
                  fontSize: "24px",
                  color: INK,
                  marginBottom: "16px",
                }}
              >
                3. حماية البيانات
              </h2>
              <p style={{ fontSize: "16px", lineHeight: 1.8, color: INK_SOFT }}>
                نستخدم تشفير AES-256 لحماية جميع البيانات المخزنة والمنقولة. يتم إجراء نسخ احتياطي
                آلي يومي، ونلتزم بمعايير ISO 27001 لأمن المعلومات.
              </p>
            </section>

            <section>
              <h2
                style={{
                  fontFamily: "'Noto Kufi Arabic', sans-serif",
                  fontWeight: 700,
                  fontSize: "24px",
                  color: INK,
                  marginBottom: "16px",
                }}
              >
                4. حقوقك
              </h2>
              <p style={{ fontSize: "16px", lineHeight: 1.8, color: INK_SOFT }}>
                لديك الحق في الوصول إلى بياناتك، تصحيحها، أو طلب حذفها. للاستفسارات المتعلقة
                بالخصوصية، يرجى التواصل معنا على support@dabt.om
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
