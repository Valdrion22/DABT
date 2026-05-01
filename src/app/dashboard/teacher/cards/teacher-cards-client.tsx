'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { 
  Printer, Users, ArrowLeft, 
  CheckCircle2, User, GraduationCap 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { PrintWizard } from '@/features/print/components/print-wizard';
import type { CR100CardData } from '@/lib/print/types';
import { generateCardTokens } from '@/lib/api/server/mutations/student-affairs';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

interface TeacherCardsClientProps {
  schoolId: string;
  teacherId: number;
  userId: string;
  school: {
    name_ar: string;
    name_en: string;
    logo_url: string | null;
  };
  classes: Array<{
    id: string;
    grade: string;
    section: string;
    name_ar: string;
    name_en: string;
  }>;
}

type PrintMode = 'single' | 'class' | 'all';

export function TeacherCardsClient({ schoolId, teacherId, userId, school, classes }: TeacherCardsClientProps) {
  const router = useRouter();
  const { language } = useTranslation();
  const [printMode, setPrintMode] = useState<PrintMode | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<Set<number>>(new Set());
  const [showWizard, setShowWizard] = useState(false);
  const [studentsForPrint, setStudentsForPrint] = useState<CR100CardData[]>([]);
  const [isPrinting, setIsPrinting] = useState(false);

  useUnifiedRealtime({ schoolId, userId, role: 'teacher' });

  // Fetch students based on mode
  const { data: students, isLoading, refetch } = useQuery({
    queryKey: ['teacher-students', schoolId, teacherId, printMode, selectedClassId, searchQuery],
    queryFn: async () => {
      if (!printMode) return [];
      
      const params = new URLSearchParams();
      params.append('teacher_id', teacherId.toString());
      
      if (printMode === 'class' && selectedClassId) {
        params.append('class_id', selectedClassId);
      }
      if (searchQuery) {
        params.append('search', searchQuery);
      }
      
      const response = await fetch(`/api/teacher/students?${params}`);
      if (!response.ok) throw new Error('Failed to fetch students');
      const result = await response.json();
      return result.data;
    },
    enabled: !!printMode,
  });

  const generateTokensMutation = useMutation({
    mutationFn: async (studentIds: number[]) => {
      const res = await generateCardTokens(studentIds);
      if (!res.success) throw new Error(res.error || 'Failed to generate tokens');
      return res;
    },
  });

  const handlePrint = async () => {
    const studentsToPrint = printMode === 'single' 
      ? students?.filter((s: any) => selectedStudents.has(s.id)) || []
      : students || [];
    
    if (studentsToPrint.length === 0) return;

    setIsPrinting(true);
    try {
      // Generate tokens if needed
      const studentsNeedingTokens = studentsToPrint.filter((s: any) => !s.card_token);
      if (studentsNeedingTokens.length > 0) {
        await generateTokensMutation.mutateAsync(studentsNeedingTokens.map((s: any) => s.id));
        await refetch();
      }

      // Prepare card data
      const cardsData: CR100CardData[] = studentsToPrint.map((s: any) => ({
        id: s.id,
        full_name_ar: s.full_name_ar,
        full_name_en: s.full_name_en || s.full_name_ar,
        grade: s.grade,
        section: s.section,
        student_id_number: s.student_id_number || undefined,
        card_token: s.card_token!,
        school_name_ar: school.name_ar,
        school_name_en: school.name_en,
        school_logo_url: school.logo_url || undefined,
      }));

      setStudentsForPrint(cardsData);
      setShowWizard(true);
    } catch (error) {
      console.error('Print error:', error);
    } finally {
      setIsPrinting(false);
    }
  };

  const toggleStudent = (id: number) => {
    const newSelected = new Set(selectedStudents);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedStudents(newSelected);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {language === 'ar' ? 'طباعة بطاقات الطلاب' : 'Print Student Cards'}
            </h1>
            <p className="text-slate-600 mt-1">
              {language === 'ar' 
                ? 'اختر طريقة الطباعة'
                : 'Choose print method'}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'عودة' : 'Back'}
          </Button>
        </div>

        {/* Mode Selection */}
        {!printMode && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                mode: 'single' as PrintMode,
                title: 'Print Single Student',
                titleAr: 'طباعة طالب واحد',
                description: 'Search and select individual students',
                descriptionAr: 'بحث واختيار طلاب فرديين',
                icon: User,
                color: '#3B82F6',
                bgColor: '#DBEAFE',
              },
              {
                mode: 'class' as PrintMode,
                title: 'Print by Class',
                titleAr: 'طباعة حسب الصف',
                description: 'Print all students in a class',
                descriptionAr: 'طباعة جميع طلاب الصف',
                icon: Users,
                color: '#22C55E',
                bgColor: '#DCFCE7',
              },
              {
                mode: 'all' as PrintMode,
                title: 'Print All My Students',
                titleAr: 'طباعة جميع طلابي',
                description: 'Print all students you teach',
                descriptionAr: 'طباعة جميع الطلاب الذين تدرسهم',
                icon: GraduationCap,
                color: '#7C3AED',
                bgColor: '#F3E8FF',
              },
            ].map((option, index) => (
              <motion.div
                key={option.mode}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setPrintMode(option.mode)}
                className="group relative overflow-hidden p-8 bg-white rounded-2xl border-2 border-slate-200 hover:border-purple-300 hover:shadow-xl cursor-pointer transition-all duration-300"
              >
                <div className="flex flex-col items-center text-center gap-4">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ background: option.bgColor }}
                  >
                    <option.icon className="w-8 h-8" style={{ color: option.color }} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">
                      {language === 'ar' ? option.titleAr : option.title}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {language === 'ar' ? option.descriptionAr : option.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Class Selection (for class mode) */}
        {printMode === 'class' && !selectedClassId && (
          <div className="space-y-4">
            <Button variant="outline" onClick={() => setPrintMode(null)}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'تغيير الطريقة' : 'Change Method'}
            </Button>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {classes.map((cls, index) => (
                <motion.div
                  key={cls.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedClassId(cls.id)}
                  className="p-6 bg-white rounded-2xl border-2 border-slate-200 hover:border-purple-300 hover:shadow-lg cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {cls.grade} - {cls.section}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {language === 'ar' ? cls.name_ar : cls.name_en}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Student List (for single mode) */}
        {printMode === 'single' && students && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={() => setPrintMode(null)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                {language === 'ar' ? 'تغيير الطريقة' : 'Change Method'}
              </Button>
              
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'ar' ? 'بحث...' : 'Search...'}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg"
              />
              
              <Button
                onClick={handlePrint}
                disabled={selectedStudents.size === 0 || isPrinting}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Printer className="w-4 h-4 mr-2" />
                {isPrinting ? (language === 'ar' ? 'جاري...' : 'Printing...') : (language === 'ar' ? 'طباعة' : 'Print')} ({selectedStudents.size})
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.map((student: any, index: number) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  onClick={() => toggleStudent(student.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedStudents.has(student.id)
                      ? 'border-purple-500 bg-purple-50 shadow-lg'
                      : 'border-slate-200 bg-white hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold">
                      {(language === 'ar' ? student.full_name_ar : student.full_name_en).charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-800 truncate">
                        {language === 'ar' ? student.full_name_ar : student.full_name_en}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {student.grade} - {student.section}
                      </p>
                    </div>
                    {selectedStudents.has(student.id) && (
                      <CheckCircle2 className="w-5 h-5 text-purple-600" />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Print All Confirmation */}
        {(printMode === 'all' || (printMode === 'class' && selectedClassId)) && students && (
          <div className="space-y-4">
            <Button variant="outline" onClick={() => {
              setPrintMode(null);
              setSelectedClassId(null);
            }}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'تغيير الطريقة' : 'Change Method'}
            </Button>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-8 bg-white rounded-2xl border-2 border-slate-200 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-4">
                <Printer className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">
                {language === 'ar' ? 'جاهز للطباعة' : 'Ready to Print'}
              </h2>
              <p className="text-slate-600 mb-6">
                {language === 'ar' 
                  ? `${students.length} بطاقة طالب`
                  : `${students.length} student cards`}
              </p>
              <Button
                onClick={handlePrint}
                className="bg-purple-600 hover:bg-purple-700 px-8 py-6 text-lg"
              >
                <Printer className="w-5 h-5 mr-2" />
                {language === 'ar' ? 'طباعة الكل' : 'Print All'}
              </Button>
            </motion.div>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        )}
      </div>

      {/* Print Wizard */}
      {showWizard && (
        <PrintWizard
          students={studentsForPrint}
          schoolId={schoolId}
          userId={userId}
          language={language}
          onClose={() => setShowWizard(false)}
          onPrintComplete={() => {
            setShowWizard(false);
            refetch();
          }}
        />
      )}
    </div>
  );
}
