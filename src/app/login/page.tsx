'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isEmailLike, isPlaceholderEmail, normalizeUsername } from "@/lib/auth/identity";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Mail,
  Lock,
  User as UserIcon,
} from "lucide-react";
import { DabtLogoMarkImg } from "@/components/brand/dabt-logo";

// ─────────────────────────────────────────────────────────────────────────────
// Hero Carousel (unchanged — Gulf Modern Editorial)
// ─────────────────────────────────────────────────────────────────────────────

const SLIDE_DURATION = 7000;

const heroSlides = [
  {
    numberLatin: "01",
    kicker: "الذكاء الاصطناعي",
    kickerLatin: "INTELLIGENCE",
    title: ["قرارات ذكية", "قبل أن تسأل"],
    body: "يحلل النظام أنماط الحضور والأداء ليكشف ما تحتاج معرفته — قبل أن تبحث عنه.",
    features: ["تحليل تنبؤي", "تقارير فورية", "تنبيهات مبكرة"],
  },
  {
    numberLatin: "02",
    kicker: "حماية البيانات",
    kickerLatin: "SECURITY",
    title: ["بياناتك", "في مأمن"],
    body: "تشفير من طرف إلى طرف، نسخ احتياطي آلي، وامتثال لمعايير الأمان الدولية.",
    features: ["تشفير AES-256", "نسخ احتياطي آلي", "امتثال ISO 27001"],
  },
  {
    numberLatin: "03",
    kicker: "منصة موحدة",
    kickerLatin: "CONNECTION",
    title: ["الجميع", "في مكان واحد"],
    body: "معلمون، إداريون، طلاب، وأولياء أمور — كل الأدوات والصلاحيات في سياق واحد.",
    features: ["صلاحيات دقيقة", "إشعارات فورية", "تطبيق جوال"],
  },
  {
    numberLatin: "04",
    kicker: "أداء فائق",
    kickerLatin: "SCALE",
    title: ["من فصل", "إلى آلاف"],
    body: "بُني ليواكب نمو مدرستك — استجابة سريعة مهما كان حجم البيانات.",
    features: ["أداء فائق", "قابل للتوسع", "جاهز للمستقبل"],
  },
];

