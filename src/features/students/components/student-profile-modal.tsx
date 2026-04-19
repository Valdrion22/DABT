'use client';

import { X, Printer,  Clock, AlertTriangle, Award, TrendingUp, MapPin, User } from 'lucide-react';
import { useRef,  useEffect, useState, useCallback } from 'react';
import { apiService } from '@/lib/services/api.service';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];
type BehaviorIncident = Database['public']['Tables']['behavior_incidents']['Row'];
type ScanEvent = Database['public']['Tables']['scan_events']['Row'];
type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];

interface StudentProfileModalProps {
  student: Student;
  onClose: () => void;
}

export function StudentProfileModal({ student, onClose }: StudentProfileModalProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [incidents, setIncidents] = useState<BehaviorIncident[]>([]);
  const [scanEvents, setScanEvents] = useState<ScanEvent[]>([]);
  const [exitRequests, setExitRequests] = useState<ExitRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartY, setDragStartY] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);

  // Handle drag to close on mobile
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    setDragStartY(touch.clientY);
    setIsDragging(true);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const offset = Math.max(0, touch.clientY - dragStartY);
    setDragOffset(offset);
  }, [isDragging, dragStartY]);

  const handleTouchEnd = useCallback(() => {
    if (dragOffset > 150) {
      onClose();
    }
    setIsDragging(false);
    setDragOffset(0);
    setDragStartY(0);
  }, [dragOffset, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Fetch student's related data using proper data provider
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [incidentsData, scansData, exitsData] = await Promise.all([
          apiService.getBehaviorIncidents(student.id),
          apiService.getStudentScanHistory(student.id, 10),
          apiService.getExitRequests(String(student.school_id)),
        ]);

        if (!cancelled) {
          setIncidents(incidentsData as any);
          setScanEvents(scansData as any);
          setExitRequests(exitsData.filter((e) => e.student_id === student.id) as any);
        }
      } catch (error) {
        console.error('Failed to fetch student profile data:', error);
        if (!cancelled) {
          setIncidents([]);
          setScanEvents([]);
          setExitRequests([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [student.school_id, student.id]);

  const riskLevel = student.risk_score < 0.3 ? 'low' : student.risk_score < 0.6 ? 'medium' : 'high';
  
  const riskConfig = {
    low: {
      bg: 'from-emerald-50 to-green-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      icon: Award,
      label: 'Low Risk',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-700'
    },
    medium: {
      bg: 'from-amber-50 to-orange-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      icon: TrendingUp,
      label: 'Medium Risk',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-700'
    },
    high: {
      bg: 'from-rose-50 to-red-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      icon: AlertTriangle,
      label: 'High Risk',
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-700'
    }
  };

  const config = riskConfig[riskLevel];
  const _Icon = config.icon;

  // Get initials
  const initials = student.full_name_en
    ?.split(' ')
    .slice(0, 2)
    .map((n: string) => n[0])
    .join('')
    .toUpperCase() || 'ST';

  // Handle print with A4 optimization
  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html dir="rtl">
        <head>
          <title>Student Profile - ${student.full_name_en}</title>
          <meta charset="UTF-8">
          <style>
            @page {
              size: A4;
              margin: 15mm 20mm;
            }
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Segoe UI Arabic', 'Traditional Arabic', sans-serif;
              color: #1e293b;
              line-height: 1.6;
              direction: rtl;
              font-size: 11pt;
            }
            .print-header {
              border-bottom: 3px solid #6366f1;
              padding-bottom: 15px;
              margin-bottom: 25px;
              text-align: center;
            }
            .print-header h1 {
              font-size: 24pt;
              color: #1e293b;
              margin-bottom: 6px;
              font-weight: 800;
            }
            .print-header h2 {
              font-size: 16pt;
              color: #64748b;
              margin-top: 6px;
              font-weight: 600;
            }
            .print-header p {
              color: #64748b;
              font-size: 10pt;
              margin-top: 8px;
            }
            .section {
              margin-bottom: 25px;
              page-break-inside: avoid;
            }
            .section-title {
              font-size: 14pt;
              font-weight: 700;
              color: #6366f1;
              margin-bottom: 12px;
              padding-bottom: 8px;
              border-bottom: 2px solid #e2e8f0;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 12px;
              margin-bottom: 12px;
            }
            .info-item {
              padding: 12px;
              background: #f8fafc;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            .info-label {
              font-size: 9pt;
              color: #64748b;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-bottom: 5px;
            }
            .info-value {
              font-size: 11pt;
              color: #1e293b;
              font-weight: 600;
            }
            .risk-badge {
              display: inline-block;
              padding: 6px 12px;
              border-radius: 6px;
              font-size: 10pt;
              font-weight: 700;
            }
            .risk-low { background: #dcfce7; color: #15803d; }
            .risk-medium { background: #fef3c7; color: #b45309; }
            .risk-high { background: #fee2e2; color: #b91c1c; }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              background: white;
              border: 1px solid #e2e8f0;
              border-radius: 6px;
              overflow: hidden;
              font-size: 10pt;
            }
            th, td {
              padding: 10px 12px;
              text-align: right;
              border-bottom: 1px solid #e2e8f0;
            }
            th {
              background: #f8fafc;
              font-weight: 700;
              color: #475569;
              border-bottom: 2px solid #e2e8f0;
              font-size: 9pt;
            }
            tr:last-child td {
              border-bottom: none;
            }
            .no-data {
              padding: 20px;
              text-align: center;
              color: #94a3b8;
              background: #f8fafc;
              border-radius: 6px;
              font-size: 10pt;
              border: 1px dashed #cbd5e1;
            }
            .page-break {
              page-break-before: always;
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        style={{ opacity: isDragging ? Math.max(0.4 - dragOffset / 1000, 0) : 0.4 }}
      />
      
      {/* Bottom Sheet */}
      <div
        ref={sheetRef}
        className="relative w-full h-[95vh] sm:h-auto sm:max-w-5xl bg-white sm:rounded-3xl shadow-2xl flex flex-col sm:max-h-[90vh] overflow-hidden transition-transform"
        style={{
          transform: `translateY(${dragOffset}px)`,
          borderTopLeftRadius: '28px',
          borderTopRightRadius: '28px',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Drag Handle (Mobile Only) */}
        <div className="sm:hidden flex justify-center pt-3 pb-2 bg-white sticky top-0 z-10">
          <div className="w-10 h-1 bg-slate-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 sm:p-6 border-b border-slate-200/80 bg-white sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${config.bg} flex items-center justify-center shadow-lg ring-2 ring-white border ${config.border}`}>
              <span className={`text-xl sm:text-2xl font-bold ${config.text} tracking-tight`}>{initials}</span>
              <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 sm:w-5 sm:h-5 ${riskLevel === 'low' ? 'bg-emerald-500' : riskLevel === 'medium' ? 'bg-amber-500' : 'bg-rose-500'} rounded-full border-2 border-white shadow-sm`}></div>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">Student Profile</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 hidden sm:block">Comprehensive overview</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg shadow-indigo-500/25"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden md:inline">Print</span>
            </button>
            <button
              onClick={handlePrint}
              className="sm:hidden w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain bg-slate-50">
          <div className="p-4 sm:p-6" ref={printRef}>
            {/* Print Header (hidden on screen) */}
            <div className="print-header print-only" style={{ display: 'none' }}>
              <h1>تقرير ملف الطالب</h1>
              <h2>Student Profile Report</h2>
              <p>تاريخ الإصدار: {new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p>Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            {/* Basic Information */}
            <div className="mb-6 sm:mb-8 section">
              <h3 className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 pb-3 sm:pb-4 border-b border-slate-200/70 section-title">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                  <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="text-sm sm:text-base">المعلومات الأساسية / Basic Information</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 info-grid">
                <div className="group p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/60 hover:border-indigo-200 transition-all duration-200 hover:shadow-md hover:shadow-indigo-500/5 info-item">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-indigo-400"></div>
                    <span className="text-[10px] sm:text-xs">الاسم الكامل (عربي) / Full Name (Arabic)</span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900 info-value" dir="rtl">{student.full_name_ar}</div>
                </div>
                <div className="group p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/60 hover:border-indigo-200 transition-all duration-200 hover:shadow-md hover:shadow-indigo-500/5 info-item">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-indigo-400"></div>
                    <span className="text-[10px] sm:text-xs">الاسم الكامل (إنجليزي) / Full Name (English)</span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900 info-value">{student.full_name_en}</div>
                </div>
                <div className="group p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/60 hover:border-indigo-200 transition-all duration-200 hover:shadow-md hover:shadow-indigo-500/5 info-item">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-indigo-400"></div>
                    <span className="text-[10px] sm:text-xs">الصف / Grade</span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900 info-value">الصف {student.grade}</div>
                </div>
                <div className="group p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/60 hover:border-indigo-200 transition-all duration-200 hover:shadow-md hover:shadow-indigo-500/5 info-item">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-indigo-400"></div>
                    <span className="text-[10px] sm:text-xs">الشعبة / Section</span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900 info-value">الشعبة {student.section}</div>
                </div>
                <div className="group p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/60 hover:border-indigo-200 transition-all duration-200 hover:shadow-md hover:shadow-indigo-500/5 info-item">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-indigo-400"></div>
                    <span className="text-[10px] sm:text-xs">الجنس / Gender</span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900 info-value">{student.gender === 'male' ? 'ذكر / Male' : 'أنثى / Female'}</div>
                </div>
                <div className={`group p-4 sm:p-5 bg-gradient-to-br ${config.bg} rounded-xl sm:rounded-2xl border ${config.border}/60 transition-all duration-200 hover:shadow-md info-item`}>
                  <div className={`text-xs font-semibold ${config.text} opacity-80 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label`}>
                    <div className={`w-1 h-1 rounded-full ${riskLevel === 'low' ? 'bg-emerald-500' : riskLevel === 'medium' ? 'bg-amber-500' : 'bg-rose-500'}`}></div>
                    <span className="text-[10px] sm:text-xs">مستوى المخاطر / Risk Level</span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900 info-value">
                    <span className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold ${riskLevel === 'low' ? 'bg-emerald-500' : riskLevel === 'medium' ? 'bg-amber-500' : 'bg-rose-500'} text-white shadow-sm risk-badge risk-${riskLevel}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="hidden sm:block">
                        {riskLevel === 'low' ? <path d="M20 6 9 17l-5-5"></path> : riskLevel === 'medium' ? <><path d="M12 9v4"></path><path d="M12 17h.01"></path></> : <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></>}
                      </svg>
                      {riskLevel === 'low' ? 'منخفض' : riskLevel === 'medium' ? 'متوسط' : 'عالي'} / {config.label} - {Math.round(student.risk_score * 100)}%
                    </span>
                  </div>
                </div>
              </div>
              {student.risk_explanation_ar && (
                <div className="mt-3 sm:mt-4 p-4 sm:p-5 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl sm:rounded-2xl border-l-4 border-indigo-500 shadow-sm">
                  <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-indigo-500"></div>
                    <span className="text-[10px] sm:text-xs">شرح مستوى المخاطر / Risk Explanation</span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed info-value" dir="rtl">{student.risk_explanation_ar}</div>
                </div>
              )}
            </div>

            {/* Attendance History */}
            <div className="mb-6 sm:mb-8 section">
              <h3 className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 pb-3 sm:pb-4 border-b border-slate-200/70 section-title">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-sm">
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="text-sm sm:text-base">سجل الحضور الأخير / Recent Attendance History</span>
              </h3>
              {scanEvents.length > 0 ? (
                <div className="overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/60 shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50 border-b border-slate-200">
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">التاريخ / Date</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">الوقت / Time</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider hidden sm:table-cell">الموقع / Location</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider hidden md:table-cell">نوع البطاقة / Card Type</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {scanEvents.map((event, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900">{new Date(event.timestamp).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900">{new Date(event.timestamp).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900 hidden sm:table-cell" dir="rtl">{event.scanner_location}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900 hidden md:table-cell">{event.card_type === 'standard' ? 'عادية / Standard' : event.card_type}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="relative p-6 sm:p-8 text-center bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-xl sm:rounded-2xl border border-slate-200/60 overflow-hidden no-data">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.05),transparent)]"></div>
                  <div className="relative">
                    <Clock className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 text-slate-300 stroke-[1.5]" />
                    <p className="text-xs sm:text-sm text-slate-400 font-medium">لا توجد سجلات حضور / No attendance records found</p>
                  </div>
                </div>
              )}
            </div>

            {/* Behavior Incidents */}
            <div className="mb-6 sm:mb-8 section">
              <h3 className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 pb-3 sm:pb-4 border-b border-slate-200/70 section-title">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-sm">
                  <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="text-sm sm:text-base">الحوادث السلوكية / Behavior Incidents</span>
              </h3>
              {incidents.length > 0 ? (
                <div className="overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/60 shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50 border-b border-slate-200">
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">التاريخ / Date</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">النوع / Type</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider hidden sm:table-cell">الخطورة / Severity</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider hidden md:table-cell">الوصف / Description</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider hidden lg:table-cell">الحالة / Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {incidents.map((incident) => (
                          <tr key={incident.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900">{new Date(incident.incident_time).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900" dir="rtl">{incident.incident_type}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900 hidden sm:table-cell">{incident.severity_level.replace('level_', 'المستوى ')}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900 hidden md:table-cell" dir="rtl">{incident.details || incident.incident_type}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900 hidden lg:table-cell">{incident.resolution_status === 'pending' ? 'قيد الانتظار' : incident.resolution_status === 'resolved' ? 'تم الحل' : 'قيد المعالجة'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="relative p-6 sm:p-8 text-center bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-xl sm:rounded-2xl border border-slate-200/60 overflow-hidden no-data">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(251,191,36,0.05),transparent)]"></div>
                  <div className="relative">
                    <AlertTriangle className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 text-slate-300 stroke-[1.5]" />
                    <p className="text-xs sm:text-sm text-slate-400 font-medium">لا توجد حوادث سلوكية مسجلة / No behavior incidents recorded</p>
                  </div>
                </div>
              )}
            </div>

            {/* Exit Requests */}
            <div className="mb-6 sm:mb-8 section">
              <h3 className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 pb-3 sm:pb-4 border-b border-slate-200/70 section-title">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-sm">
                  <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="text-sm sm:text-base">سجل طلبات الخروج / Exit Request History</span>
              </h3>
              {exitRequests.length > 0 ? (
                <div className="overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/60 shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50 border-b border-slate-200">
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">التاريخ / Date</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">الوجهة / Destination</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider hidden sm:table-cell">المدة / Duration</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider hidden md:table-cell">الحالة / Status</th>
                          <th className="px-3 sm:px-5 py-3 sm:py-4 text-right text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider hidden lg:table-cell">الملاحظات / Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {exitRequests.map((request) => (
                          <tr key={request.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900">{new Date(request.requested_at).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900 capitalize">{request.destination_id}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900 hidden sm:table-cell">{request.duration_minutes} دقيقة</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900 hidden md:table-cell">{request.status === 'pending' ? 'قيد الانتظار' : request.status === 'approved' ? 'موافق عليه' : request.status === 'returned' ? 'تم العودة' : 'متأخر'}</td>
                            <td className="px-3 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm font-medium text-slate-900 hidden lg:table-cell" dir="rtl">{request.notes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="relative p-6 sm:p-8 text-center bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-xl sm:rounded-2xl border border-slate-200/60 overflow-hidden no-data">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(244,63,94,0.05),transparent)]"></div>
                  <div className="relative">
                    <MapPin className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 text-slate-300 stroke-[1.5]" />
                    <p className="text-xs sm:text-sm text-slate-400 font-medium">لا توجد طلبات خروج / No exit requests found</p>
                  </div>
                </div>
              )}
            </div>

            {/* Summary Statistics */}
            <div className="mb-6 sm:mb-8 section">
              <h3 className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-5 pb-3 sm:pb-4 border-b border-slate-200/70 section-title">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm">
                  <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="text-sm sm:text-base">إحصائيات ملخصة / Summary Statistics</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 info-grid">
                <div className="group p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/60 hover:border-blue-200 transition-all duration-200 hover:shadow-md hover:shadow-blue-500/5 info-item">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-blue-400"></div>
                    <span className="text-[10px] sm:text-xs">إجمالي سجلات الحضور / Total Attendance Records</span>
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 info-value">{scanEvents.length}</div>
                </div>
                <div className="group p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/60 hover:border-amber-200 transition-all duration-200 hover:shadow-md hover:shadow-amber-500/5 info-item">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-amber-400"></div>
                    <span className="text-[10px] sm:text-xs">الحوادث السلوكية / Behavior Incidents</span>
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 info-value">{incidents.length}</div>
                </div>
                <div className="group p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/60 hover:border-rose-200 transition-all duration-200 hover:shadow-md hover:shadow-rose-500/5 info-item">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-rose-400"></div>
                    <span className="text-[10px] sm:text-xs">طلبات الخروج / Exit Requests</span>
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 info-value">{exitRequests.length}</div>
                </div>
                <div className="group p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/60 hover:border-indigo-200 transition-all duration-200 hover:shadow-md hover:shadow-indigo-500/5 info-item">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 sm:mb-2.5 flex items-center gap-1.5 info-label">
                    <div className="w-1 h-1 rounded-full bg-indigo-400"></div>
                    <span className="text-[10px] sm:text-xs">آخر مسح / Last Scan</span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900 info-value">
                    {student.last_scan_at
                      ? new Date(student.last_scan_at).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric', year: 'numeric' })
                      : 'أبداً / Never'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
