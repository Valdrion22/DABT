'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const PRIMARY = "#A855F7";
const INK = "#1A0B33";
const INK_SOFT = "rgba(26, 11, 51, 0.62)";
const PAPER = "#FFFFFF";

export default function TermsPage() {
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
            شروط الاستخدام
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
                1. قبول الشروط
              </h2>
              <p style={{ fontSize: "16px", lineHeight: 1.8, color: INK_SOFT }}>
                باستخدامك لنظام ضبط، فإنك توافق على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق
                على أي من هذه الشروط، يرجى عدم استخدام النظام.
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
                2. الاستخدام المسموح
              </h2>
              <p style={{ fontSize: "16px", lineHeight: 1.8, color: INK_SOFT }}>
                النظام مخصص للاستخدام من قبل موظفي المدارس المشتركة فقط. يُحظر استخدام النظام لأي
                أغراض غير قانونية أو غير مصرح بها.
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
                3. مسؤوليات المستخدم
              </h2>
              <p style={{ fontSize: "16px", lineHeight: 1.8, color: INK_SOFT }}>
                أنت مسؤول عن الحفاظ على سرية بيانات تسجيل الدخول الخاصة بك. يجب عليك إخطارنا فوراً
                بأي استخدام غير مصرح به لحسابك.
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
                4. حدود المسؤولية
              </h2>
              <p style={{ fontSize: "16px", lineHeight: 1.8, color: INK_SOFT }}>
                نبذل قصارى جهدنا لضمان توفر النظام وموثوقيته، لكننا لا نضمن عدم انقطاع الخدمة أو
                خلوها من الأخطاء. للاستفسارات، تواصل معنا على support@dabt.om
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
                5. التعديلات
              </h2>
              <p style={{ fontSize: "16px", lineHeight: 1.8, color: INK_SOFT }}>
                نحتفظ بالحق في تعديل هذه الشروط في أي وقت. سيتم إخطارك بأي تغييرات جوهرية عبر
                البريد الإلكتروني أو من خلال النظام.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
