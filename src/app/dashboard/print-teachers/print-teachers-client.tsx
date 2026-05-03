'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Printer, Lock, Eye, EyeOff } from 'lucide-react';

const CORRECT_PASSWORD = '12@3#4';

interface Teacher {
  id: string;
  email: string;
  username: string;
  password: string;
  full_name_ar: string;
  full_name_en: string | null;
}

const SEEDED_TEACHERS: Teacher[] = [
  { id: 't-01', email: 'ahmed.abualjoud@school.om', username: 'ahmed.abualjoud', password: 'Muhana@123', full_name_ar: 'أحمد أبو الجود', full_name_en: 'Ahmed Abu Aljoud' },
  { id: 't-02', email: 'abdullah.alsalti@school.om', username: 'abdullah.alsalti', password: 'Muhana@123', full_name_ar: 'عبدالله الصلتي', full_name_en: 'Abdullah Al Salti' },
  { id: 't-03', email: 'majed.alhasni@school.om', username: 'majed.alhasni', password: 'Muhana@123', full_name_ar: 'ماجد الحسيني', full_name_en: 'Majed Al Husseini' },
  { id: 't-04', email: 'abdulaziz.allaq@school.om', username: 'abdulaziz.allaq', password: 'Muhana@123', full_name_ar: 'عبدالعزيز علاق', full_name_en: 'Abdulaziz Allaq' },
  { id: 't-05', email: 'omar.aldhaheri@school.om', username: 'omar.aldhaheri', password: 'Muhana@123', full_name_ar: 'عمر الظاهري', full_name_en: 'Omar Al Dhaheri' },
  { id: 't-06', email: 'mukhtar.alarabi@school.om', username: 'mukhtar.alarabi', password: 'Muhana@123', full_name_ar: 'مختار العربي', full_name_en: 'Mukhtar Al Arabi' },
  { id: 't-07', email: 'faris@school.om', username: 'faris', password: 'Muhana@123', full_name_ar: 'فارس', full_name_en: 'Faris' },
  { id: 't-08', email: 'taimour.hasan@school.om', username: 'taimour.hasan', password: 'Muhana@123', full_name_ar: 'تيمور حسن', full_name_en: 'Taimour Hasan' },
  { id: 't-09', email: 'fathi.jaber@school.om', username: 'fathi.jaber', password: 'Muhana@123', full_name_ar: 'فتحي جابر', full_name_en: 'Fathi Jaber' },
  { id: 't-10', email: 'khalid.alhajri@school.om', username: 'khalid.alhajri', password: 'Muhana@123', full_name_ar: 'خالد الحجري', full_name_en: 'Khalid Al Hajri' },
  { id: 't-11', email: 'mohammed.alsayed@school.om', username: 'mohammed.alsayed', password: 'Muhana@123', full_name_ar: 'محمد السيد', full_name_en: 'Mohammed Al Sayed' },
  { id: 't-12', email: 'saeed.alriyami@school.om', username: 'saeed.alriyami', password: 'Muhana@123', full_name_ar: 'سعيد الريامي', full_name_en: 'Saeed Al Riyami' },
  { id: 't-13', email: 'sayed.taha@school.om', username: 'sayed.taha', password: 'Muhana@123', full_name_ar: 'سيد طه', full_name_en: 'Sayed Taha' },
  { id: 't-14', email: 'mohammed.alsalmi@school.om', username: 'mohammed.alsalmi', password: 'Muhana@123', full_name_ar: 'محمد السالمي', full_name_en: 'Mohammed Al Salmi' },
];

