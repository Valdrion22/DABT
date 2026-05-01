'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Building2, GraduationCap, ShieldCheck, MapPin, Smartphone } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

type Tab = 'schools' | 'teachers' | 'admins';

export function AudienceSection() {
  const { language } = useLanguage();
  const [tab, setTab] = useState<Tab>('teachers');

  const tabs: { id: Tab; label: string }[] = [
    { id: 'schools', label: language === 'ar' ? 'المدارس' : 'Schools' },
    { id: 'teachers', label: language === 'ar' ? 'المعلمون' : 'Teachers' },
    { id: 'admins', label: language === 'ar' ? 'الإدارة' : 'Administrators' },
  ];

  const cards = {
    schools: [
      {
        icon: Building2,
        title: language === 'ar' ? 'إعداد المدرسة' : 'School Setup',
        body: language === 'ar'
          ? 'أنشئ الفصول والمعلمين وقوائم الطلاب في دقائق. مزامنة فورية مع أجهزة المسح.'
          : 'Create classes, teachers, student rosters in minutes. Instant sync with scanner devices.',
      },
      {
        icon: ShieldCheck,
        title: language === 'ar' ? 'تقارير قوية' : 'Powerful Reports',
        body: language === 'ar'
          ? 'تقارير حضور وسلوك دقيقة بصيغة PDF أو Excel جاهزة لأولياء الأمور والوزارة.'
          : 'Precise attendance and behavior reports as PDF or Excel, ready for parents and ministry.',
      },
      {
        icon: MapPin,
        title: language === 'ar' ? 'متعدد الفروع' : 'Multi-Branch',
        body: language === 'ar'
          ? 'إدارة عدة فروع من لوحة واحدة مع صلاحيات منفصلة لكل فرع.'
          : 'Manage multiple branches from one dashboard with isolated permissions per branch.',
      },
    ],
    teachers: [
      {
        icon: Smartphone,
        title: language === 'ar' ? 'مسح بضغطة' : 'One-Tap Scan',
        body: language === 'ar'
          ? 'افتح الجلسة، امسح QR الطالب، وانتهيت. لا قوائم يدوية ولا أوراق.'
          : 'Open the session, scan the student QR, done. No paper lists, no manual entry.',
      },
      {
        icon: GraduationCap,
        title: language === 'ar' ? 'سياق الفصل' : 'Class Context',
        body: language === 'ar'
          ? 'كل طالب يحمل سياقه — حالة طبية، ملاحظات سلوك، وأذونات الخروج.'
          : 'Every student carries their context — medical flags, behavior notes, exit permissions.',
      },
      {
        icon: ShieldCheck,
        title: language === 'ar' ? 'يعمل بدون نت' : 'Works Offline',
        body: language === 'ar'
          ? 'استمر في تسجيل الحضور حتى مع ضعف الإنترنت. مزامنة تلقائية حين يعود الاتصال.'
          : 'Keep marking attendance even on weak internet. Auto-syncs when connection returns.',
      },
    ],
    admins: [
      {
        icon: Building2,
        title: language === 'ar' ? 'رؤية في الزمن الحقيقي' : 'Real-Time Visibility',
        body: language === 'ar'
          ? 'لوحة مباشرة لكل فصل وكل طالب وكل تنبيه. اعرف من في المدرسة الآن.'
          : 'Live board for every class, student, alert. Know who is on campus right now.',
      },
      {
        icon: ShieldCheck,
        title: language === 'ar' ? 'تصعيد ذكي' : 'Smart Escalation',
        body: language === 'ar'
          ? 'تأخر طالب؟ خروج غير مصرح؟ النظام يصعّد للشخص المناسب تلقائيًا.'
          : 'Student late? Unauthorized exit? The system escalates to the right person automatically.',
      },
      {
        icon: GraduationCap,
        title: language === 'ar' ? 'مسارات تدقيق' : 'Audit Trails',
        body: language === 'ar'
          ? 'كل إجراء موقّع ومحفوظ. مسارات تدقيق كاملة جاهزة للمراجعة.'
          : 'Every action signed and stored. Full audit trail ready for review.',
      },
    ],
  };

  const active = cards[tab];

  return (
    <section id="audience" className="py-20 lg:py-28 px-4 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 lg:mb-14">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5"
            style={{ background: '#F5F0FF', border: '1px solid rgba(168,85,247,0.2)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
            <span className="text-xs font-semibold text-purple-900">
              {language === 'ar' ? 'سهل الاستخدام' : 'Easy to Use'}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
            {language === 'ar' ? (
              <>
                احصل على أقوى وأسهل
                <br />
                <span style={{ color: '#7C3AED' }}>نظام حضور</span> مدرسي
              </>
            ) : (
              <>
                Get The Most Powerful and
                <br />
                <span style={{ color: '#7C3AED' }}>Easy to Use</span> Attendance Software
              </>
            )}
          </h2>
        </div>

        <div className="flex justify-center mb-10">
          <div
            className="inline-flex items-center gap-1 p-1.5 rounded-full shadow-sm"
            style={{ background: 'white', border: '1px solid rgba(168,85,247,0.2)' }}
          >
            {tabs.map((tt) => (
              <button
                key={tt.id}
                onClick={() => setTab(tt.id)}
                className="px-5 lg:px-6 py-2.5 rounded-full text-sm font-semibold transition-all"
                style={
                  tab === tt.id
                    ? {
                        background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)',
                        color: 'white',
                        boxShadow: '0 6px 20px rgba(124,58,237,0.35)',
                      }
                    : { color: '#6B7280' }
                }
              >
                {tt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {active.map((card, i) => (
            <motion.div
              key={`${tab}-${i}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`relative rounded-3xl p-6 lg:p-7 transition-all ${
                i === 1 ? 'md:-translate-y-3' : ''
              }`}
              style={
                i === 1
                  ? {
                      background:
                        'linear-gradient(180deg, #C4B5FD 0%, #A78BFA 60%, #8B5CF6 100%)',
                      boxShadow: '0 20px 50px rgba(124,58,237,0.25)',
                    }
                  : {
                      background: 'white',
                      border: '1px solid rgba(168,85,247,0.15)',
                      boxShadow: '0 4px 24px rgba(168,85,247,0.06)',
                    }
              }
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                style={
                  i === 1
                    ? { background: 'rgba(255,255,255,0.25)' }
                    : { background: 'linear-gradient(135deg, #F5F0FF 0%, #EDE9FE 100%)' }
                }
              >
                <card.icon
                  className="w-5 h-5"
                  style={{ color: i === 1 ? 'white' : '#7C3AED' }}
                  strokeWidth={2.5}
                />
              </div>
              <h3
                className="text-lg lg:text-xl font-bold mb-2"
                style={{ color: i === 1 ? 'white' : '#111827' }}
              >
                {card.title}
              </h3>
              <p
                className="text-sm leading-relaxed mb-6"
                style={{ color: i === 1 ? 'rgba(255,255,255,0.85)' : '#6B7280' }}
              >
                {card.body}
              </p>
              <div
                className="flex items-center justify-between pt-4 border-t"
                style={{ borderColor: i === 1 ? 'rgba(255,255,255,0.2)' : '#F3F4F6' }}
              >
                <div className="flex items-center gap-2 text-xs" style={{ color: i === 1 ? 'white' : '#6B7280' }}>
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                    style={{
                      background: i === 1 ? 'rgba(255,255,255,0.25)' : '#F5F0FF',
                      color: i === 1 ? 'white' : '#7C3AED',
                    }}
                  >
                    β
                  </span>
                  <span className="font-medium">
                    {language === 'ar' ? 'نسخة تجريبية' : 'Beta Version'}
                  </span>
                </div>
                <button
                  className="text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={
                    i === 1
                      ? { background: 'white', color: '#7C3AED' }
                      : { background: '#F5F0FF', color: '#7C3AED' }
                  }
                >
                  {language === 'ar' ? 'اعرف المزيد' : 'Learn More'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
