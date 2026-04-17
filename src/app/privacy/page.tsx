'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Lock, Eye, Database, UserCheck,  Home, Info, ChevronDown, Sparkles, Heart, CheckCircle, Mail, Phone, MapPin, Clock } from 'lucide-react';
import Link from 'next/link';

export default function PrivacyPage() {
  const [hoveredProvider, setHoveredProvider] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<number | null>(0);

  const sections = [
    {
      icon: Shield,
      color: 'from-blue-500 to-cyan-500',
      title: 'المعلومات التي نجمعها',
      summary: 'نجمع فقط ما نحتاجه لتقديم أفضل تجربة لك',
      content: [
        'نقوم بجمع المعلومات التي تقدمها لنا مباشرة عند إنشاء حساب أو استخدام خدماتنا.',
        'المعلومات الشخصية: الاسم، البريد الإلكتروني، رقم الهاتف، والمعلومات الأكاديمية.',
        'معلومات الاستخدام: كيفية تفاعلك مع النظام، الصفحات التي تزورها، والميزات التي تستخدمها.',
        'المعلومات التقنية: عنوان IP، نوع المتصفح، نظام التشغيل، ومعلومات الجهاز.',
      ]
    },
    {
      icon: Sparkles,
      color: 'from-purple-500 to-pink-500',
      title: 'كيف نستخدم معلوماتك',
      summary: 'نستخدم بياناتك لجعل تجربتك أفضل وأكثر أمانًا',
      content: [
        'توفير وتحسين خدماتنا التعليمية والإدارية.',
        'التواصل معك بشأن حسابك والتحديثات المهمة.',
        'تخصيص تجربتك وتقديم محتوى ذي صلة.',
        'ضمان أمان وسلامة منصتنا ومستخدمينا.',
        'الامتثال للمتطلبات القانونية والتنظيمية.',
      ]
    },
    {
      icon: Eye,
      color: 'from-indigo-500 to-purple-500',
      title: 'مشاركة المعلومات',
      summary: 'نحن لا نبيع بياناتك - أبدًا',
      content: [
        'لا نبيع معلوماتك الشخصية لأطراف ثالثة.',
        {
          text: 'قد نشارك المعلومات مع مقدمي الخدمات الموثوقين الذين يساعدوننا في تشغيل النظام.',
          hasTooltip: true,
          providers: [
            {
              name: 'Supabase',
              description: 'نستخدم Supabase لتخزين البيانات بشكل آمن',
              location: 'يتم تخزين بياناتك في أقرب مركز بيانات ممكن في الهند لضمان سرعة الوصول والامتثال للمعايير الدولية'
            },
          ]
        },
        'نشارك المعلومات عند الضرورة للامتثال للقانون أو حماية حقوقنا.',
        'يمكن مشاركة البيانات المجمعة وغير المحددة للهوية لأغراض التحليل والبحث.',
      ]
    },
    {
      icon: Lock,
      color: 'from-green-500 to-emerald-500',
      title: 'أمان البيانات',
      summary: 'نحمي بياناتك كما نحمي بياناتنا الخاصة',
      content: [
        'نستخدم تدابير أمنية متقدمة لحماية معلوماتك من الوصول غير المصرح به.',
        'التشفير من طرف إلى طرف لجميع البيانات الحساسة.',
        'مراقبة مستمرة للأنظمة للكشف عن أي نشاط مشبوه.',
        'تدريب منتظم للموظفين على أفضل ممارسات الأمان والخصوصية.',
        'نسخ احتياطية منتظمة لضمان استمرارية الخدمة.',
      ]
    },
    {
      icon: UserCheck,
      color: 'from-orange-500 to-red-500',
      title: 'حقوقك',
      summary: 'بياناتك ملكك - لديك السيطرة الكاملة',
      content: [
        'الوصول إلى معلوماتك الشخصية ومراجعتها في أي وقت.',
        'طلب تصحيح أو تحديث المعلومات غير الدقيقة.',
        'حذف حسابك ومعلوماتك الشخصية (مع مراعاة الالتزامات القانونية).',
        'الاعتراض على معالجة معلوماتك في ظروف معينة.',
        'تقييد معالجة بياناتك الشخصية.',
        'نقل بياناتك إلى خدمة أخرى (قابلية النقل).',
      ]
    },
    {
      icon: Database,
      color: 'from-teal-500 to-cyan-500',
      title: 'الاحتفاظ بالبيانات',
      summary: 'نحتفظ ببياناتك فقط طالما كنت بحاجة إليها',
      content: [
        'نحتفظ بمعلوماتك الشخصية طالما كان حسابك نشطًا.',
        'بعد حذف الحساب، نحتفظ ببعض المعلومات للامتثال للمتطلبات القانونية.',
        'يتم حذف البيانات غير الضرورية بشكل دوري وآمن.',
        'يمكنك طلب حذف بياناتك في أي وقت من خلال إعدادات الحساب.',
      ]
    },
  ];

  return (
    <div className="min-h-screen bg-white" dir="rtl">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/95 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-50"
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-5 flex items-center justify-between">
          <Link
            href="/login"
            className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition-all duration-200 font-medium group"
          >
            <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-purple-100 flex items-center justify-center transition-colors">
              <Home className="w-4 h-4" />
            </div>
            <span>الرئيسية</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">نظام دابت</h1>
              <p className="text-xs text-gray-500">سياسة الخصوصية</p>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative py-20 lg:py-28 bg-gradient-to-b from-purple-50 to-white"
      >
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl shadow-lg mb-8"
          >
            <Shield className="w-10 h-10 text-white" />
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight"
          >
            سياسة الخصوصية
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed"
          >
            نحن ملتزمون بحماية خصوصيتك وأمان بياناتك الشخصية
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-500"
          >
            <Clock className="w-4 h-4" />
            <span>آخر تحديث: 15 أبريل 2026</span>
          </motion.div>
        </div>
      </motion.section>

      {/* Main Content */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          {/* Introduction */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-16 p-8 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-3xl border border-purple-100"
          >
            <p className="text-lg text-gray-700 leading-relaxed mb-4">
              مرحبًا بك في نظام دابت. نحن نقدر ثقتك بنا ونلتزم بحماية خصوصيتك وأمان معلوماتك الشخصية. توضح سياسة الخصوصية هذه كيفية جمع واستخدام ومشاركة وحماية المعلومات.
            </p>
            <p className="text-lg text-gray-700 leading-relaxed">
              باستخدامك لخدماتنا، فإنك توافق على الممارسات الموضحة في هذه السياسة.
            </p>
          </motion.div>

          {/* Accordion Sections */}
          <div className="space-y-3">
            {sections.map((section, index) => {
              const isExpanded = expandedSection === index;
              const Icon = section.icon;
              
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.05 }}
                  className={`bg-white rounded-2xl border-2 transition-all duration-300 overflow-hidden ${
                    isExpanded ? 'border-purple-200 shadow-lg' : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <button
                    onClick={() => setExpandedSection(isExpanded ? null : index)}
                    className="w-full p-6 flex items-center gap-4 text-right transition-colors"
                  >
                    <div className={`flex-shrink-0 w-12 h-12 bg-gradient-to-br ${section.color} rounded-xl flex items-center justify-center shadow-sm`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    
                    <div className="flex-1 text-right">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{section.title}</h3>
                      <p className="text-sm text-gray-600">{section.summary}</p>
                    </div>
                    
                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex-shrink-0"
                    >
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    </motion.div>
                  </button>
                  
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 pt-2 border-t border-gray-100">
                          <ul className="space-y-3 mt-4">
                            {section.content.map((item, idx) => {
                              if (typeof item === 'object' && 'hasTooltip' in item) {
                                return (
                                  <li key={idx} className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <span className="text-gray-700 leading-relaxed">{item.text}</span>
                                      {item.providers && (
                                        <div className="mt-3 relative">
                                          {item.providers.map((provider: any, providerIdx: number) => (
                                            <div
                                              key={providerIdx}
                                              className="inline-block"
                                            >
                                              <button 
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl transition-all duration-200 border border-purple-200 font-medium text-sm"
                                                onMouseEnter={() => setHoveredProvider(provider.name)}
                                                onMouseLeave={() => setHoveredProvider(null)}
                                              >
                                                <Database className="w-4 h-4" />
                                                <span>{provider.name}</span>
                                                <Info className="w-4 h-4" />
                                              </button>
                                              
                                              <AnimatePresence>
                                                {hoveredProvider === provider.name && (
                                                  <motion.div
                                                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                                    transition={{ duration: 0.15 }}
                                                    className="fixed z-[100] right-auto left-1/2 -translate-x-1/2 mt-2 w-[90vw] max-w-md bg-white rounded-2xl shadow-2xl border-2 border-purple-200 p-5"
                                                    style={{ 
                                                      top: 'auto',
                                                      bottom: 'auto'
                                                    }}
                                                  >
                                                    <div className="flex items-start gap-3 mb-3">
                                                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                                                        <Database className="w-5 h-5 text-white" />
                                                      </div>
                                                      <div className="flex-1">
                                                        <h4 className="font-bold text-gray-900 mb-1 text-base">{provider.name}</h4>
                                                        <p className="text-sm text-gray-600">{provider.description}</p>
                                                      </div>
                                                    </div>
                                                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border-2 border-blue-200">
                                                      <div className="flex items-start gap-2">
                                                        <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                                        <p className="text-sm text-gray-700 leading-relaxed">
                                                          {provider.location}
                                                        </p>
                                                      </div>
                                                    </div>
                                                    {/* Arrow pointer */}
                                                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b-2 border-r-2 border-purple-200 transform rotate-45" />
                                                  </motion.div>
                                                )}
                                              </AnimatePresence>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </li>
                                );
                              }
                              
                              return (
                                <li key={idx} className="flex items-start gap-3 text-gray-700 leading-relaxed">
                                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                  <span>{item as string}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* Contact Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5 }}
            className="mt-16 p-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl border border-gray-200"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">تواصل معنا</h2>
            </div>
            <p className="text-gray-700 mb-6 leading-relaxed">
              إذا كان لديك أي أسئلة حول سياسة الخصوصية، نحن هنا للمساعدة
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <a href="mailto:privacy@dabt.om" className="flex items-center gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-all border border-gray-200 group">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Mail className="w-5 h-5 text-purple-600" />
                </div>
                <div className="text-right flex-1">
                  <p className="text-xs text-gray-500 font-medium">البريد الإلكتروني</p>
                  <p className="text-sm text-gray-900 font-semibold">privacy@dabt.om</p>
                </div>
              </a>
              
              <a href="tel:+96824123456" className="flex items-center gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-all border border-gray-200 group">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Phone className="w-5 h-5 text-purple-600" />
                </div>
                <div className="text-right flex-1">
                  <p className="text-xs text-gray-500 font-medium">الهاتف</p>
                  <p className="text-sm text-gray-900 font-semibold" dir="ltr">+968 24 123 456</p>
                </div>
              </a>
              
              <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-purple-600" />
                </div>
                <div className="text-right flex-1">
                  <p className="text-xs text-gray-500 font-medium">العنوان</p>
                  <p className="text-sm text-gray-900 font-semibold">مسقط، عمان</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <p className="text-gray-600 text-sm">© 2026 نظام دابت - جميع الحقوق محفوظة</p>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="text-sm text-purple-600 hover:text-purple-700 font-semibold transition-colors">
                الخصوصية
              </Link>
              <Link href="/terms" className="text-sm text-purple-600 hover:text-purple-700 font-semibold transition-colors">
                الشروط
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