function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-advance carousel
  useEffect(() => {
    // Don't start interval if paused
    if (paused) return;

    const intervalId = setInterval(() => {
      setIndex((prevIndex) => {
        const next = (prevIndex + 1) % heroSlides.length;
        return next;
      });
    }, SLIDE_DURATION);

    return () => {
      clearInterval(intervalId);
    };
  }, [paused]);

  const slide = heroSlides[index];

  return (
    <div
      dir="rtl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(180deg, #F5F0FF 0%, #E9DDFF 35%, #D8C4FF 100%)",
        color: "#1A0B33",
        isolation: "isolate",
      }}
    >
      {/* Dot pattern overlay */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.6,
          backgroundImage: "radial-gradient(rgba(168,85,247,0.10) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          zIndex: 0,
        }}
      />

      {/* Animated glow blobs */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: "-20%",
          right: "-15%",
          width: "520px",
          height: "520px",
          borderRadius: "50%",
          background: "radial-gradient(circle, #C4B5FD 0%, transparent 70%)",
          filter: "blur(80px)",
          opacity: 0.5,
          animation: "hc-pulse 8s ease-in-out infinite",
          zIndex: 1,
        }}
      />
      <div
        aria-hidden
        style={{
          position: "absolute",
          bottom: "-20%",
          left: "-15%",
          width: "420px",
          height: "420px",
          borderRadius: "50%",
          background: "radial-gradient(circle, #DDD6FE 0%, transparent 70%)",
          filter: "blur(80px)",
          opacity: 0.5,
          animation: "hc-pulse 10s ease-in-out infinite 2s",
          zIndex: 1,
        }}
      />

      {/* Large Arabic letter ض - Light theme */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid meet"
        style={{
          position: "absolute",
          right: "-180px",
          bottom: "-150px",
          width: "950px",
          height: "950px",
          opacity: 0.08,
          animation: "hc-drift 24s ease-in-out infinite",
          zIndex: 1,
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ض-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: "#A855F7", stopOpacity: 0.4 }} />
            <stop offset="100%" style={{ stopColor: "#7C3AED", stopOpacity: 0.3 }} />
          </linearGradient>
        </defs>
        <text
          x="50%"
          y="52%"
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="'Noto Kufi Arabic', 'Amiri', serif"
          fontSize="850"
          fontWeight="900"
          fill="url(#ض-gradient)"
          style={{
            letterSpacing: "-0.03em",
          }}
        >
          ض
        </text>
      </svg>

      {/* Slide number indicator */}
      <div
        style={{
          position: "absolute",
          top: "40px",
          left: "40px",
          zIndex: 10,
          display: "flex",
          alignItems: "baseline",
          gap: "10px",
          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
          color: "#7C3AED",
        }}
      >
        <span
          key={`num-${index}`}
          className="hc-reveal"
          style={{ fontSize: "48px", fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em" }}
        >
          {slide.numberLatin}
        </span>
        <span style={{ fontSize: "16px", color: "rgba(124,58,237,0.4)", fontWeight: 400 }}>
          /
        </span>
        <span style={{ fontSize: "16px", color: "rgba(124,58,237,0.4)", fontWeight: 400 }}>
          04
        </span>
      </div>

      {/* Main content */}
      <div
        key={`content-${index}`}
        style={{
          position: "relative",
          zIndex: 5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 8%",
          maxWidth: "750px",
        }}
      >
        {/* Kicker */}
        <div
          className="hc-reveal"
          style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "28px" }}
        >
          <div style={{ width: "28px", height: "2px", background: "#7C3AED" }} />
          <span
            style={{
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "15px",
              fontWeight: 600,
              color: "#7C3AED",
              letterSpacing: "0.02em",
            }}
          >
            {slide.kicker}
          </span>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "10px",
              letterSpacing: "0.28em",
              color: "rgba(124, 58, 237, 0.5)",
              textTransform: "uppercase",
            }}
          >
            {slide.kickerLatin}
          </span>
        </div>

        {/* Title */}
        <h1
          style={{
            fontFamily: "'Noto Kufi Arabic', sans-serif",
            fontWeight: 900,
            fontSize: "clamp(44px, 5vw, 72px)",
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            color: "#1A0B33",
            margin: "0 0 28px 0",
          }}
        >
          <div className="hc-reveal hc-s1">{slide.title[0]}</div>
          <div className="hc-reveal hc-s2">{slide.title[1]}</div>
        </h1>

        {/* Body text */}
        <p
          className="hc-reveal hc-s3"
          style={{
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            fontSize: "17px",
            lineHeight: 1.8,
            color: "rgba(26, 11, 51, 0.7)",
            margin: "0 0 40px 0",
            maxWidth: "480px",
          }}
        >
          {slide.body}
        </p>

        {/* Features list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {slide.features.map((f, i) => (
            <div
              key={`${index}-${i}`}
              className={`hc-reveal hc-feat hc-s${4 + i}`}
              style={{
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "15px",
                fontWeight: 500,
                color: "rgba(26, 11, 51, 0.85)",
                paddingRight: "24px",
                position: "relative",
              }}
            >
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Progress bar and dots */}
      <div
        style={{
          position: "absolute",
          bottom: "40px",
          left: "40px",
          right: "40px",
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          gap: "24px",
        }}
      >
        <div
          style={{
            flex: 1,
            height: "2px",
            background: "rgba(124, 58, 237, 0.2)",
            position: "relative",
            overflow: "hidden",
            borderRadius: "2px",
          }}
        >
          <div
            key={`prog-${index}-${paused}`}
            className="hc-prog"
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(90deg, rgba(124,58,237,0) 0%, #7C3AED 100%)",
              animationPlayState: paused ? "paused" : "running",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              className="hc-dot"
              style={{
                height: "16px",
                width: i === index ? "24px" : "16px",
                background: i === index ? "#7C3AED" : "rgba(124, 58, 237, 0.3)",
                border: "none",
                padding: 0,
                cursor: "pointer",
                transition: "width 400ms cubic-bezier(0.2,0.8,0.2,1), background 300ms",
                borderRadius: "4px",
                minWidth: "16px",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Login Page
// ─────────────────────────────────────────────────────────────────────────────

// Test accounts with passwords
const TEST_ACCOUNTS = [
  { username: "ahmed.harthi@school.om", password: "Teacher123!", role: "معلم", name: "أحمد الحارثي" },
  { username: "fatima.saeedi@school.om", password: "Teacher123!", role: "معلمة", name: "فاطمة السعيدي" },
  { username: "mohammed.balushi@school.om", password: "Teacher123!", role: "معلم", name: "محمد البلوشي" },
  { username: "abdullah.hinai@school.om", password: "teacher123", role: "مدير", name: "عبدالله الهنائي" },
  { username: "salim.rashidi@school.om", password: "teacher123", role: "ضابط غياب", name: "سالم الراشدي" },
  { username: "maryam.balushi@school.om", password: "teacher123", role: "شؤون طلاب", name: "مريم البلوشي" },
];

// Dabt Brand Colors - Duolingo Style
const PAPER = "#FFFFFF";
const INK = "#1A0B33";
const INK_SOFT = "rgba(26, 11, 51, 0.62)";
const INK_MUTED = "rgba(26, 11, 51, 0.42)";
const HAIRLINE = "rgba(26, 11, 51, 0.14)";
const HAIRLINE_HOVER = "rgba(26, 11, 51, 0.28)";
const PRIMARY = "#A855F7"; // Duo Purple
const ACCENT = "#3B82F6"; // Electric Blue
const SUCCESS = "#58CC02"; // Parrot Green
const WARNING = "#FF9600"; // Mango Orange

export default function LoginPage() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [mode, setMode] = useState<"login" | "forgot" | "check-email" | "no-account">("login");
  const [language, setLanguage] = useState<"ar" | "en">("ar");
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showTestAccounts, setShowTestAccounts] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Load rememberMe preference on mount
  useEffect(() => {
    const savedPreference = localStorage.getItem('dabt-remember-me');
    if (savedPreference === 'true') {
      setRememberMe(true);
    }
  }, []);

  // Check if already authenticated - prevent multiple renders
  useEffect(() => {
    let mounted = true;
    let redirecting = false;
    
    const checkAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        // Clear invalid refresh token if error
        if (error) {
          await supabase.auth.signOut();
        }
        
        if (mounted && session && !redirecting) {
          redirecting = true;
          router.replace('/dashboard');
        } else if (mounted && !redirecting) {
          setCheckingAuth(false);
        }
      } catch (err) {
        if (mounted && !redirecting) {
          setCheckingAuth(false);
        }
      }
    };

    checkAuth();
    
    return () => {
      mounted = false;
    };
  }, []); // Remove router/supabase deps - stable refs

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const rawInput = usernameOrEmail.trim();
      let emailToUse: string;

      if (isEmailLike(rawInput)) {
        if (isPlaceholderEmail(rawInput)) {
          setError(
            language === 'ar'
              ? 'لا يمكن تسجيل الدخول ببريد العنصر النائب. استخدم اسم المستخدم.'
              : 'Cannot sign in with the placeholder email. Use your username instead.'
          );
          setLoading(false);
          return;
        }
        emailToUse = rawInput.toLowerCase();
      } else {
        const username = normalizeUsername(rawInput);
        const { data: resolvedEmail, error: rpcError } = await supabase.rpc(
          'get_email_from_username',
          { input_username: username }
        );

        if (rpcError || !resolvedEmail) {
          setError(
            language === 'ar'
              ? `لم يُعثر على حساب باسم المستخدم "${username}".`
              : `No account found for username "${username}".`
          );
          setLoading(false);
          return;
        }
        emailToUse = resolvedEmail as string;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: emailToUse,
        password: password,
      });

      if (signInError) {
         
        console.error('[login] signIn failed', { code: signInError.code, status: signInError.status, message: signInError.message });
        const code = signInError.code ?? '';
        const msg = signInError.message ?? '';
        let userMsg: string;
        if (code === 'email_not_confirmed' || /not confirmed/i.test(msg)) {
          userMsg = language === 'ar'
            ? 'الحساب موجود لكن البريد لم يُؤكَّد بعد. تحقق من بريدك أو اطلب رابط تأكيد جديد.'
            : 'Account exists but email not confirmed. Check your inbox or request a new confirmation link.';
        } else if (code === 'invalid_credentials' || /invalid login credentials/i.test(msg)) {
          userMsg = language === 'ar'
            ? 'اسم المستخدم أو كلمة المرور غير صحيحة.'
            : 'Invalid username or password.';
        } else {
          userMsg = `${signInError.message} (${code || signInError.status || 'auth'})`;
        }
        setError(userMsg);
        setLoading(false);
        return;
      }

      if (data.session) {
        // Save rememberMe preference
        localStorage.setItem('dabt-remember-me', rememberMe ? 'true' : 'false');

        setSuccess(language === "ar" ? "تم تسجيل الدخول بنجاح" : "Login successful");

        // Keep loading state active during navigation
        // Use push instead of replace to avoid multiple renders
        router.push('/dashboard');
        // Don't set loading to false - let navigation complete
      } else {
        setLoading(false);
      }
    } catch (err) {
      setError(language === "ar" ? "حدث خطأ أثناء تسجيل الدخول" : "An error occurred during login");
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const rawInput = usernameOrEmail.trim();
      let resolvedEmail: string;

      if (isEmailLike(rawInput)) {
        if (isPlaceholderEmail(rawInput)) {
          setError(
            language === 'ar'
              ? 'لا يمكن إرسال رابط الاستعادة إلى بريد العنصر النائب.'
              : 'Cannot send reset link to the placeholder email.'
          );
          setLoading(false);
          return;
        }
        resolvedEmail = rawInput.toLowerCase();
      } else {
        const username = normalizeUsername(rawInput);
        const { data, error: rpcError } = await supabase.rpc(
          'get_email_from_username',
          { input_username: username }
        );
        if (rpcError || !data) {
          setError(
            language === 'ar'
              ? `لم يُعثر على حساب باسم المستخدم "${username}".`
              : `No account found for username "${username}".`
          );
          setLoading(false);
          return;
        }
        resolvedEmail = data as string;
      }

      if (isPlaceholderEmail(resolvedEmail)) {
        setError(
          language === 'ar'
            ? 'هذا الحساب لا يحتوي على بريد إلكتروني حقيقي. أضِفه من الإعدادات أو تواصل مع المسؤول.'
            : 'This account has no real email yet. Add one from Settings or contact your admin.'
        );
        setLoading(false);
        return;
      }

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(resolvedEmail, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (resetError) {
        setError(resetError.message);
        setLoading(false);
        return;
      }

      setLoading(false);
      setMode("check-email");
    } catch (err) {
      setError(language === 'ar' ? 'حدث خطأ غير متوقع' : 'Unexpected error');
      setLoading(false);
    }
  };

  const quickLogin = (u: string, p: string) => {
    setUsernameOrEmail(u);
    setPassword(p);
  };

  const toggleLanguage = () => {
    setLanguage(language === "ar" ? "en" : "ar");
  };

  // Translation helper
  const t = (ar: string, en: string) => (language === "ar" ? ar : en);

  // Show loading while checking auth
  if (checkingAuth) {
    return (
      <div style={{
        width: "100%",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#F5F5F7",
      }}>
        <div style={{
          width: "40px",
          height: "40px",
          border: "3px solid rgba(168, 85, 247, 0.2)",
          borderTop: "3px solid #A855F7",
          borderRadius: "50%",
          animation: "hc-spin 0.8s linear infinite",
        }} />
      </div>
    );
  }

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      style={{
        width: "100%",
        height: "100vh",
        minHeight: "100vh",
        display: "flex",
        fontFamily: "'IBM Plex Sans Arabic', system-ui, sans-serif",
        background: "#F5F5F7",
        color: INK,
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: "hidden",
        margin: 0,
        padding: 0,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Noto+Kufi+Arabic:wght@400;700;900&family=Instrument+Serif:ital,wght@0,400;0,500;1,400;1,500&family=JetBrains+Mono:wght@400;500;600&display=swap');

        /* Global mobile fix */
        @media (max-width: 1023px) {
          html, body {
            height: 100vh !important;
            height: 100dvh !important;
            width: 100vw !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
          }
        }

        @keyframes hc-reveal {
          0%   { transform: translateY(24px); opacity: 0; clip-path: inset(0 0 100% 0); }
          60%  { opacity: 1; }
          100% { transform: translateY(0);    opacity: 1; clip-path: inset(0 0 0% 0); }
        }
        @keyframes hc-fade-up {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes hc-drift {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50%      { transform: translate(-12px, 16px) rotate(-1.2deg); }
        }
        @keyframes hc-pulse {
          0%, 100% { opacity: 0.55; transform: scale(1); }
          50%      { opacity: 0.75; transform: scale(1.08); }
        }
        @keyframes hc-prog {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
        @keyframes hc-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(-3deg); }
        }

        .hc-reveal  { animation: hc-reveal 850ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
        .hc-fade-up { animation: hc-fade-up 600ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
        .hc-s1 { animation-delay: 60ms; }
        .hc-s2 { animation-delay: 160ms; }
        .hc-s3 { animation-delay: 280ms; }
        .hc-s4 { animation-delay: 400ms; }
        .hc-s5 { animation-delay: 500ms; }
        .hc-s6 { animation-delay: 600ms; }

        .hc-feat::before {
          content: "";
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 8px;
          height: 8px;
          background: #7C3AED;
          border-radius: 50%;
        }
        .hc-prog {
          transform-origin: right center;
          animation: hc-prog ${SLIDE_DURATION}ms linear both;
        }
        .hc-dot:hover { background: rgba(124, 58, 237, 0.7) !important; }

        /* Soft modern pill inputs — matches landing aesthetic */
        .form-input {
          width: 100%;
          background: ${PAPER};
          border: 1px solid rgba(168, 85, 247, 0.18);
          border-radius: 16px;
          padding: 16px 44px 16px 16px;
          font-size: 15px;
          font-family: 'IBM Plex Sans Arabic', sans-serif;
          color: ${INK};
          outline: none;
          box-shadow: 0 1px 2px rgba(168, 85, 247, 0.04);
          transition: all 200ms ease;
        }
        .form-input::placeholder {
          color: ${INK_MUTED};
          font-weight: 400;
        }
        .form-input:hover {
          border-color: rgba(168, 85, 247, 0.4);
        }
        .form-input:focus {
          border-color: ${PRIMARY};
          box-shadow: 0 0 0 4px rgba(168, 85, 247, 0.12);
        }

        /* CTA button — dark navy gradient matching landing */
        .cta-btn {
          width: 100%;
          background: linear-gradient(135deg, #1A1A2E 0%, #16213E 100%);
          color: white;
          border: none;
          padding: 16px 24px;
          font-family: 'IBM Plex Sans Arabic', sans-serif;
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 0.01em;
          border-radius: 999px;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: all 180ms ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          box-shadow: 0 6px 20px rgba(26, 26, 46, 0.25);
        }
        .cta-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 28px rgba(26, 26, 46, 0.32);
        }
        .cta-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .cta-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        /* Link styles */
        .link-subtle {
          color: ${INK};
          font-size: 14px;
          text-decoration: none;
          border-bottom: 1px solid transparent;
          transition: border-color 200ms ease;
          padding-bottom: 1px;
        }
        .link-subtle:hover { border-bottom-color: ${INK}; }

        .link-primary {
          color: ${PRIMARY};
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          border-bottom: 2px solid transparent;
          transition: border-color 200ms ease;
          padding-bottom: 1px;
          cursor: pointer;
          background: none;
          border-top: none;
          border-left: none;
          border-right: none;
          font-family: inherit;
          padding: 0 0 1px 0;
        }
        .link-primary:hover { border-bottom-color: ${PRIMARY}; }

        /* Custom checkbox - chunky style */
        .ck-wrap { cursor: pointer; display: inline-flex; align-items: center; gap: 10px; user-select: none; }
        .ck-box {
          width: 20px;
          height: 20px;
          border: 2px solid ${HAIRLINE_HOVER};
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 180ms ease;
          background: ${PAPER};
        }
        .ck-box.checked {
          background: ${PRIMARY};
          border-color: ${PRIMARY};
          border-bottom: 3px solid #8B33EA;
        }
        .ck-check { opacity: 0; transform: scale(0.5); transition: all 180ms ease; }
        .ck-box.checked .ck-check { opacity: 1; transform: scale(1); }

        /* Dev account pill - chunky */
        .dev-pill {
          background: ${PAPER};
          border: 2px solid rgba(0, 0, 0, 0.08);
          border-bottom: 3px solid rgba(0, 0, 0, 0.12);
          border-radius: 10px;
          padding: 12px 14px;
          text-align: right;
          cursor: pointer;
          font-family: inherit;
          transition: all 200ms ease;
          width: 100%;
        }
        .dev-pill:hover {
          border-color: ${PRIMARY};
          border-bottom-color: ${PRIMARY};
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(168, 85, 247, 0.15);
        }
        .dev-pill:active {
          transform: translateY(1px);
          border-bottom-width: 2px;
        }

        /* Hide scrollbar but allow scroll */
        .form-scroll::-webkit-scrollbar { width: 0; background: transparent; }
        .form-scroll { scrollbar-width: none; }

        @media (max-width: 1023px) {
          /* Main container adjustments */
          body, html {
            height: 100% !important;
            overflow: hidden !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          
          .hero-panel { 
            display: none !important; 
          }
          
          .form-panel { 
            max-width: 100vw !important; 
            width: 100vw !important;
            padding: 0 !important;
            background: ${PAPER} !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
            height: 100vh !important;
            height: 100dvh !important;
            display: flex !important;
            flex-direction: column !important;
            -webkit-overflow-scrolling: touch !important;
            justify-content: space-between !important;
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            margin: 0 !important;
            min-height: 100vh !important;
            min-height: 100dvh !important;
          }
          
          /* Mobile-specific adjustments */
          .mobile-title {
            font-size: clamp(28px, 7vw, 34px) !important;
            margin-bottom: 8px !important;
            line-height: 1.2 !important;
            font-weight: 900 !important;
          }
          
          .mobile-subtitle {
            font-size: 13px !important;
            margin-bottom: 20px !important;
            line-height: 1.5 !important;
            font-weight: 400 !important;
          }
          
          .mobile-kicker {
            margin-bottom: 12px !important;
          }
          
          .mobile-kicker-number {
            font-size: 20px !important;
          }
          
          .mobile-kicker-text {
            font-size: 13px !important;
          }
          
          .mobile-form-gap {
            gap: 14px !important;
          }
          
          .mobile-brand-logo {
            width: auto !important;
            height: auto !important;
            min-height: 44px !important;
            display: flex !important;
            align-items: center !important;
          }
          .mobile-brand-logo img {
            height: clamp(40px, 11vw, 52px) !important;
            width: auto !important;
            max-width: 56vw !important;
          }
          
          .mobile-brand-text {
            font-size: 10px !important;
            letter-spacing: 0.2em !important;
          }
          
          .mobile-lang-btn {
            padding: 6px 12px !important;
            font-size: 9px !important;
          }
          
          .form-input {
            padding: 14px 40px 14px 14px !important;
            font-size: 15px !important;
            border-radius: 10px !important;
            border-width: 2px !important;
            border-bottom-width: 3px !important;
            min-height: 52px !important;
          }
          
          .cta-btn {
            padding: 16px 20px !important;
            font-size: 15px !important;
            border-radius: 10px !important;
            border-bottom-width: 4px !important;
            min-height: 56px !important;
            font-weight: 700 !important;
          }
          
          /* Hide floating shapes on mobile for cleaner look */
          .form-panel svg[aria-hidden="true"] {
            display: none !important;
          }
          
          /* Adjust spacing for mobile - CRITICAL FIX */
          .mobile-content-wrapper {
            padding: 0 20px !important;
            flex: 1 1 auto !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: center !important;
            min-height: 0 !important;
            margin: 0 auto !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          
          /* Compact form labels on mobile */
          .form-input-wrap label {
            font-size: 12px !important;
            margin-bottom: 8px !important;
            font-weight: 600 !important;
          }
          
          /* Make dev accounts section more compact on mobile */
          .dev-accounts-wrapper {
            grid-template-columns: 1fr !important;
            max-height: 160px !important;
            overflow-y: auto !important;
            gap: 8px !important;
            margin-top: 12px !important;
          }
          
          .dev-pill {
            padding: 10px 12px !important;
            font-size: 11px !important;
            border-width: 2px !important;
            border-bottom-width: 3px !important;
          }
          
          .dev-pill > div > div:first-child {
            font-size: 12px !important;
            font-weight: 600 !important;
          }
          
          .dev-pill > div > div:last-child {
            font-size: 10px !important;
          }
          
          /* Compact footer on mobile */
          .mobile-footer {
            font-size: 10px !important;
            padding: 16px 20px !important;
            gap: 8px !important;
            margin-top: 0 !important;
            flex-wrap: wrap !important;
            justify-content: center !important;
            border-top: 1px solid rgba(0, 0, 0, 0.08) !important;
          }
          
          .mobile-footer > div:first-child {
            width: 100% !important;
            text-align: center !important;
            margin-bottom: 8px !important;
          }
          
          .mobile-footer > div:last-child {
            width: 100% !important;
            justify-content: center !important;
          }
          
          .mobile-footer a {
            font-size: 11px !important;
          }
          
          /* Top bar spacing fix */
          .form-panel > div:first-child {
            flex-shrink: 0 !important;
            margin: 0 !important;
            padding: 16px 20px !important;
          }
          
          /* Add padding to bottom section on mobile */
          .form-panel > div:last-child {
            padding: 0 !important;
            margin: 0 !important;
            flex-shrink: 0 !important;
          }
          
          /* Reduce icon sizes on mobile */
          .form-input-wrap svg {
            width: 18px !important;
            height: 18px !important;
          }
          
          /* Checkbox on mobile */
          .ck-box {
            width: 20px !important;
            height: 20px !important;
          }
          
          .ck-wrap span {
            font-size: 13px !important;
          }
          
          /* Links on mobile */
          .link-primary, .link-subtle {
            font-size: 13px !important;
          }
          
          /* Remember/Forgot row */
          .mobile-remember-row {
            padding-top: 4px !important;
            margin-bottom: 4px !important;
          }
          
          /* No account text */
          .mobile-no-account {
            padding-top: 8px !important;
            font-size: 13px !important;
          }
          
          /* Error/success messages */
          .hc-fade-up {
            padding: 12px 14px !important;
            font-size: 13px !important;
          }
          
          .hc-fade-up svg {
            width: 16px !important;
            height: 16px !important;
          }
          
          /* Dev accounts toggle button */
          .mobile-dev-toggle {
            font-size: 11px !important;
            padding: 12px 20px !important;
            text-align: center !important;
            display: block !important;
            width: 100% !important;
          }
        }

        /* Oman flag hover effect on MUSCAT, OM */
        .muscat-hover:hover {
          background: linear-gradient(
            to right,
            rgba(206, 17, 38, 0.7) 0%,
            rgba(206, 17, 38, 0.7) 33%,
            rgba(255, 255, 255, 0.9) 33%,
            rgba(255, 255, 255, 0.9) 66%,
            rgba(0, 123, 85, 0.7) 66%,
            rgba(0, 123, 85, 0.7) 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: blur(0.3px);
          letter-spacing: 0.24em;
        }

        @media (prefers-reduced-motion: reduce) {
          .hc-reveal, .hc-fade-up, .hc-prog, .hc-drift, .hc-pulse, .float, .float-slow { animation: none !important; }
        }
      `}</style>

      {/* ═══════════════════════════════════════════════════════════════════
          FORM PANEL — Left side in RTL (right visually), on gray background
          ═══════════════════════════════════════════════════════════════════ */}
      <div
        className="form-panel"
        style={{
          flex: "0 0 52%",
          minHeight: "100vh",
          position: "relative",
          overflow: "visible",
          background: "transparent",
          padding: "clamp(20px, 4vw, 32px) 6%",
          paddingTop:
            "max(clamp(20px, 4vw, 32px), calc(env(safe-area-inset-top, 0px) + 8px))",
          display: "flex",
          flexDirection: "column",
          margin: 0,
        }}
      >
        {/* Playful Duolingo-style floating shapes */}
        <svg
          style={{
            position: "absolute",
            top: "10%",
            right: "5%",
            width: "80px",
            height: "80px",
            opacity: 0.08,
            animation: "float 6s ease-in-out infinite",
            zIndex: 1,
          }}
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle cx="50" cy="50" r="45" fill={PRIMARY} />
        </svg>

        <svg
          style={{
            position: "absolute",
            top: "60%",
            left: "8%",
            width: "60px",
            height: "60px",
            opacity: 0.06,
            animation: "float-slow 8s ease-in-out infinite",
            zIndex: 1,
          }}
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <rect x="10" y="10" width="80" height="80" rx="20" fill={ACCENT} />
        </svg>

        <svg
          style={{
            position: "absolute",
            bottom: "15%",
            right: "10%",
            width: "50px",
            height: "50px",
            opacity: 0.07,
            animation: "float 7s ease-in-out infinite 1s",
            zIndex: 1,
          }}
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle cx="50" cy="50" r="40" fill={SUCCESS} />
        </svg>

        <svg
          style={{
            position: "absolute",
            top: "35%",
            left: "5%",
            width: "45px",
            height: "45px",
            opacity: 0.05,
            animation: "float-slow 9s ease-in-out infinite 2s",
            zIndex: 1,
          }}
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <rect x="15" y="15" width="70" height="70" rx="15" fill={WARNING} />
        </svg>

        {/* ── TOP BAR: brand + language ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "auto",
            position: "relative",
            zIndex: 3,
            flexShrink: 0,
            paddingBottom: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              minWidth: 0,
            }}
          >
            <div
              className="mobile-brand-logo"
              style={{
                flexShrink: 0,
                lineHeight: 0,
              }}
            >
              <DabtLogoMarkImg
                alt="Dabt"
                pixelWidth={52}
                style={{
                  height: "clamp(44px, 11vw, 56px)",
                  width: "auto",
                  filter:
                    "drop-shadow(0 6px 18px rgba(109, 40, 217, 0.28))",
                }}
              />
            </div>
            <div
              className="mobile-brand-text"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "12px",
                letterSpacing: "0.22em",
                color: INK,
                textTransform: "uppercase",
                fontWeight: 700,
                lineHeight: 1.25,
                paddingTop: "2px",
              }}
            >
              {language === 'ar' ? "ضبط" : "DABT"}
            </div>
          </div>

          <button
            onClick={toggleLanguage}
            className="link-subtle mobile-lang-btn"
            style={{
              background: PAPER,
              border: `2px solid rgba(0, 0, 0, 0.08)`,
              padding: "7px 14px",
              borderRadius: "999px",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px",
              letterSpacing: "0.18em",
              cursor: "pointer",
              color: INK_SOFT,
              transition: "all 200ms ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = PRIMARY;
              e.currentTarget.style.color = PRIMARY;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(0, 0, 0, 0.08)";
              e.currentTarget.style.color = INK_SOFT;
            }}
          >
            {language === "ar" ? "AR · EN" : "EN · AR"}
          </button>
        </div>

        {/* ── MAIN CONTENT — centered vertically ── */}
        <div
          className="mobile-content-wrapper"
          style={{
            flex: "0 1 auto",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            maxWidth: "440px",
            margin: "0 auto",
            width: "100%",
            position: "relative",
            zIndex: 3,
            padding: "10px 0",
            minHeight: "0",
          }}
        >
          {/* ═══ LOGIN MODE ═══ */}
          {mode === "login" && (
            <div key="login-view" className="hc-fade-up">
              {/* Kicker */}
              <div
                className="mobile-kicker"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "12px",
                }}
              >
                <span
                  className="mobile-kicker-number"
                  style={{
                    fontFamily: "'Instrument Serif', serif",
                    fontSize: "28px",
                    fontStyle: "italic",
                    color: PRIMARY,
                    lineHeight: 1,
                  }}
                >
                  01
                </span>
                <div style={{ width: "24px", height: "1px", background: PRIMARY }} />
                <span
                  className="mobile-kicker-text"
                  style={{
                    fontFamily: "'Instrument Serif', serif",
                    fontSize: "18px",
                    fontStyle: "italic",
                    color: PRIMARY,
                    fontWeight: 500,
                  }}
                >
                  {language === 'ar' ? "مرحباً بعودتك" : "Welcome Back"}
                </span>
              </div>

              {/* Title */}
              <h1
                className="mobile-title"
                style={{
                  fontFamily: "'Noto Kufi Arabic', sans-serif",
                  fontWeight: 900,
                  fontSize: "clamp(42px, 4.4vw, 58px)",
                  lineHeight: 1.3,
                  letterSpacing: "-0.01em",
                  color: INK,
                  margin: "0 0 8px 0",
                  paddingTop: "4px",
                }}
              >
                {language === 'ar' ? "تسجيل الدخول" : "Login"}
              </h1>

              <p
                className="mobile-subtitle"
                style={{
                  fontSize: "17px",
                  lineHeight: 1.8,
                  color: INK_SOFT,
                  margin: "0 0 14px 0",
                  maxWidth: "380px",
                }}
              >
                {t(
                  "مرحباً بعودتك. سجّل الدخول باستخدام اسم المستخدم أو البريد الإلكتروني.",
                  "Welcome back. Login using your username or email."
                )}
              </p>

              <form onSubmit={handleSubmit} className="mobile-form-gap" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {/* Username */}
                <div className="form-input-wrap" style={{ position: "relative" }}>
                  <label
                    htmlFor="usernameOrEmail"
                    style={{
                      display: "block",
                      fontFamily: "'IBM Plex Sans Arabic', 'JetBrains Mono', monospace",
                      fontSize: language === "ar" ? "12px" : "10px",
                      letterSpacing: language === "ar" ? "0" : "0.28em",
                      color: INK_SOFT,
                      textTransform: language === "ar" ? "none" : "uppercase",
                      marginBottom: "6px",
                      fontWeight: 600,
                    }}
                  >
                    {language === 'ar' ? "اسم المستخدم" : "USERNAME"}
                  </label>
                  <div style={{ position: "relative" }}>
                    <UserIcon
                      size={18}
                      style={{
                        position: "absolute",
                        ...(language === "ar" ? { right: "14px" } : { left: "14px" }),
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: INK_MUTED,
                        pointerEvents: "none",
                      }}
                    />
                    <input
                      id="usernameOrEmail"
                      type="text"
                      value={usernameOrEmail}
                      onChange={(e) => setUsernameOrEmail(e.target.value)}
                      required
                      autoComplete="username"
                      placeholder="ahmed.harthi"
                      className="form-input"
                      style={{
                        ...(language === "ar" ? { paddingRight: "40px" } : { paddingLeft: "40px" }),
                      }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="form-input-wrap" style={{ position: "relative" }}>
                  <label
                    htmlFor="password"
                    style={{
                      display: "block",
                      fontFamily: "'IBM Plex Sans Arabic', 'JetBrains Mono', monospace",
                      fontSize: language === "ar" ? "12px" : "10px",
                      letterSpacing: language === "ar" ? "0" : "0.28em",
                      color: INK_SOFT,
                      textTransform: language === "ar" ? "none" : "uppercase",
                      marginBottom: "6px",
                      fontWeight: 600,
                    }}
                  >
                    {language === 'ar' ? "كلمة المرور" : "PASSWORD"}
                  </label>
                  <div style={{ position: "relative" }}>
                    <Lock
                      size={18}
                      style={{
                        position: "absolute",
                        ...(language === "ar" ? { right: "14px" } : { left: "14px" }),
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: INK_MUTED,
                        pointerEvents: "none",
                      }}
                    />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      placeholder="••••••••"
                      className="form-input"
                      style={{
                        ...(language === "ar" ? { paddingRight: "40px", paddingLeft: "40px" } : { paddingLeft: "40px", paddingRight: "40px" }),
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      style={{
                        position: "absolute",
                        ...(language === "ar" ? { left: "12px" } : { right: "12px" }),
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        padding: "4px",
                        cursor: "pointer",
                        color: INK_MUTED,
                        display: "flex",
                        alignItems: "center",
                        transition: "color 180ms ease",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = PRIMARY)}
                      onMouseLeave={(e) => (e.currentTarget.style.color = INK_MUTED)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Remember / Forgot row */}
                <div
                  className="mobile-remember-row"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: "4px",
                  }}
                >
                  <label className="ck-wrap">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
                    />
                    <span className={`ck-box ${rememberMe ? "checked" : ""}`}>
                      <svg
                        className="ck-check"
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        fill="none"
                        stroke={PAPER}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="1.5,5 4,7.5 8.5,2.5" />
                      </svg>
                    </span>
                    <span style={{ fontSize: "14px", color: INK_SOFT }}>{language === 'ar' ? "تذكرني" : "Remember me"}</span>
                  </label>

                  <button type="button" onClick={() => setMode("forgot")} className="link-primary">
                    {language === 'ar' ? "نسيت كلمة المرور؟" : "Forgot password?"}
                  </button>
                </div>

                {/* Error / Success */}
                {error && (
                  <div
                    className="hc-fade-up"
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      padding: "12px 14px",
                      background: "rgba(196, 30, 30, 0.04)",
                      border: "1px solid rgba(196, 30, 30, 0.15)",
                      borderRadius: "4px",
                      color: "#8B1E1E",
                      fontSize: "13px",
                      lineHeight: 1.5,
                    }}
                  >
                    <AlertCircle size={15} style={{ marginTop: "1px", flexShrink: 0 }} />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div
                    className="hc-fade-up"
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      padding: "12px 14px",
                      background: "rgba(30, 120, 80, 0.04)",
                      border: "1px solid rgba(30, 120, 80, 0.15)",
                      borderRadius: "4px",
                      color: "#1B5E3F",
                      fontSize: "13px",
                      lineHeight: 1.5,
                    }}
                  >
                    <CheckCircle2 size={15} style={{ marginTop: "1px", flexShrink: 0 }} />
                    <span>{success}</span>
                  </div>
                )}

                {/* Submit */}
                <button type="submit" disabled={loading} className="cta-btn" style={{ marginTop: "2px" }}>
                  {loading ? (
                    <>
                      <div
                        style={{
                          width: "16px",
                          height: "16px",
                          border: `1.5px solid rgba(255, 255, 255, 0.3)`,
                          borderTopColor: "white",
                          borderRadius: "50%",
                          animation: "hc-spin 700ms linear infinite",
                        }}
                      />
                      <span>{language === 'ar' ? "جارٍ الدخول..." : "Logging in..."}</span>
                    </>
                  ) : (
                    <>
                      <span>{language === 'ar' ? "تسجيل الدخول" : "Login"}</span>
                      <ArrowLeft size={16} />
                    </>
                  )}
                </button>

                {/* No account link */}
                <div
                  className="mobile-no-account"
                  style={{
                    textAlign: "center",
                    paddingTop: "4px",
                    fontSize: "14px",
                    color: INK_SOFT,
                  }}
                >
                  <span>{language === 'ar' ? "ليس لديك حساب؟ " : "Don't have an account? "}</span>
                  <button
                    type="button"
                    onClick={() => setMode("no-account")}
                    className="link-primary"
                    style={{ fontWeight: 600 }}
                  >
                    {language === 'ar' ? "اعرف المزيد" : "Learn more"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ═══ FORGOT PASSWORD MODE ═══ */}
          {mode === "forgot" && (
            <div key="forgot-view" className="hc-fade-up">
              <button
                onClick={() => setMode("login")}
                style={{
                  background: "none",
                  border: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "0",
                  color: INK_SOFT,
                  fontSize: "13px",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  marginBottom: "32px",
                  transition: "color 180ms ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = INK)}
                onMouseLeave={(e) => (e.currentTarget.style.color = INK_SOFT)}
              >
                <ArrowLeft size={14} style={{ transform: "scaleX(-1)" }} />
                {language === 'ar' ? "العودة لتسجيل الدخول" : "Back to login"}
              </button>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "28px",
                }}
              >
                <div style={{ width: "24px", height: "1px", background: ACCENT }} />
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "10.5px",
                    letterSpacing: "0.3em",
                    color: ACCENT,
                    textTransform: "uppercase",
                    fontWeight: 600,
                  }}
                >
                  {language === 'ar' ? "استعادة الحساب" : "RECOVER ACCESS"}
                </span>
              </div>

              <h1
                style={{
                  fontFamily: "'Noto Kufi Arabic', sans-serif",
                  fontWeight: 900,
                  fontSize: "clamp(36px, 3.8vw, 50px)",
                  lineHeight: 1.3,
                  letterSpacing: "-0.01em",
                  color: INK,
                  margin: "0 0 20px 0",
                  paddingTop: "4px",
                }}
              >
                {language === 'ar' ? "استعادة الحساب" : "Recover Account"}
              </h1>

              <p
                style={{
                  fontSize: "16px",
                  lineHeight: 1.8,
                  color: INK_SOFT,
                  margin: "0 0 40px 0",
                }}
              >
                {t(
                  "أدخل اسم المستخدم أو بريدك الإلكتروني، وسنرسل لك رابط إعادة تعيين كلمة المرور.",
                  "Enter your username or email, and we'll send you a password reset link."
                )}
              </p>

              <form onSubmit={handleForgot} style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
                <div className="form-input-wrap" style={{ position: "relative" }}>
                  <label
                    style={{
                      display: "block",
                      fontFamily: "'IBM Plex Sans Arabic', 'JetBrains Mono', monospace",
                      fontSize: language === "ar" ? "12px" : "10px",
                      letterSpacing: language === "ar" ? "0" : "0.28em",
                      color: INK_SOFT,
                      textTransform: language === "ar" ? "none" : "uppercase",
                      marginBottom: "8px",
                      fontWeight: 600,
                    }}
                  >
                    {language === 'ar' ? "اسم المستخدم أو البريد الإلكتروني" : "USERNAME OR EMAIL"}
                  </label>
                  <div style={{ position: "relative" }}>
                    <Mail
                      size={18}
                      style={{
                        position: "absolute",
                        ...(language === "ar" ? { right: "14px" } : { left: "14px" }),
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: INK_MUTED,
                      }}
                    />
                    <input
                      type="text"
                      value={usernameOrEmail}
                      onChange={(e) => setUsernameOrEmail(e.target.value)}
                      required
                      placeholder="ahmed.harthi"
                      className="form-input"
                      style={{
                        ...(language === "ar" ? { paddingRight: "40px" } : { paddingLeft: "40px" }),
                      }}
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="cta-btn" style={{ marginTop: "8px" }}>
                  {loading ? (
                    <div
                      style={{
                        width: "16px",
                        height: "16px",
                        border: "1.5px solid rgba(255,255,255,0.3)",
                        borderTopColor: "white",
                        borderRadius: "50%",
                        animation: "hc-spin 700ms linear infinite",
                      }}
                    />
                  ) : (
                    <>
                      <span>{language === 'ar' ? "إرسال رابط الاستعادة" : "Send recovery link"}</span>
                      <ArrowLeft size={16} />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ═══ CHECK EMAIL MODE ═══ */}
          {mode === "check-email" && (
            <div key="check-view" className="hc-fade-up" style={{ textAlign: "center" }}>
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${SUCCESS} 0%, #45A002 100%)`,
                  margin: "0 auto 36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 24px rgba(88, 204, 2, 0.25)",
                }}
              >
                <Mail size={32} color="white" strokeWidth={2} />
              </div>

              <h1
                style={{
                  fontFamily: "'Noto Kufi Arabic', sans-serif",
                  fontWeight: 900,
                  fontSize: "40px",
                  lineHeight: 1.3,
                  letterSpacing: "-0.01em",
                  color: INK,
                  margin: "0 0 20px 0",
                  paddingTop: "4px",
                }}
              >
                {language === 'ar' ? "راجع بريدك" : "Check your email"}
              </h1>
              <p
                style={{
                  fontSize: "16px",
                  lineHeight: 1.8,
                  color: INK_SOFT,
                  margin: "0 0 8px 0",
                }}
              >
                {language === 'ar' ? "أرسلنا رابط استعادة الحساب إلى" : "We sent a recovery link to"}
              </p>
              <p
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "14px",
                  color: INK,
                  margin: "0 0 40px 0",
                  wordBreak: "break-all",
                }}
              >
                {usernameOrEmail || "your-email@school.om"}
              </p>

              <p
                style={{
                  fontSize: "13px",
                  color: INK_MUTED,
                  lineHeight: 1.6,
                  marginBottom: "28px",
                }}
              >
                {t(
                  "لم يصل البريد؟ راجع مجلد الرسائل غير المرغوب فيها.",
                  "Didn't receive it? Check your spam folder."
                )}
              </p>

              <button onClick={() => setMode("login")} className="link-primary">
                {language === 'ar' ? "← العودة لتسجيل الدخول" : "← Back to login"}
              </button>
            </div>
          )}

          {/* ═══ NO ACCOUNT MODE ═══ */}
          {mode === "no-account" && (
            <div key="no-account-view" className="hc-fade-up">
              <button
                onClick={() => setMode("login")}
                style={{
                  background: "none",
                  border: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "0",
                  color: INK_SOFT,
                  fontSize: "13px",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  marginBottom: "32px",
                }}
              >
                <ArrowLeft size={14} style={{ transform: "scaleX(-1)" }} />
                {language === 'ar' ? "العودة" : "Back"}
              </button>

              {/* Elegant SVG illustration with brand colors */}
              <svg
                viewBox="0 0 120 120"
                style={{ width: "96px", height: "96px", marginBottom: "32px" }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="crest" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={PRIMARY} />
                    <stop offset="100%" stopColor="#8B33EA" />
                  </linearGradient>
                </defs>
                <circle cx="60" cy="60" r="58" fill="none" stroke={HAIRLINE} strokeWidth="1" />
                <circle cx="60" cy="60" r="48" fill="none" stroke={HAIRLINE_HOVER} strokeWidth="0.5" />
                <g transform="translate(60, 60)">
                  <circle r="24" fill="url(#crest)" />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontFamily="'Noto Kufi Arabic', serif"
                    fontSize="32"
                    fontWeight="900"
                    fill="white"
                    style={{ letterSpacing: "-0.02em" }}
                  >
                    ض
                  </text>
                </g>
              </svg>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "20px",
                }}
              >
                <div style={{ width: "24px", height: "1px", background: WARNING }} />
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "10.5px",
                    letterSpacing: "0.3em",
                    color: WARNING,
                    textTransform: "uppercase",
                    fontWeight: 600,
                  }}
                >
                  {language === 'ar' ? "للمدارس فقط" : "INSTITUTIONAL ONLY"}
                </span>
              </div>

              <h1
                style={{
                  fontFamily: "'Noto Kufi Arabic', sans-serif",
                  fontWeight: 900,
                  fontSize: "clamp(32px, 3.6vw, 46px)",
                  lineHeight: 1.3,
                  letterSpacing: "-0.01em",
                  color: INK,
                  margin: "0 0 24px 0",
                  paddingTop: "4px",
                }}
              >
                {language === 'ar' ? "ضبط للمدارس المشتركة" : "Dabt for Partner Schools"}
              </h1>

              <p
                style={{
                  fontSize: "16px",
                  lineHeight: 1.8,
                  color: INK_SOFT,
                  margin: "0 0 24px 0",
                }}
              >
                {t(
                  "الحسابات تُنشأ فقط لموظفي المدارس المشتركة في النظام. إن كنت موظفاً في إحداها، تواصل مع إدارة مدرستك لإصدار حسابك.",
                  "Accounts are created only for staff at partner schools. If you're an employee at one, contact your school administration to issue your account."
                )}
              </p>

              <div
                style={{
                  borderTop: `1px solid rgba(0, 0, 0, 0.1)`,
                  borderBottom: `1px solid rgba(0, 0, 0, 0.1)`,
                  padding: "20px 0",
                  margin: "8px 0 32px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "13px", color: INK_MUTED }}>{language === 'ar' ? "الدعم" : "Support"}</span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "13px",
                      color: INK,
                      direction: "ltr",
                    }}
                  >
                    support@dabt.om
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "13px", color: INK_MUTED }}>{language === 'ar' ? "للاشتراك" : "Subscribe"}</span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "13px",
                      color: INK,
                      direction: "ltr",
                    }}
                  >
                    +968 2412 0000
                  </span>
                </div>
              </div>

              <button onClick={() => setMode("login")} className="cta-btn">
                <span>{language === 'ar' ? "فهمت" : "Got it"}</span>
              </button>
            </div>
          )}
        </div>

        {/* ── BOTTOM BAR: dev accounts (tiny) + footer links ── */}
        <div style={{ position: "relative", zIndex: 3, marginTop: "auto" }}>
          {/* Dev accounts disclosure — tiny, no more amber panel */}
          {mode === "login" && (
            <div style={{ marginBottom: "20px", padding: "0 20px" }}>
              <button
                onClick={() => setShowTestAccounts(!showTestAccounts)}
                className="mobile-dev-toggle"
                style={{
                  background: "none",
                  border: "none",
                  padding: "0",
                  cursor: "pointer",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "10px",
                  letterSpacing: "0.26em",
                  color: INK_MUTED,
                  textTransform: "uppercase",
                  transition: "color 180ms ease",
                  fontWeight: 500,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = INK_SOFT)}
                onMouseLeave={(e) => (e.currentTarget.style.color = INK_MUTED)}
              >
                {showTestAccounts
                  ? t("─ إخفاء حسابات التطوير", "─ HIDE DEV ACCOUNTS")
                  : t("+ حسابات التطوير", "+ DEV ACCOUNTS")}
              </button>

              {showTestAccounts && (
                <div
                  className="hc-fade-up dev-accounts-wrapper"
                  style={{
                    marginTop: "16px",
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: "8px",
                    maxWidth: "440px",
                  }}
                >
                  {TEST_ACCOUNTS.map((account) => (
                    <button
                      key={account.username}
                      type="button"
                      onClick={() => quickLogin(account.username, account.password)}
                      className="dev-pill"
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: "12px", fontWeight: 500, color: INK, marginBottom: "2px" }}>
                            {account.name}
                          </div>
                          <div
                            style={{
                              fontFamily: "'JetBrains Mono', monospace",
                              fontSize: "10px",
                              color: INK_MUTED,
                              direction: "ltr",
                              textAlign: "right",
                            }}
                          >
                            @{account.username}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: "10px",
                            color: PRIMARY,
                            fontFamily: "'JetBrains Mono', monospace",
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            flexShrink: 0,
                            fontWeight: 600,
                          }}
                        >
                          {account.role === "مدير" ? "ADMIN" : "TEACHER"}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div
            className="mobile-footer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "20px",
              borderTop: `1px solid rgba(0, 0, 0, 0.1)`,
              fontSize: "12px",
              color: INK_MUTED,
              flexWrap: "wrap",
              gap: "12px",
              padding: "20px",
            }}
          >
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "10px",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
              }}
            >
              <span>© 2026 · {language === 'ar' ? "ضبط" : "DABT"} · </span>
              <span
                className="muscat-hover"
                style={{
                  transition: "all 600ms cubic-bezier(0.4, 0, 0.2, 1)",
                  display: "inline-block",
                }}
              >
                MUSCAT, OM
              </span>
            </div>
            <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
              <a href="/privacy" className="link-subtle" style={{ color: INK_SOFT, fontSize: "13px" }}>
                {language === 'ar' ? "الخصوصية" : "Privacy"}
              </a>
              <span style={{ color: HAIRLINE_HOVER }}>·</span>
              <a href="/terms" className="link-subtle" style={{ color: INK_SOFT, fontSize: "13px" }}>
                {language === 'ar' ? "الشروط" : "Terms"}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          HERO PANEL — Right side in RTL (left visually) - "Screen on Wall"
          ═══════════════════════════════════════════════════════════════════ */}
      <div
        className="hero-panel"
        style={{
          flex: "1 1 48%",
          height: "100%",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            maxHeight: "calc(100vh - 80px)",
            borderRadius: "24px",
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)",
            position: "relative",
          }}
        >
          <HeroCarousel />
        </div>
      </div>
    </div>
  );
}
