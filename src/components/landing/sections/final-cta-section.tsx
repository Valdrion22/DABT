'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Shield, Rocket, Mail } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/use-language';

export function FinalCTASection() {
  const { t, language } = useLanguage();
  const isRTL = language === 'ar';

  return (
    <section id="contact" className="py-32 px-6 lg:px-8 bg-gradient-to-b from-white via-purple-50/30 to-white relative overflow-hidden">
      {/* Decorative background with glow */}
      <div className="absolute inset-0 opacity-20">
        <div className={`absolute top-20 ${isRTL ? 'left-1/4' : 'right-1/4'} w-[600px] h-[600px] bg-gradient-to-br from-purple-300 to-purple-200 rounded-full blur-3xl`} />
        <div className={`absolute bottom-20 ${isRTL ? 'right-1/4' : 'left-1/4'} w-[600px] h-[600px] bg-gradient-to-br from-yellow-300 to-yellow-200 rounded-full blur-3xl`} />
      </div>
      
      <div className="max-w-5xl mx-auto text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", delay: 0.2 }}
            className="relative inline-block"
          >
            <div className="w-32 h-32 rounded-[2.5rem] bg-purple-600 flex items-center justify-center shadow-2xl shadow-purple-500/40">
              <Rocket className="w-16 h-16 text-white" />
            </div>
          </motion.div>
          
          <h2 className="text-6xl lg:text-8xl font-bold text-gray-900 leading-tight">
            {t.cta.title}
            <br />
            <span className="text-purple-600">
              {t.cta.titleHighlight}
            </span>
          </h2>
          
          <p className="text-2xl lg:text-4xl text-gray-600 max-w-4xl mx-auto font-medium leading-relaxed">
            {t.cta.subtitle}
          </p>
          
          <motion.div
            initial={{ scale: 0.9 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="pt-8"
          >
            <Link href="/auth/login">
              <Button className="bg-purple-600 hover:bg-purple-700 text-2xl lg:text-3xl h-24 px-20 shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all rounded-full font-bold hover:scale-110 relative group">
                {t.cta.button}
                {isRTL ? <ArrowLeft className="mr-4 w-8 h-8" /> : <ArrowRight className="ml-4 w-8 h-8" />}
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
      
      {/* Modern Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mt-40 pt-16 border-t border-gray-200 relative"
      >
        <div className="max-w-7xl mx-auto">
          <div className={`grid md:grid-cols-3 gap-12 mb-16 ${isRTL ? 'text-right' : 'text-left'}`}>
            {/* Brand Column */}
            <div>
              <div className={`flex items-center gap-4 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div className="w-14 h-14 rounded-2xl bg-purple-600 flex items-center justify-center shadow-lg">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <span className="text-4xl font-bold text-purple-600">DABT</span>
              </div>
              <p className="text-lg text-gray-600 font-medium">
                {t.footer.tagline}
              </p>
            </div>
            
            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                {language === 'ar' ? 'روابط سريعة' : 'Quick Links'}
              </h3>
              <ul className="space-y-3">
                <li>
                  <a href="#features" className="text-gray-600 hover:text-purple-600 transition-colors font-medium">
                    {language === 'ar' ? 'المميزات' : 'Features'}
                  </a>
                </li>
                <li>
                  <a href="#safety" className="text-gray-600 hover:text-purple-600 transition-colors font-medium">
                    {language === 'ar' ? 'السلامة' : 'Safety'}
                  </a>
                </li>
                <li>
                  <Link href="/auth/login" className="text-gray-600 hover:text-purple-600 transition-colors font-medium">
                    {language === 'ar' ? 'تسجيل الدخول' : 'Login'}
                  </Link>
                </li>
              </ul>
            </div>
            
            {/* Contact */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                {language === 'ar' ? 'تواصل معنا' : 'Contact'}
              </h3>
              <div className="space-y-3">
                <a href="mailto:info@dabt.om" className="flex items-center gap-3 text-gray-600 hover:text-purple-600 transition-colors font-medium">
                  <Mail className="w-5 h-5" />
                  <span>info@dabt.om</span>
                </a>
                <div className={`flex gap-4 mt-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <a href="mailto:info@dabt.om" className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-purple-600 hover:text-white flex items-center justify-center transition-all">
                    <Mail className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
          
          {/* Bottom Bar */}
          <div className={`pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
            <p className="text-sm text-gray-500 font-medium">
              {language === 'ar' 
                ? `© ${new Date().getFullYear()} DABT. جميع الحقوق محفوظة.`
                : `© ${new Date().getFullYear()} DABT. All rights reserved.`
              }
            </p>
            <div className={`flex gap-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <a href="#" className="text-sm text-gray-500 hover:text-purple-600 transition-colors font-medium">
                {language === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-purple-600 transition-colors font-medium">
                {language === 'ar' ? 'شروط الاستخدام' : 'Terms of Service'}
              </a>
            </div>
          </div>
        </div>
      </motion.footer>
    </section>
  );
}
