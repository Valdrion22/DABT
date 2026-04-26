'use client';

import { useLanguageContext } from '@/contexts/language-context';
import {
  HelpCircle,
  Mail,
  Phone,
  MessageCircle,
  Book,
  AlertCircle,
  Wifi,
  Camera,
  RefreshCw,
  Users,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export function SupportClient() {
  const { language } = useLanguageContext();
  const router = useRouter();

  const faqs = [
    {
      icon: Camera,
      question: {
        ar: 'الماسح الضوئي لا يعمل',
        en: 'Scanner not working',
      },
      answer: {
        ar: 'تأكد من منح الإذن للكاميرا في إعدادات المتصفح. إذا استمرت المشكلة، جرب إعادة تحميل الصفحة أو استخدم متصفح آخر.',
        en: 'Make sure camera permission is granted in browser settings. If the problem persists, try reloading the page or using another browser.',
      },
    },
    {
      icon: Wifi,
      question: {
        ar: 'انقطاع الإنترنت',
        en: 'Internet disconnection',
      },
      answer: {
        ar: 'النظام يحفظ البيانات محلياً ويزامنها تلقائياً عند عودة الاتصال. تأكد من عدم إغلاق المتصفح حتى تتم المزامنة.',
        en: 'The system saves data locally and syncs automatically when connection returns. Make sure not to close the browser until sync is complete.',
      },
    },
    {
      icon: RefreshCw,
      question: {
        ar: 'الحضور لا يتزامن',
        en: 'Attendance not syncing',
      },
      answer: {
        ar: 'تحقق من اتصال الإنترنت. إذا كان الاتصال جيداً، جرب تحديث الصفحة. البيانات المحفوظة محلياً لن تضيع.',
        en: 'Check internet connection. If connection is good, try refreshing the page. Locally saved data will not be lost.',
      },
    },
    {
      icon: Users,
      question: {
        ar: 'مسح طالب خاطئ',
        en: 'Wrong student scanned',
      },
      answer: {
        ar: 'يمكن للمعلم أو مسؤول الحضور تعديل الحالة من صفحة الحضور اليومي. التعديلات تُسجل في سجل التدقيق.',
        en: 'Teacher or attendance officer can edit status from daily attendance page. Changes are logged in audit trail.',
      },
    },
    {
      icon: Clock,
      question: {
        ar: 'الصفحة بطيئة',
        en: 'Page is slow',
      },
      answer: {
        ar: 'جرب مسح ذاكرة التخزين المؤقت للمتصفح. إذا استمرت المشكلة، تواصل مع الدعم الفني.',
        en: 'Try clearing browser cache. If problem persists, contact technical support.',
      },
    },
    {
      icon: AlertCircle,
      question: {
        ar: 'رسالة خطأ غير متوقعة',
        en: 'Unexpected error message',
      },
      answer: {
        ar: 'التقط صورة للشاشة وأرسلها للدعم الفني مع وصف للمشكلة. سنساعدك في حلها.',
        en: 'Take a screenshot and send it to technical support with problem description. We will help you solve it.',
      },
    },
  ];

  const contactMethods = [
    {
      icon: Mail,
      title: { ar: 'البريد الإلكتروني', en: 'Email' },
      value: 'support@dabt.om',
      action: 'mailto:support@dabt.om',
    },
    {
      icon: Phone,
      title: { ar: 'الهاتف', en: 'Phone' },
      value: '+968 1234 5678',
      action: 'tel:+96812345678',
    },
    {
      icon: MessageCircle,
      title: { ar: 'واتساب', en: 'WhatsApp' },
      value: '+968 9876 5432',
      action: 'https://wa.me/96898765432',
    },
  ];

  const resources = [
    {
      icon: Book,
      title: { ar: 'دليل المستخدم', en: 'User Guide' },
      description: {
        ar: 'دليل شامل لاستخدام النظام',
        en: 'Comprehensive guide for using the system',
      },
      link: '/docs/user-guide',
    },
    {
      icon: HelpCircle,
      title: { ar: 'الأسئلة الشائعة', en: 'FAQ' },
      description: {
        ar: 'إجابات للأسئلة الأكثر شيوعاً',
        en: 'Answers to most common questions',
      },
      link: '/docs/faq',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">
              {language === 'ar' ? 'رجوع' : 'Back'}
            </span>
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-blue-100 rounded-lg">
              <HelpCircle className="w-8 h-8 text-blue-700" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {language === 'ar' ? 'المساعدة والدعم' : 'Help & Support'}
              </h1>
              <p className="text-gray-600 mt-1">
                {language === 'ar'
                  ? 'نحن هنا لمساعدتك'
                  : 'We are here to help you'}
              </p>
            </div>
          </div>
        </div>

        {/* Contact Methods */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {language === 'ar' ? 'تواصل معنا' : 'Contact Us'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {contactMethods.map((method, index) => (
              <a
                key={index}
                href={method.action}
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="p-2 bg-blue-100 rounded-lg">
                  <method.icon className="w-5 h-5 text-blue-700" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {method.title[language]}
                  </p>
                  <p className="text-sm text-gray-600">{method.value}</p>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {language === 'ar'
              ? 'المشاكل الشائعة وحلولها'
              : 'Common Issues & Solutions'}
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <faq.icon className="w-5 h-5 text-gray-700" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {faq.question[language]}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {faq.answer[language]}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Resources */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {language === 'ar' ? 'الموارد المفيدة' : 'Helpful Resources'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resources.map((resource, index) => (
              <a
                key={index}
                href={resource.link}
                className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="p-2 bg-green-100 rounded-lg">
                  <resource.icon className="w-5 h-5 text-green-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {resource.title[language]}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {resource.description[language]}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <div>
              <p className="font-semibold text-green-900">
                {language === 'ar'
                  ? 'النظام يعمل بشكل طبيعي'
                  : 'System operating normally'}
              </p>
              <p className="text-sm text-green-800 mt-1">
                {language === 'ar'
                  ? 'جميع الخدمات متاحة'
                  : 'All services available'}
              </p>
            </div>
          </div>
        </div>

        {/* Working Hours */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {language === 'ar' ? 'ساعات العمل' : 'Working Hours'}
          </h2>
          <div className="space-y-2 text-gray-700">
            <p>
              {language === 'ar'
                ? 'الأحد - الخميس: 8:00 صباحاً - 4:00 مساءً'
                : 'Sunday - Thursday: 8:00 AM - 4:00 PM'}
            </p>
            <p>
              {language === 'ar'
                ? 'الجمعة والسبت: مغلق'
                : 'Friday & Saturday: Closed'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