export function PrintTeachersClient({ schoolId }: { schoolId: string }) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = () => {
    if (password === CORRECT_PASSWORD) {
      setIsUnlocked(true);
      setError('');
      setTeachers(SEEDED_TEACHERS);
    } else {
      setError('كلمة المرور غير صحيحة');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                <Lock className="w-8 h-8 text-purple-600" />
              </div>
              
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  طباعة بطاقات المعلمين
                </h1>
                <p className="text-gray-600">
                  أدخل كلمة المرور للوصول
                </p>
              </div>

              <div className="w-full space-y-4">
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
                    placeholder="كلمة المرور"
                    className="pr-10 text-right"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {error && (
                  <p className="text-sm text-red-600 text-center">{error}</p>
                )}

                <Button
                  onClick={handleUnlock}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  فتح
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="teacher-print-root min-h-screen bg-gray-50">
      {/* Header - Hide on print */}
      <div className="print:hidden bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            بطاقات تسجيل دخول المعلمين
          </h1>
          <Button
            onClick={handlePrint}
            disabled={loading || teachers.length === 0}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <Printer className="w-4 h-4 ml-2" />
            طباعة الكل
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">جاري التحميل...</p>
          </div>
        ) : teachers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">لا توجد بيانات معلمين</p>
          </div>
        ) : (
          <div className="teacher-cards-grid grid grid-cols-1 md:grid-cols-2 gap-6">
            {teachers.map((teacher) => (
              <Card key={teacher.id} className="teacher-card break-inside-avoid print:shadow-none print:border-2">
                <CardContent className="h-full p-6 print:p-3">
                  <div className="h-full flex flex-col justify-between">
                    <div className="text-center mb-3 pb-1 border-b border-purple-200">
                      <p className="text-[11px] print:text-[8px] text-purple-700 font-semibold mb-0.5 leading-none">
                        بطاقة دخول المعلم
                      </p>
                      <h2 className="text-2xl print:text-[16px] font-bold text-gray-900 mb-0 leading-tight">
                        {teacher.full_name_ar}
                      </h2>
                    </div>

                    <div className="space-y-2">
                      <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-4 print:p-1.5 rounded-lg border border-purple-200">
                        <p className="text-xs print:text-[9px] text-gray-600 mb-1 font-medium leading-none">اسم المستخدم</p>
                        <p className="text-2xl print:text-[14px] font-mono font-bold text-gray-900 text-center py-2 print:py-1 bg-white rounded border border-purple-300 tracking-wide leading-none" dir="ltr">
                          {teacher.username}
                        </p>
                      </div>
                      
                      <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-4 print:p-1.5 rounded-lg border border-blue-200">
                        <p className="text-xs print:text-[9px] text-gray-600 mb-1 font-medium leading-none">كلمة المرور</p>
                        <p className="text-2xl print:text-[14px] font-mono font-bold text-gray-900 text-center py-2 print:py-1 bg-white rounded border border-blue-300 tracking-wide leading-none" dir="ltr">
                          {teacher.password}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Print styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 3mm;
          }
          body * {
            visibility: hidden !important;
          }
          .teacher-print-root,
          .teacher-print-root * {
            visibility: visible !important;
          }
          .teacher-print-root {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            min-height: auto !important;
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
            background: white !important;
          }
          .teacher-cards-grid {
            display: grid !important;
            grid-template-columns: repeat(2, 100mm) !important;
            gap: 2mm !important;
            justify-content: center !important;
            align-content: start !important;
          }
          .teacher-card {
            width: 100mm !important;
            height: 60mm !important;
            margin: 0 !important;
            border-radius: 1.5mm !important;
            border: 0.25mm dashed #9ca3af !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            position: relative !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
          }
          .teacher-card .print\\:p-3 {
            padding: 2mm !important;
          }
          .teacher-card::before,
          .teacher-card::after {
            content: '' !important;
            position: absolute !important;
            width: 8mm !important;
            height: 8mm !important;
            border-color: #9ca3af !important;
            border-style: solid !important;
            pointer-events: none !important;
          }
          .teacher-card::before {
            top: -1mm !important;
            left: -1mm !important;
            border-width: 0.3mm 0 0 0.3mm !important;
          }
          .teacher-card::after {
            right: -1mm !important;
            bottom: -1mm !important;
            border-width: 0 0.3mm 0.3mm 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
