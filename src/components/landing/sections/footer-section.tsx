'use client';

import type { ComponentType, SVGProps } from 'react';
import { Shield, Globe, MessageCircle, Mail } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function FooterSection() {
  const { language } = useLanguage();

  const cols = [
    {
      title: language === 'ar' ? 'الموقع' : 'Site',
      links: [
        language === 'ar' ? 'الرئيسية' : 'Home',
        language === 'ar' ? 'من نحن' : 'About',
        language === 'ar' ? 'المميزات' : 'Features',
        language === 'ar' ? 'تواصل' : 'Contact',
        language === 'ar' ? 'آراء العملاء' : 'Testimonials',
      ],
    },
    {
      title: language === 'ar' ? 'الشركة' : 'Company',
      links: [
        language === 'ar' ? 'وظائف' : 'Career',
        language === 'ar' ? 'المدونة' : 'Blog',
        language === 'ar' ? 'الدعم' : 'Support Center',
      ],
    },
  ];

  return (
    <footer className="px-4 lg:px-8 pb-10">
      <div
        className="max-w-7xl mx-auto rounded-3xl px-6 lg:px-12 py-12 lg:py-16"
        style={{ background: '#FAFAFA', border: '1px solid rgba(0,0,0,0.04)' }}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 lg:col-span-1">
            <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
              {language === 'ar'
                ? 'DABT شغوف بتبسيط الحضور المدرسي. نقدّم حلولًا متكاملة لكل احتياجات مدرستك.'
                : 'DABT has a passion for simplifying school attendance. We deliver complete solutions for all your school needs.'}
            </p>
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <div className="text-sm font-bold text-gray-900 mb-4">{col.title}</div>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-gray-500 hover:text-purple-700 transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <div className="text-sm font-bold text-gray-900 mb-4">
              {language === 'ar' ? 'وسائل التواصل' : 'Social Media'}
            </div>
            <div className="flex items-center gap-2">
              <SocialIcon icon={Globe} />
              <SocialIcon icon={MessageCircle} />
              <SocialIcon icon={Mail} />
            </div>
          </div>
        </div>

        <div
          className="flex items-center justify-between pt-8"
          style={{ borderTop: '1px solid #ECECEC' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md"
              style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
            >
              <Shield className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-base font-bold text-gray-900">DABT</span>
          </div>
          <div className="text-xs text-gray-400">
            © {new Date().getFullYear()} DABT.{' '}
            {language === 'ar' ? 'كل الحقوق محفوظة.' : 'All Rights Reserved.'}
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ icon: Icon }: { icon: ComponentType<SVGProps<SVGSVGElement>> }) {
  return (
    <a
      href="#"
      className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-105"
      style={{ background: '#1A1A2E' }}
    >
      <Icon className="w-4 h-4 text-white" />
    </a>
  );
}
