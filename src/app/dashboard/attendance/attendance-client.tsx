'use client';

import { useRouter } from 'next/navigation';
import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrCode, History, FileText, UserCheck, Calendar, X, Check } from 'lucide-react';
import { EmbeddedScanner } from '@/features/scanner/components/EmbeddedScanner';
import { StudentListDock, type Student } from '@/features/scanner/components/StudentListDock';
import { motion, AnimatePresence } from 'framer-motion';
import type { ScanType } from '@/features/scanner/lib/mode-config';

export function AttendancePageClient() {
  const { t, isRTL } = useTranslation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('today');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanType, setScanType] = useState<ScanType>('multi');
  const [scannedIds, setScannedIds] = useState<Set<string>>(new Set());
  const [showStudentList, setShowStudentList] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    studentId: string;
    action: 'mark-present' | 'mark-absent';
    scansNeeded: number;
    scansCollected: string[];
  } | null>(null);

  // Mock student roster - in production, fetch from API
  const [students, setStudents] = useState<Student[]>(
    Array.from({ length: 30 }, (_, i) => ({
      id: `student-${i + 1}`,
      nameEn: `Student ${i + 1}`,
      nameAr: `طالب ${i + 1}`,
      studentId: `S${String(i + 1).padStart(3, '0')}`,
      isPresent: false,
    }))
  );

  const presentCount = students.filter((s) => s.isPresent).length;
  const absentCount = students.length - presentCount;

  // Function to start attendance scanning
  const startAttendanceScanning = () => {
    setIsScannerOpen(true);
  };

  const handleScan = useCallback((data: string) => {
    // If we're in a pending action (marking absent/present with special rules)
    if (pendingAction) {
      if (pendingAction.action === 'mark-present') {
        // Mark absent as present by scanning their QR
        if (data === pendingAction.studentId) {
          setStudents((prev) =>
            prev.map((s) => (s.id === data ? { ...s, isPresent: true } : s))
          );
          setScannedIds((prev) => new Set(prev).add(data));
          setPendingAction(null);
        }
      } else if (pendingAction.action === 'mark-absent') {
        // Mark present as absent by scanning 2 absent students
        const scannedStudent = students.find((s) => s.id === data);
        if (scannedStudent && !scannedStudent.isPresent) {
          const newScansCollected = [...pendingAction.scansCollected, data];
          if (newScansCollected.length >= 2) {
            // Mark the target student as absent
            setStudents((prev) =>
              prev.map((s) =>
                s.id === pendingAction.studentId ? { ...s, isPresent: false } : s
              )
            );
            setScannedIds((prev) => {
              const newSet = new Set(prev);
              newSet.delete(pendingAction.studentId);
              return newSet;
            });
            setPendingAction(null);
          } else {
            setPendingAction({
              ...pendingAction,
              scansCollected: newScansCollected,
            });
          }
        }
      }
    } else {
      // Normal scan - mark as present
      setStudents((prev) =>
        prev.map((s) => (s.id === data ? { ...s, isPresent: true } : s))
      );
      setScannedIds((prev) => new Set(prev).add(data));
    }
  }, [pendingAction, students]);

  const handleTogglePresence = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, isPresent: !s.isPresent } : s))
    );
  };

  const handleRequestScan = (studentId: string, action: 'mark-present' | 'mark-absent') => {
    setPendingAction({
      studentId,
      action,
      scansNeeded: action === 'mark-present' ? 1 : 2,
      scansCollected: [],
    });
    setShowStudentList(false);
  };

  const handleDone = () => {
    // Save attendance and close scanner
    console.log('Attendance saved:', {
      present: presentCount,
      absent: absentCount,
      scannedIds: Array.from(scannedIds),
    });
    setIsScannerOpen(false);
    setScannedIds(new Set());
    setStudents((prev) => prev.map((s) => ({ ...s, isPresent: false })));
  };

  return (
    <>
      {/* Scanner Modal */}
      <AnimatePresence>
        {isScannerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black"
          >
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setIsScannerOpen(false)}
                  className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
                <h1 className="text-lg font-bold text-white">
                  {isRTL ? 'مسح الحضور' : 'Attendance Scanner'}
                </h1>
                <div className="w-10" />
              </div>
            </div>

            {/* Scanner */}
            <EmbeddedScanner
              mode="attendance"
              scanType={scanType}
              onScan={handleScan}
              scannedIds={scannedIds}
              totalCount={students.length}
              presentCount={presentCount}
              locale={isRTL ? 'ar' : 'en'}
              instructions={
                pendingAction
                  ? pendingAction.action === 'mark-present'
                    ? isRTL
                      ? 'امسح QR الطالب لتعليمه حاضر'
                      : 'Scan student QR to mark present'
                    : isRTL
                    ? `امسح ${2 - pendingAction.scansCollected.length} طلاب غائبين`
                    : `Scan ${2 - pendingAction.scansCollected.length} absent students`
                  : isRTL
                  ? 'امسح رموز QR للطلاب لتسجيل الحضور'
                  : 'Scan student QR codes to mark attendance'
              }
              className="h-screen"
            />

            {/* Dock */}
            <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/80 to-transparent p-4">
              <div className="space-y-3">
                {/* Mode Toggle */}
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => setScanType('single')}
                    className={`px-6 py-2 rounded-full font-medium transition-all ${
                      scanType === 'single'
                        ? 'bg-white text-black'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    {isRTL ? 'فردي' : 'Single'}
                  </button>
                  <button
                    onClick={() => setScanType('multi')}
                    className={`px-6 py-2 rounded-full font-medium transition-all ${
                      scanType === 'multi'
                        ? 'bg-white text-black'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    {isRTL ? 'متعدد' : 'Multi'}
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowStudentList(true)}
                    className="flex-1 py-3 rounded-2xl bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white font-medium transition-all"
                  >
                    {isRTL ? 'قائمة الطلاب' : 'Student List'} ({presentCount}/{students.length})
                  </button>
                  <button
                    onClick={handleDone}
                    disabled={presentCount === 0}
                    className={`px-8 py-3 rounded-2xl font-bold transition-all ${
                      presentCount > 0
                        ? 'bg-green-500 hover:bg-green-600 text-white'
                        : 'bg-white/10 text-white/50 cursor-not-allowed'
                    }`}
                  >
                    <Check className="w-5 h-5 inline-block mr-1" />
                    {isRTL ? 'تم' : 'Done'}
                  </button>
                </div>
              </div>
            </div>

            {/* Student List Sheet */}
            <StudentListDock
              students={students}
              presentCount={presentCount}
              absentCount={absentCount}
              onTogglePresence={handleTogglePresence}
              onRequestScan={handleRequestScan}
              locale={isRTL ? 'ar' : 'en'}
              isOpen={showStudentList}
              onClose={() => setShowStudentList(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container mx-auto p-6 space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isRTL ? 'إدارة الحضور' : 'Attendance Management'}
            </h1>
            <p className="text-muted-foreground">
              {isRTL 
                ? 'تتبع وإدارة حضور الطلاب' 
                : 'Track and manage student attendance'}
            </p>
          </div>
          
          {/* Quick Scan Button */}
          <Button 
            size="default" 
            onClick={startAttendanceScanning}
            className="gap-2 h-12 px-6"
          >
            <QrCode className="h-5 w-5" />
            {isRTL ? 'بدء المسح' : 'Start Scanning'}
          </Button>
        </div>

      {/* Main Content */}
      <div className="space-y-4">
        {/* Tab Navigation */}
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setActiveTab('today')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'today'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {isRTL ? 'اليوم' : 'Today'}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'history'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {isRTL ? 'السجل' : 'History'}
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'reports'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {isRTL ? 'التقارير' : 'Reports'}
          </button>
        </div>

        {/* Today's Attendance */}
        {activeTab === 'today' && (
          <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Scan Attendance Card */}
            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={startAttendanceScanning}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/20">
                    <QrCode className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <CardTitle>{isRTL ? 'مسح الحضور' : 'Scan Attendance'}</CardTitle>
                    <CardDescription>
                      {isRTL 
                        ? 'استخدم الماسح لتسجيل حضور الطلاب' 
                        : 'Use scanner to record student attendance'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button className="w-full gap-2 h-12" size="default">
                  <UserCheck className="h-5 w-5" />
                  {isRTL ? 'فتح الماسح' : 'Open Scanner'}
                </Button>
              </CardContent>
            </Card>

            {/* Manual Entry Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/20">
                    <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle>{isRTL ? 'إدخال يدوي' : 'Manual Entry'}</CardTitle>
                    <CardDescription>
                      {isRTL 
                        ? 'تسجيل الحضور يدوياً' 
                        : 'Record attendance manually'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full h-12" size="default" disabled>
                  {isRTL ? 'قريباً' : 'Coming Soon'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Today's Summary */}
          <Card>
            <CardHeader>
              <CardTitle>{isRTL ? 'ملخص اليوم' : "Today's Summary"}</CardTitle>
              <CardDescription>
                {isRTL 
                  ? 'نظرة عامة على حضور اليوم' 
                  : 'Overview of today\'s attendance'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-48 text-muted-foreground">
                {isRTL 
                  ? 'لا توجد بيانات حضور لليوم' 
                  : 'No attendance data for today yet'}
              </div>
            </CardContent>
          </Card>
        </div>
        )}

        {/* Attendance History */}
        {activeTab === 'history' && (
          <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <History className="h-5 w-5" />
                <div>
                  <CardTitle>{isRTL ? 'سجل الحضور' : 'Attendance History'}</CardTitle>
                  <CardDescription>
                    {isRTL 
                      ? 'عرض سجل الحضور السابق' 
                      : 'View past attendance records'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                {isRTL 
                  ? 'سيتم إضافة قائمة السجلات هنا' 
                  : 'Attendance history list will be added here'}
              </div>
            </CardContent>
          </Card>
        </div>
        )}

        {/* Attendance Reports */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5" />
                <div>
                  <CardTitle>{isRTL ? 'تقارير الحضور' : 'Attendance Reports'}</CardTitle>
                  <CardDescription>
                    {isRTL 
                      ? 'إنشاء وعرض تقارير الحضور' 
                      : 'Generate and view attendance reports'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                {isRTL 
                  ? 'سيتم إضافة مولد التقارير هنا' 
                  : 'Report generator will be added here'}
              </div>
            </CardContent>
          </Card>
        </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isRTL ? 'الحضور اليوم' : 'Present Today'}
            </CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">--</div>
            <p className="text-xs text-muted-foreground">
              {isRTL ? 'من إجمالي الطلاب' : 'of total students'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isRTL ? 'الغياب اليوم' : 'Absent Today'}
            </CardTitle>
            <UserCheck className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">--</div>
            <p className="text-xs text-muted-foreground">
              {isRTL ? 'طالب غائب' : 'students absent'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isRTL ? 'نسبة الحضور' : 'Attendance Rate'}
            </CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">--%</div>
            <p className="text-xs text-muted-foreground">
              {isRTL ? 'لهذا الأسبوع' : 'this week'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
    </>
  );
}
