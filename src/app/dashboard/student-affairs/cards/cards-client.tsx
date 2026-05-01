'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { 
  QrCode, Printer, Users, FileText, 
  ArrowLeft, CheckCircle2, Clock 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';

interface CardsClientProps {
  schoolId: string;
}

export function CardsClient({ schoolId }: CardsClientProps) {
  const router = useRouter();
  const { language } = useTranslation();

  const { data: stats } = useQuery({
    queryKey: ['cards-stats', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/student-affairs/cards/stats');
      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json();
    },
  });

  const cardActions = [
    {
      id: 'print-all',
      title: 'Print All Cards',
      titleAr: 'طباعة جميع البطاقات',
      description: 'Generate QR codes for all students',
      descriptionAr: 'إنشاء رموز QR لجميع الطلاب',
      icon: Printer,
      color: '#7C3AED',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/student-affairs/print-all'),
    },
    {
      id: 'print-student',
      title: 'Print Student Card',
      titleAr: 'طباعة بطاقة طالب',
      description: 'Search and print individual cards',
      descriptionAr: 'بحث وطباعة بطاقات فردية',
      icon: QrCode,
      color: '#3B82F6',
      bgColor: '#DBEAFE',
      onClick: () => router.push('/dashboard/student-affairs/print-student'),
    },
    {
      id: 'print-class',
      title: 'Print by Class',
      titleAr: 'طباعة حسب الصف',
      description: 'Print cards for entire class',
      descriptionAr: 'طباعة بطاقات لصف كامل',
      icon: Users,
      color: '#22C55E',
      bgColor: '#DCFCE7',
      onClick: () => router.push('/dashboard/student-affairs/print-class'),
    },
    {
      id: 'card-history',
      title: 'Print History',
      titleAr: 'سجل الطباعة',
      description: 'View printing logs',
      descriptionAr: 'عرض سجلات الطباعة',
      icon: FileText,
      color: '#F97316',
      bgColor: '#FFEDD5',
      onClick: () => router.push('/dashboard/student-affairs/print-history'),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {language === 'ar' ? 'بطاقات الطلاب' : 'Student Cards'}
            </h1>
            <p className="text-slate-600 mt-1">
              {language === 'ar' 
                ? 'إدارة وطباعة بطاقات الطلاب'
                : 'Manage and print student cards'}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/dashboard/student-affairs')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'عودة' : 'Back'}
          </Button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                label: 'Total Students',
                labelAr: 'إجمالي الطلاب',
                value: stats.totalStudents || 0,
                icon: Users,
                color: '#7C3AED',
                bgColor: '#F3E8FF',
              },
              {
                label: 'Cards Printed',
                labelAr: 'البطاقات المطبوعة',
                value: stats.cardsPrinted || 0,
                icon: CheckCircle2,
                color: '#22C55E',
                bgColor: '#DCFCE7',
              },
              {
                label: 'Pending',
                labelAr: 'قيد الانتظار',
                value: stats.pending || 0,
                icon: Clock,
                color: '#F59E0B',
                bgColor: '#FEF3C7',
              },
              {
                label: 'Print Rate',
                labelAr: 'معدل الطباعة',
                value: `${stats.printRate || 0}%`,
                icon: Printer,
                color: '#3B82F6',
                bgColor: '#DBEAFE',
              },
            ].map((metric, index) => (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-6 bg-white rounded-2xl border-2 border-slate-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ background: metric.bgColor }}
                  >
                    <metric.icon className="w-6 h-6" style={{ color: metric.color }} />
                  </div>
                </div>
                <p className="text-3xl font-bold text-slate-800 mb-1">{metric.value}</p>
                <p className="text-sm text-slate-600">
                  {language === 'ar' ? metric.labelAr : metric.label}
                </p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Card Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cardActions.map((action, index) => (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
              onClick={action.onClick}
              className="group relative overflow-hidden p-8 bg-white rounded-2xl border-2 border-slate-200 hover:border-purple-300 hover:shadow-xl cursor-pointer transition-all duration-300"
            >
              <div className="flex items-start gap-6">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{ background: action.bgColor }}
                >
                  <action.icon className="w-8 h-8" style={{ color: action.color }} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-800 mb-2">
                    {language === 'ar' ? action.titleAr : action.title}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {language === 'ar' ? action.descriptionAr : action.description}
                  </p>
                </div>
              </div>
              
              {/* Arrow indicator */}
              <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowLeft className="w-5 h-5 text-slate-400 rotate-180" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
