'use client';

import { Card } from '@/components/ui/card';
import { Brain, Users, UserCheck, LogOut, AlertTriangle, FileText, Shield, Activity } from 'lucide-react';

export function SystemMapClient() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            خريطة النظام المنطقية
          </h1>
          <p className="text-lg text-slate-600">
            كيف تم بناء نظام DABT من خلال العصف الذهني والتخطيط المنطقي
          </p>
        </div>

        <div className="relative">
          {/* SVG Mind Map */}
          <svg 
            className="w-full h-auto" 
            viewBox="0 0 1200 1400" 
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Connections */}
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#64748b" />
              </marker>
            </defs>

            {/* Core to Main Features */}
            <line x1="600" y1="120" x2="300" y2="280" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="600" y1="120" x2="600" y2="280" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="600" y1="120" x2="900" y2="280" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowhead)" />

            {/* Attendance to Sub-features */}
            <line x1="300" y1="380" x2="150" y2="520" stroke="#3b82f6" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="300" y1="380" x2="300" y2="520" stroke="#3b82f6" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="300" y1="380" x2="450" y2="520" stroke="#3b82f6" strokeWidth="2" markerEnd="url(#arrowhead)" />

            {/* Exits to Sub-features */}
            <line x1="600" y1="380" x2="500" y2="520" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="600" y1="380" x2="600" y2="520" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="600" y1="380" x2="700" y2="520" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowhead)" />

            {/* Behavior to Sub-features */}
            <line x1="900" y1="380" x2="800" y2="520" stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="900" y1="380" x2="900" y2="520" stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="900" y1="380" x2="1000" y2="520" stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arrowhead)" />

            {/* Supporting Systems */}
            <line x1="300" y1="680" x2="200" y2="820" stroke="#8b5cf6" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="300" y1="680" x2="400" y2="820" stroke="#8b5cf6" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="600" y1="680" x2="600" y2="820" stroke="#8b5cf6" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="900" y1="680" x2="800" y2="820" stroke="#8b5cf6" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="900" y1="680" x2="1000" y2="820" stroke="#8b5cf6" strokeWidth="2" markerEnd="url(#arrowhead)" />

            {/* Technical Foundation */}
            <line x1="300" y1="980" x2="200" y2="1120" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="300" y1="980" x2="400" y2="1120" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="600" y1="980" x2="500" y2="1120" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="600" y1="980" x2="700" y2="1120" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="900" y1="980" x2="800" y2="1120" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />
            <line x1="900" y1="980" x2="1000" y2="1120" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />

            {/* Core Node */}
            <g>
              <circle cx="600" cy="80" r="60" fill="#1e293b" />
              <text x="600" y="75" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">نظام DABT</text>
              <text x="600" y="95" textAnchor="middle" fill="white" fontSize="11">المركز الرئيسي</text>
            </g>

            {/* Main Features */}
            <g>
              <rect x="200" y="280" width="200" height="100" rx="10" fill="#3b82f6" />
              <text x="300" y="320" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">الحضور والغياب</text>
              <text x="300" y="345" textAnchor="middle" fill="white" fontSize="12">Attendance Tracking</text>
            </g>

            <g>
              <rect x="500" y="280" width="200" height="100" rx="10" fill="#10b981" />
              <text x="600" y="320" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">إدارة الخروج</text>
              <text x="600" y="345" textAnchor="middle" fill="white" fontSize="12">Exit Management</text>
            </g>

            <g>
              <rect x="800" y="280" width="200" height="100" rx="10" fill="#f59e0b" />
              <text x="900" y="320" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">السلوك</text>
              <text x="900" y="345" textAnchor="middle" fill="white" fontSize="12">Behavior Tracking</text>
            </g>

            {/* Attendance Sub-features */}
            <g>
              <rect x="50" y="520" width="180" height="80" rx="8" fill="#60a5fa" />
              <text x="140" y="550" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">مسح QR</text>
              <text x="140" y="570" textAnchor="middle" fill="white" fontSize="10">Scanner Sessions</text>
            </g>

            <g>
              <rect x="210" y="520" width="180" height="80" rx="8" fill="#60a5fa" />
              <text x="300" y="550" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">التأخير التلقائي</text>
              <text x="300" y="570" textAnchor="middle" fill="white" fontSize="10">Auto Late Marking</text>
            </g>

            <g>
              <rect x="370" y="520" width="180" height="80" rx="8" fill="#60a5fa" />
              <text x="460" y="550" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">الملخص اليومي</text>
              <text x="460" y="570" textAnchor="middle" fill="white" fontSize="10">Daily Summary</text>
            </g>

            {/* Exit Sub-features */}
            <g>
              <rect x="410" y="520" width="180" height="80" rx="8" fill="#34d399" />
              <text x="500" y="550" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">البطاقة الصحية</text>
              <text x="500" y="570" textAnchor="middle" fill="white" fontSize="10">Health Cards</text>
            </g>

            <g>
              <rect x="510" y="520" width="180" height="80" rx="8" fill="#34d399" />
              <text x="600" y="550" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">تتبع العودة</text>
              <text x="600" y="570" textAnchor="middle" fill="white" fontSize="10">Return Tracking</text>
            </g>

            <g>
              <rect x="610" y="520" width="180" height="80" rx="8" fill="#34d399" />
              <text x="700" y="550" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">تنبيه التأخر</text>
              <text x="700" y="570" textAnchor="middle" fill="white" fontSize="10">Overdue Alerts</text>
            </g>

            {/* Behavior Sub-features */}
            <g>
              <rect x="710" y="520" width="180" height="80" rx="8" fill="#fbbf24" />
              <text x="800" y="550" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">مستويات الشدة</text>
              <text x="800" y="570" textAnchor="middle" fill="white" fontSize="10">Severity Levels</text>
            </g>

            <g>
              <rect x="810" y="520" width="180" height="80" rx="8" fill="#fbbf24" />
              <text x="900" y="550" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">إشعار الأهل</text>
              <text x="900" y="570" textAnchor="middle" fill="white" fontSize="10">Parent Notification</text>
            </g>

            <g>
              <rect x="910" y="520" width="180" height="80" rx="8" fill="#fbbf24" />
              <text x="1000" y="550" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">سجل الحوادث</text>
              <text x="1000" y="570" textAnchor="middle" fill="white" fontSize="10">Incident Queue</text>
            </g>

            {/* Supporting Systems Layer */}
            <g>
              <rect x="200" y="680" width="200" height="80" rx="10" fill="#8b5cf6" />
              <text x="300" y="715" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">الأنظمة الداعمة</text>
              <text x="300" y="735" textAnchor="middle" fill="white" fontSize="11">Supporting Systems</text>
            </g>

            <g>
              <rect x="500" y="680" width="200" height="80" rx="10" fill="#8b5cf6" />
              <text x="600" y="715" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">الأدوار والصلاحيات</text>
              <text x="600" y="735" textAnchor="middle" fill="white" fontSize="11">Roles & Permissions</text>
            </g>

            <g>
              <rect x="800" y="680" width="200" height="80" rx="10" fill="#8b5cf6" />
              <text x="900" y="715" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">التحليلات</text>
              <text x="900" y="735" textAnchor="middle" fill="white" fontSize="11">Analytics</text>
            </g>

            {/* Supporting Sub-features */}
            <g>
              <rect x="110" y="820" width="180" height="70" rx="8" fill="#a78bfa" />
              <text x="200" y="850" textAnchor="middle" fill="white" fontSize="12">Realtime Updates</text>
            </g>

            <g>
              <rect x="310" y="820" width="180" height="70" rx="8" fill="#a78bfa" />
              <text x="400" y="850" textAnchor="middle" fill="white" fontSize="12">Alert System</text>
            </g>

            <g>
              <rect x="510" y="820" width="180" height="70" rx="8" fill="#a78bfa" />
              <text x="600" y="850" textAnchor="middle" fill="white" fontSize="12">RLS Security</text>
            </g>

            <g>
              <rect x="710" y="820" width="180" height="70" rx="8" fill="#a78bfa" />
              <text x="800" y="850" textAnchor="middle" fill="white" fontSize="12">Audit Trail</text>
            </g>

            <g>
              <rect x="910" y="820" width="180" height="70" rx="8" fill="#a78bfa" />
              <text x="1000" y="850" textAnchor="middle" fill="white" fontSize="12">Risk Scoring</text>
            </g>

            {/* Technical Foundation Layer */}
            <g>
              <rect x="200" y="980" width="200" height="80" rx="10" fill="#ec4899" />
              <text x="300" y="1015" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">البنية التقنية</text>
              <text x="300" y="1035" textAnchor="middle" fill="white" fontSize="11">Technical Stack</text>
            </g>

            <g>
              <rect x="500" y="980" width="200" height="80" rx="10" fill="#ec4899" />
              <text x="600" y="1015" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">قاعدة البيانات</text>
              <text x="600" y="1035" textAnchor="middle" fill="white" fontSize="11">Database Layer</text>
            </g>

            <g>
              <rect x="800" y="980" width="200" height="80" rx="10" fill="#ec4899" />
              <text x="900" y="1015" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">المصادقة</text>
              <text x="900" y="1035" textAnchor="middle" fill="white" fontSize="11">Authentication</text>
            </g>

            {/* Technical Sub-features */}
            <g>
              <rect x="110" y="1120" width="180" height="70" rx="8" fill="#f472b6" />
              <text x="200" y="1150" textAnchor="middle" fill="white" fontSize="12">Next.js 15</text>
            </g>

            <g>
              <rect x="310" y="1120" width="180" height="70" rx="8" fill="#f472b6" />
              <text x="400" y="1150" textAnchor="middle" fill="white" fontSize="12">React Query</text>
            </g>

            <g>
              <rect x="410" y="1120" width="180" height="70" rx="8" fill="#f472b6" />
              <text x="500" y="1150" textAnchor="middle" fill="white" fontSize="12">PostgreSQL</text>
            </g>

            <g>
              <rect x="610" y="1120" width="180" height="70" rx="8" fill="#f472b6" />
              <text x="700" y="1150" textAnchor="middle" fill="white" fontSize="12">Supabase</text>
            </g>

            <g>
              <rect x="710" y="1120" width="180" height="70" rx="8" fill="#f472b6" />
              <text x="800" y="1150" textAnchor="middle" fill="white" fontSize="12">JWT + RLS</text>
            </g>

            <g>
              <rect x="910" y="1120" width="180" height="70" rx="8" fill="#f472b6" />
              <text x="1000" y="1150" textAnchor="middle" fill="white" fontSize="12">Vercel Cron</text>
            </g>

            {/* Design Principles */}
            <g>
              <rect x="50" y="1250" width="280" height="120" rx="10" fill="#475569" opacity="0.9" />
              <text x="190" y="1280" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">مبادئ التصميم</text>
              <text x="190" y="1305" textAnchor="middle" fill="white" fontSize="11">• أمان البيانات أولاً</text>
              <text x="190" y="1325" textAnchor="middle" fill="white" fontSize="11">• تجربة مستخدم بسيطة</text>
              <text x="190" y="1345" textAnchor="middle" fill="white" fontSize="11">• أداء عالي</text>
            </g>

            <g>
              <rect x="360" y="1250" width="280" height="120" rx="10" fill="#475569" opacity="0.9" />
              <text x="500" y="1280" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">العصف الذهني</text>
              <text x="500" y="1305" textAnchor="middle" fill="white" fontSize="11">• احتياجات المدارس العمانية</text>
              <text x="500" y="1325" textAnchor="middle" fill="white" fontSize="11">• تكامل الأنظمة</text>
              <text x="500" y="1345" textAnchor="middle" fill="white" fontSize="11">• قابلية التوسع</text>
            </g>

            <g>
              <rect x="670" y="1250" width="280" height="120" rx="10" fill="#475569" opacity="0.9" />
              <text x="810" y="1280" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">المنطق التطويري</text>
              <text x="810" y="1305" textAnchor="middle" fill="white" fontSize="11">• بناء تدريجي</text>
              <text x="810" y="1325" textAnchor="middle" fill="white" fontSize="11">• اختبار مستمر</text>
              <text x="810" y="1345" textAnchor="middle" fill="white" fontSize="11">• تحسين دوري</text>
            </g>

            <g>
              <rect x="980" y="1250" width="180" height="120" rx="10" fill="#475569" opacity="0.9" />
              <text x="1070" y="1280" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">الهدف</text>
              <text x="1070" y="1305" textAnchor="middle" fill="white" fontSize="11">نظام شامل</text>
              <text x="1070" y="1325" textAnchor="middle" fill="white" fontSize="11">لإدارة</text>
              <text x="1070" y="1345" textAnchor="middle" fill="white" fontSize="11">المدارس</text>
            </g>
          </svg>
        </div>

        {/* Legend */}
        <Card className="mt-12 p-6 bg-white/80 backdrop-blur">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">دليل الألوان</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-blue-500" />
              <span className="text-sm">الحضور والغياب</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-green-500" />
              <span className="text-sm">إدارة الخروج</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-amber-500" />
              <span className="text-sm">السلوك</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-purple-500" />
              <span className="text-sm">الأنظمة الداعمة</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-pink-500" />
              <span className="text-sm">البنية التقنية</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-slate-600" />
              <span className="text-sm">المبادئ والأهداف</span>
            </div>
          </div>
        </Card>

        {/* Key Insights */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100">
            <Brain className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">العصف الذهني</h3>
            <p className="text-sm text-slate-700">
              تم تصميم النظام بناءً على احتياجات حقيقية للمدارس العمانية من خلال جلسات عصف ذهني مكثفة
            </p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100">
            <Activity className="w-12 h-12 text-purple-600 mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">التكامل المنطقي</h3>
            <p className="text-sm text-slate-700">
              كل ميزة مرتبطة منطقياً بالأخرى لتشكيل نظام متكامل وسلس
            </p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100">
            <Shield className="w-12 h-12 text-green-600 mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">الأمان أولاً</h3>
            <p className="text-sm text-slate-700">
              بنية تحتية آمنة مع RLS وتشفير البيانات وسجل تدقيق شامل
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
