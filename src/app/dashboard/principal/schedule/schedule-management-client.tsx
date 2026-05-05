'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  Users,
  Settings,
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ScheduleManagementClientProps {
  schoolId: string;
  userId: string;
  userRole: string;
  userName: string;
  userNameAr: string;
}

export function ScheduleManagementClient({
  const { t, language } = useLanguage();
  schoolId,
  userId,
  userRole,
  userName,
  userNameAr,
}: ScheduleManagementClientProps) {
  const router = useRouter();
  const { t, language } = useTranslation();
  const queryClient = useQueryClient();

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingOverride, setEditingOverride] = useState<any>(null);

  // Fetch school day overrides
  const { data: overrides = [], isLoading } = useQuery({
    queryKey: ['school-day-overrides', schoolId, selectedDate],
    queryFn: async () => {
      const startDate = new Date(selectedDate);
      startDate.setDate(startDate.getDate() - 15);
      const endDate = new Date(selectedDate);
      endDate.setDate(endDate.getDate() + 15);

      const response = await fetch(
        `/api/leadership/schedule/overrides?start_date=${startDate.toISOString().split('T')[0]}&end_date=${endDate.toISOString().split('T')[0]}`
      );
      if (!response.ok) throw new Error('Failed to fetch overrides');
      return response.json();
    },
  });

  // Create override mutation
  const createOverrideMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/leadership/schedule/overrides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create override');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-day-overrides'] });
      setShowCreateModal(false);
    },
  });

  // Delete override mutation
  const deleteOverrideMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/leadership/schedule/overrides?id=${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete override');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['school-day-overrides'] });
    },
  });

  const dayTypes = [
    { value: 'normal', labelEn: 'Normal Day', labelAr: 'يوم عادي' },
    { value: 'full_holiday', labelEn: 'Full Holiday', labelAr: 'عطلة كاملة' },
    { value: 'short_day', labelEn: 'Short Day', labelAr: 'يوم قصير' },
    { value: 'custom_end_time', labelEn: 'Custom End Time', labelAr: 'وقت نهاية مخصص' },
    { value: 'template', labelEn: 'Custom Template', labelAr: 'قالب مخصص' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {language === 'ar' ? 'إدارة الجدول المدرسي' : 'School Schedule Management'}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  {language === 'ar'
                    ? 'إعداد الأيام الخاصة وتبديل الحصص'
                    : 'Configure special days and period changes'}
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'إضافة يوم خاص' : 'Add Special Day'}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar View */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-900">
                  {language === 'ar' ? 'التقويم' : 'Calendar'}
                </h2>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Overrides List */}
              <div className="space-y-3">
                {isLoading ? (
                  <div className="text-center py-8 text-slate-500">
                    {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
                  </div>
                ) : overrides.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    {language === 'ar'
                      ? 'لا توجد أيام خاصة محددة'
                      : 'No special days configured'}
                  </div>
                ) : (
                  overrides.map((override: any) => {
                    const dayType = dayTypes.find((dt) => dt.value === override.day_type);
                    return (
                      <motion.div
                        key={override.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {new Date(override.date).toLocaleDateString(
                                language === 'ar' ? 'ar-SA' : 'en-US',
                                { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
                              )}
                            </p>
                            <p className="text-sm text-slate-600">
                              {language === 'ar' ? dayType?.labelAr : dayType?.labelEn}
                            </p>
                            {override.reason && (
                              <p className="text-xs text-slate-500 mt-1">{override.reason}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingOverride(override)}
                            className="p-2 hover:bg-white rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4 text-slate-600" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(language === 'ar' ? 'هل أنت متأكد؟' : 'Are you sure?')) {
                                deleteOverrideMutation.mutate(override.id);
                              }
                            }}
                            disabled={deleteOverrideMutation.isPending}
                            className="p-2 hover:bg-white rounded-lg transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900 mb-4">
                {language === 'ar' ? 'إجراءات سريعة' : 'Quick Actions'}
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/dashboard/schedule/teachers')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                >
                  <Users className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="font-medium text-slate-900 text-sm">
                      {language === 'ar' ? 'جداول المعلمين' : 'Teacher Schedules'}
                    </p>
                    <p className="text-xs text-slate-600">
                      {language === 'ar' ? 'عرض ومقارنة' : 'View and compare'}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => router.push('/dashboard/schedule/templates')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                >
                  <Settings className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-slate-900 text-sm">
                      {language === 'ar' ? 'القوالب الجاهزة' : 'Schedule Templates'}
                    </p>
                    <p className="text-xs text-slate-600">
                      {language === 'ar' ? 'إدارة القوالب' : 'Manage templates'}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => router.push('/dashboard/schedule/audit')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                >
                  <Clock className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-slate-900 text-sm">
                      {language === 'ar' ? 'سجل التغييرات' : 'Change History'}
                    </p>
                    <p className="text-xs text-slate-600">
                      {language === 'ar' ? 'عرض السجل' : 'View audit log'}
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-6 border border-purple-100">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm mb-1">
                    {language === 'ar' ? 'ملاحظة هامة' : 'Important Note'}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {language === 'ar'
                      ? 'التغييرات على الجدول تؤثر على الحضور والخروج والإحالات. تأكد من إبلاغ المعلمين.'
                      : 'Schedule changes affect attendance, exits, and referrals. Ensure teachers are notified.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Modal - Simplified for now */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900">
                {language === 'ar' ? 'إضافة يوم خاص' : 'Add Special Day'}
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                createOverrideMutation.mutate({
                  date: formData.get('date'),
                  day_type: formData.get('day_type'),
                  reason: formData.get('reason'),
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {language === 'ar' ? 'التاريخ' : 'Date'}
                </label>
                <input
                  type="date"
                  name="date"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {language === 'ar' ? 'نوع اليوم' : 'Day Type'}
                </label>
                <select
                  name="day_type"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {dayTypes.map((dt) => (
                    <option key={dt.value} value={dt.value}>
                      {language === 'ar' ? dt.labelAr : dt.labelEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {language === 'ar' ? 'السبب' : 'Reason'}
                </label>
                <textarea
                  name="reason"
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  placeholder={language === 'ar' ? 'اختياري' : 'Optional'}
                />
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  variant="outline"
                  className="flex-1"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  disabled={createOverrideMutation.isPending}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {createOverrideMutation.isPending
                    ? language === 'ar'
                      ? 'جاري الحفظ...'
                      : 'Saving...'
                    : language === 'ar'
                    ? 'حفظ'
                    : 'Save'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
