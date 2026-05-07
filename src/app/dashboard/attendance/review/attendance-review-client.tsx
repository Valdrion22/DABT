'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { PeriodAttendanceGrid } from '@/features/attendance/components/period-attendance-grid';
import { EditPeriodModal } from '@/features/attendance/components/edit-period-modal';
import { Calendar, RefreshCw } from 'lucide-react';

interface AttendanceReviewClientProps {
  schoolId: string;
  userRole: string;
  userName: string;
}

interface EditPeriodData {
  recordId?: string;
  studentId: string;
  studentName: string;
  periodId: number;
  periodNumber: number;
  periodName: string;
  currentStatus: string;
  contextType?: string;
  badges: string[];
  details: any;
}

async function fetchClasses(schoolId: string) {
  const res = await fetch(`/api/classes?schoolId=${schoolId}`);
  if (!res.ok) throw new Error('Failed to fetch classes');
  return res.json();
}

export function AttendanceReviewClient({
  schoolId,
  userRole,
  userName,
}: AttendanceReviewClientProps) {
  const today = new Date().toISOString().split('T')[0];
  
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editData, setEditData] = useState<EditPeriodData | null>(null);

  const { data: classesData } = useQuery({
    queryKey: ['classes', schoolId],
    queryFn: () => fetchClasses(schoolId),
  });

  const classes = classesData?.data || [];
  const grades: string[] = Array.from(
    new Set<string>(classes.map((c: any) => String(c.grade)))
  ).sort();
  const sections = selectedGrade
    ? Array.from(
        new Set<string>(
          classes
            .filter((c: any) => String(c.grade) === selectedGrade)
            .map((c: any) => String(c.section))
        )
      ).sort()
    : [];

  const handleEditPeriod = (data: EditPeriodData) => {
    setEditData(data);
    setEditModalOpen(true);
  };

  const canShowGrid = selectedDate && selectedGrade && selectedSection;

  return (
    <div className="container mx-auto p-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">مراجعة الحضور</h1>
          <p className="text-muted-foreground mt-1">
            عرض وتعديل حضور الطلاب حسب الحصص
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          <div>{userName}</div>
          <div className="text-xs">{getRoleLabel(userRole)}</div>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            اختر الفصل والتاريخ
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Date */}
            <div>
              <Label htmlFor="date">التاريخ</Label>
              <Input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="mt-1"
              />
            </div>

            {/* Grade */}
            <div>
              <Label htmlFor="grade">الصف</Label>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger id="grade" className="mt-1">
                  <SelectValue placeholder="اختر الصف" />
                </SelectTrigger>
                <SelectContent>
                  {grades.map((grade: string) => (
                    <SelectItem key={grade} value={grade}>
                      {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Section */}
            <div>
              <Label htmlFor="section">الشعبة</Label>
              <Select
                value={selectedSection}
                onValueChange={setSelectedSection}
                disabled={!selectedGrade}
              >
                <SelectTrigger id="section" className="mt-1">
                  <SelectValue placeholder="اختر الشعبة" />
                </SelectTrigger>
                <SelectContent>
                  {sections.map((section: string) => (
                    <SelectItem key={section} value={section}>
                      {section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Refresh Button */}
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full"
                disabled={!canShowGrid}
                onClick={() => {
                  // Force refresh by invalidating query
                  window.location.reload();
                }}
              >
                <RefreshCw className="h-4 w-4 ml-2" />
                تحديث
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      {canShowGrid && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="text-sm space-y-2">
              <p className="font-semibold text-blue-900">كيفية الاستخدام:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-800">
                <li>مرر الماوس فوق أي خلية لعرض التفاصيل</li>
                <li>انقر على أي خلية لتعديل حالة الحضور</li>
                <li>الدائرة الصفراء تعني أن السجل يحتاج مراجعة</li>
                <li>الأيقونات الإضافية تشير إلى خروج بإذن أو تأخير</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Period Grid */}
      {canShowGrid ? (
        <Card>
          <CardHeader>
            <CardTitle>
              جدول الحضور - {selectedGrade} {selectedSection}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {new Date(selectedDate).toLocaleDateString('ar', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </CardHeader>
          <CardContent>
            <PeriodAttendanceGrid
              date={selectedDate}
              grade={selectedGrade}
              section={selectedSection}
              schoolId={schoolId}
              onEditPeriod={handleEditPeriod}
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>اختر التاريخ والصف والشعبة لعرض جدول الحضور</p>
          </CardContent>
        </Card>
      )}

      {/* Edit Modal */}
      <EditPeriodModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setEditData(null);
        }}
        data={editData}
        schoolId={schoolId}
        date={selectedDate}
      />
    </div>
  );
}

function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    teacher: 'معلم',
    absence_officer: 'مسؤول الغياب',
    principal: 'مدير المدرسة',
    admin: 'مدير النظام',
  };
  return labels[role] || role;
}
