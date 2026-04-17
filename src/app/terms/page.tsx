'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, CheckCircle, AlertTriangle, Scale, Users, Shield, Home, ChevronDown, Heart, Mail, Phone, MapPin, Clock, Zap, XCircle, Key } from 'lucide-react';
import Link from 'next/link';

export default function TermsPage() {
  const [expandedSection, setExpandedSection] = useState<number | null>(0);

  const sections = [
    {
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
      title: 'قبول الشروط',
      summary: 'باستخدامك للنظام، أنت توافق على هذه الشروط',
      content: [
        'باستخدامك لنظام دابت، فإنك توافق على الالتزام بهذه الشروط والأحكام.',
        'إذا كنت لا توافق على أي جزء من هذه الشروط، يجب عليك عدم استخدام خدماتنا.',
        'نحتفظ بالحق في تعديل هذه الشروط في أي وقت، وسيتم إخطارك بأي تغييرات جوهرية.',
        'استمرارك في استخدام الخدمة بعد التعديلات يعني موافقتك على الشروط المحدثة.',
      ],
    },
    {
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      title: 'استخدام الخدمة',
      summary: 'كيف يمكنك استخدام نظام دابت بشكل صحيح',
      content: [
        'يجب أن تكون عضوًا مصرحًا له في مؤسسة تعليمية لاستخدام النظام.',
        'أنت مسؤول عن الحفاظ على سرية معلومات حسابك وكلمة المرور.',
        'يجب استخدام الخدمة للأغراض التعليمية والإدارية المشروعة فقط.',
        'يُحظر استخدام النظام لأي أنشطة غير قانونية أو ضارة.',
        'يجب عليك الإبلاغ فورًا عن أي استخدام غير مصرح به لحسابك.',
      ],
    },
    {
      icon: Key,
      color: 'from-purple-500 to-pink-500',
      title: 'حقوق الملكية الفكرية',
      summary: 'المحتوى محمي بحقوق الطبع والنشر',
      content: [
        'جميع المحتويات والمواد المتاحة على النظام محمية بحقوق الطبع والنشر.',
        'لا يجوز نسخ أو توزيع أو تعديل أي محتوى دون إذن كتابي مسبق.',
        'شعار "دابت" والعلامات التجارية الأخرى مملوكة لنا ومحمية قانونيًا.',
        'يحتفظ المستخدمون بملكية المحتوى الذي ينشئونه، لكنهم يمنحوننا ترخيصًا لاستخدامه.',
      ],
    },
    {
      icon: XCircle,
      color: 'from-red-500 to-orange-500',
      title: 'السلوك المحظور',
      summary: 'ما لا يجب عليك فعله عند استخدام النظام',
      content: [
        'محاولة الوصول غير المصرح به إلى أنظمتنا أو بيانات المستخدمين الآخرين.',
        'نشر محتوى مسيء أو تمييزي أو غير لائق.',
        'التدخل في عمل النظام أو محاولة تعطيله.',
        'استخدام برامج آلية أو روبوتات للوصول إلى الخدمة دون إذن.',
        'انتحال شخصية مستخدم آخر أو تقديم معلومات كاذبة.',
        'جمع معلومات المستخدمين الآخرين دون موافقتهم.',
      ],
    },
    {
      icon: Scale,
      color: 'from-indigo-500 to-purple-500',
      title: 'المسؤولية وإخلاء المسؤولية',
      summary: 'فهم حدود المسؤولية',
      content: [
        'نسعى لتوفير خدمة موثوقة، لكننا لا نضمن أن الخدمة ستكون خالية من الأخطاء أو متاحة دائمًا.',
        'لا نتحمل المسؤولية عن أي خسائر أو أضرار ناتجة عن استخدام أو عدم القدرة على استخدام الخدمة.',
        'أنت مسؤول عن دقة المعلومات التي تدخلها في النظام.',
        'نحتفظ بالحق في تعليق أو إنهاء حسابك في حالة انتهاك هذه الشروط.',
        'لا نتحمل المسؤولية عن محتوى أو سلوك المستخدمين الآخرين.',
      ],
    },
    {
      icon: Shield,
      color: 'from-teal-500 to-cyan-500',
      title: 'الخصوصية وحماية البيانات',
      summary: 'كيف نحمي بياناتك الشخصية',
      content: [
        'نلتزم بحماية خصوصيتك وفقًا لسياسة الخصوصية الخاصة بنا.',
        'نستخدم معلوماتك فقط للأغراض المحددة في سياسة الخصوصية.',
        'نتخذ تدابير أمنية معقولة لحماية بياناتك من الوصول غير المصرح به.',
        'لديك الحق في الوصول إلى بياناتك وتصحيحها أو حذفها وفقًا للقوانين المعمول بها.',
      ],
    },
    {
      icon: Zap,
      color: 'from-yellow-500 to-orange-500',
      title: 'إنهاء الخدمة',
      summary: 'كيف يمكنك إنهاء حسابك',
      content: [
        'يمكنك إنهاء حسابك في أي وقت من خلال إعدادات الحساب.',
        'نحتفظ بالحق في تعليق أو إنهاء حسابك دون إشعار مسبق في حالة انتهاك الشروط.',
        'عند إنهاء الحساب، قد نحتفظ ببعض المعلومات للامتثال للمتطلبات القانونية.',
        'لن تكون مؤهلاً لاسترداد أي رسوم مدفوعة عند إنهاء الحساب طوعًا.',
      ],
    },
    {
      icon: FileText,
      color: 'from-gray-600 to-gray-800',
      title: 'القانون الحاكم',
      summary: 'القوانين التي تحكم هذه الاتفاقية',
      content: [
        'تخضع هذه الشروط وتفسر وفقًا لقوانين سلطنة عمان.',
        'أي نزاع ينشأ عن هذه الشروط يخضع للاختصاص الحصري لمحاكم سلطنة عمان.',
        'إذا تبين أن أي بند من هذه الشروط غير قابل للتنفيذ، تظل البنود الأخرى سارية المفعول.',
      ],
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
            className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 transition-all duration-200 font-medium group"
          >
            <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-indigo-100 flex items-center justify-center transition-colors">
              <Home className="w-4 h-4" />
            </div>
            <span>الرئيسية</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">نظام دابت</h1>
              <p className="text-xs text-gray-500">الشروط والأحكام</p>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative py-20 lg:py-28 bg-gradient-to-b from-indigo-50 to-white"
      >
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl shadow-lg mb-8"
          >
            <FileText className="w-10 h-10 text-white" />
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight"
          >
            الشروط والأحكام
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed"
          >
            القواعد البسيطة لاستخدام نظام دابت بشكل آمن وفعال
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
            className="mb-16 p-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-3xl border border-indigo-100"
          >
            <p className="text-lg text-gray-700 leading-relaxed mb-4">
              مرحبًا بك في نظام دابت. هذه الشروط والأحكام تحكم استخدامك لمنصتنا وخدماتنا. من خلال الوصول إلى النظام أو استخدامه، فإنك توافق على الالتزام بهذه الشروط.
            </p>
            <p className="text-lg text-gray-700 leading-relaxed">
              نحن نوفر نظامًا شاملاً لإدارة المدارس يهدف إلى تحسين العملية التعليمية والإدارية.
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
                    isExpanded ? 'border-indigo-200 shadow-lg' : 'border-gray-100 hover:border-gray-200'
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
                            {section.content.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-3 text-gray-700 leading-relaxed">
                                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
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
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">تواصل معنا</h2>
            </div>
            <p className="text-gray-700 mb-6 leading-relaxed">
              إذا كان لديك أي أسئلة حول هذه الشروط، نحن هنا للمساعدة
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <a href="mailto:legal@dabt.om" className="flex items-center gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-all border border-gray-200 group">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Mail className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="text-right flex-1">
                  <p className="text-xs text-gray-500 font-medium">البريد الإلكتروني</p>
                  <p className="text-sm text-gray-900 font-semibold">legal@dabt.om</p>
                </div>
              </a>
              
              <a href="tel:+96824123456" className="flex items-center gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-all border border-gray-200 group">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Phone className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="text-right flex-1">
                  <p className="text-xs text-gray-500 font-medium">الهاتف</p>
                  <p className="text-sm text-gray-900 font-semibold" dir="ltr">+968 24 123 456</p>
                </div>
              </a>
              
              <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="text-right flex-1">
                  <p className="text-xs text-gray-500 font-medium">العنوان</p>
                  <p className="text-sm text-gray-900 font-semibold">مسقط، عمان</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Important Notice */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6 }}
            className="mt-8 p-6 bg-amber-50 rounded-2xl border border-amber-200"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">ملاحظة هامة</h3>
                <p className="text-gray-700 leading-relaxed text-sm">
                  هذه الشروط والأحكام تشكل اتفاقية ملزمة قانونًا بينك وبين نظام دابت. إذا كنت تستخدم الخدمة نيابة عن مؤسسة، فإنك تقر بأن لديك السلطة لإلزام تلك المؤسسة بهذه الشروط.
                </p>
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
              <Link href="/privacy" className="text-sm text-indigo-600 hover:text-indigo-700 font-semibold transition-colors">
                الخصوصية
              </Link>
              <Link href="/terms" className="text-sm text-indigo-600 hover:text-indigo-700 font-semibold transition-colors">
                الشروط
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
