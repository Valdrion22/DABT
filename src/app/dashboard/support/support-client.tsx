'use client';

import { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import {
  HelpCircle,
  Book,
  Video,
  MessageCircle,
  Mail,
  Phone,
  FileText,
  Search,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface SupportClientProps {
  userRole: string;
  userName: string;
  userNameAr: string;
}

export function SupportClient({ userRole, userName, userNameAr }: SupportClientProps) {
  const { t, language } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

  const displayName = language === 'ar' ? userNameAr : userName;

  const faqs = [
    {
      question: language === 'ar' ? 'كيف أبدأ جلسة حضور؟' : 'How do I start an attendance session?',
      answer: language === 'ar' 
        ? 'انتقل إلى صفحة الماسح الضوئي، اختر الفصل والحصة، ثم اضغط على "بدء الحضور". امسح بطاقات الطلاب باستخدام الكاميرا.'
        : 'Navigate to the Scanner page, select your class and period, then click "Start Attendance". Scan student cards using the camera.',
    },
    {
      question: language === 'ar' ? 'كيف أنشئ طلب خروج؟' : 'How do I create an exit request?',
      answer: language === 'ar'
        ? 'انتقل إلى صفحة إدارة الخروج، اضغط على "طلب خروج جديد"، اختر الطالب والوجهة، ثم أكمل التفاصيل.'
        : 'Go to Exit Management page, click "New Exit Request", select the student and destination, then complete the details.',
    },
    {
      question: language === 'ar' ? 'كيف أسجل حادثة سلوكية؟' : 'How do I log a behavior incident?',
      answer: language === 'ar'
        ? 'انتقل إلى صفحة السلوك، اضغط على "ملاحظة جديدة"، اختر الطالب ونوع الحادثة، ثم أضف التفاصيل.'
        : 'Go to Behavior page, click "New Observation", select the student and incident type, then add details.',
    },
    {
      question: language === 'ar' ? 'كيف أطبع بطاقات الطلاب؟' : 'How do I print student cards?',
      answer: language === 'ar'
        ? 'انتقل إلى صفحة البطاقات، اختر الطلاب أو الفصل، ثم اضغط على "طباعة". تأكد من إعدادات الطابعة الصحيحة.'
        : 'Go to Cards page, select students or class, then click "Print". Ensure correct printer settings.',
    },
    {
      question: language === 'ar' ? 'ماذا أفعل إذا لم يعمل الماسح الضوئي؟' : 'What if the scanner is not working?',
      answer: language === 'ar'
        ? 'تحقق من أذونات الكاميرا في المتصفح. تأكد من استخدام HTTPS. جرب متصفحًا مختلفًا. اتصل بالدعم الفني إذا استمرت المشكلة.'
        : 'Check camera permissions in browser. Ensure HTTPS is used. Try a different browser. Contact technical support if issue persists.',
    },
  ];

  const resources = [
    {
      icon: Book,
      title: language === 'ar' ? 'دليل المستخدم' : 'User Guide',
      description: language === 'ar' ? 'دليل شامل لجميع الميزات' : 'Comprehensive guide for all features',
      link: '#',
    },
    {
      icon: Video,
      title: language === 'ar' ? 'فيديوهات تعليمية' : 'Video Tutorials',
      description: language === 'ar' ? 'شروحات مرئية خطوة بخطوة' : 'Step-by-step visual guides',
      link: '#',
    },
    {
      icon: FileText,
      title: language === 'ar' ? 'الأسئلة الشائعة' : 'FAQ',
      description: language === 'ar' ? 'إجابات للأسئلة الشائعة' : 'Answers to common questions',
      link: '#',
    },
  ];

  const contactMethods = [
    {
      icon: Mail,
      title: language === 'ar' ? 'البريد الإلكتروني' : 'Email',
      value: 'support@dabt.om',
      action: 'mailto:support@dabt.om',
    },
    {
      icon: Phone,
      title: language === 'ar' ? 'الهاتف' : 'Phone',
      value: '+968 1234 5678',
      action: 'tel:+96812345678',
    },
    {
      icon: MessageCircle,
      title: language === 'ar' ? 'الدردشة المباشرة' : 'Live Chat',
      value: language === 'ar' ? 'متاح من 8 ص - 4 م' : 'Available 8 AM - 4 PM',
      action: '#',
    },
  ];

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {language === 'ar' ? 'المساعدة والدعم' : 'Help & Support'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === 'ar' 
              ? 'نحن هنا لمساعدتك في استخدام نظام DABT' 
              : 'We are here to help you use the DABT system'}
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          {displayName}
        </Badge>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={language === 'ar' ? 'ابحث عن مساعدة...' : 'Search for help...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick Resources */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          {language === 'ar' ? 'موارد سريعة' : 'Quick Resources'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {resources.map((resource, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <resource.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{resource.title}</CardTitle>
                      <CardDescription className="text-sm">{resource.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" size="sm" className="w-full justify-between">
                    {language === 'ar' ? 'عرض' : 'View'}
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          {language === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
        </h2>
        <Card>
          <CardContent className="pt-6">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>

      {/* Contact Support */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          {language === 'ar' ? 'اتصل بالدعم' : 'Contact Support'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {contactMethods.map((method, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <method.icon className="w-5 h-5 text-primary" />
                  <CardTitle className="text-base">{method.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">{method.value}</p>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <a href={method.action}>
                    {language === 'ar' ? 'اتصل' : 'Contact'}
                    <ExternalLink className="w-3 h-3 ml-2" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* System Info */}
      <Card className="border-dashed">
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">
            <HelpCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">
              {language === 'ar' ? 'نظام DABT - الإصدار 2.0' : 'DABT System - Version 2.0'}
            </p>
            <p className="text-sm mt-1">
              {language === 'ar' 
                ? 'نظام إدارة الحضور والسلوك الرقمي' 
                : 'Digital Attendance & Behavior Tracking System'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
