/**
 * System Tab - Principal Dashboard
 * 
 * School-wide settings and schedule management
 * 
 * Features:
 * - Schedule template manager
 * - Schedule assignment calendar
 * - Exit rules configurator
 * - Behavior escalation editor
 * - Notification settings
 * 
 * @version 1.0.0
 */

'use client';

import { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Clock, 
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Copy, 
  Layers,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/contexts/auth-context';
import { ScheduleCalendar } from '@/components/principal/schedule/schedule-calendar';
import { BulkAssignmentModal } from '@/components/principal/schedule/bulk-assignment-modal';
import { useTranslation, useLanguage } from '@/lib/i18n-stub';

interface ScheduleTemplate {
  id: string;
  name: string;
  nameAr: string;
  periods: number;
  periodDuration: number; // minutes
  breakDuration: number; // minutes
  mainBreakDuration: number; // minutes
  isDefault: boolean;
}

interface ExitRules {
  maxDuration: number; // minutes
  maxConcurrent: number; // per class
  restrictedPeriods: number[];
  emergencyOverride: boolean;
}

interface EscalationRule {
  offense: number; // 1st, 2nd, 3rd
  action: string;
  notifyParent: boolean;
  notifyPrincipal: boolean;
}

const defaultExitRules: ExitRules = {
  maxDuration: 5,
  maxConcurrent: 3,
  restrictedPeriods: [1, 8],
  emergencyOverride: true
};

const defaultEscalationRules: EscalationRule[] = [];

interface TemplateCardProps {
  template: ScheduleTemplate;
  onEdit: (template: ScheduleTemplate) => void;
  onDuplicate: (template: ScheduleTemplate) => void;
  onDelete: (template: ScheduleTemplate) => void;
}

function TemplateCard({ template, onEdit, onDuplicate, onDelete }: TemplateCardProps) {
  const { t } = useTranslation();
  const { language } = useLanguage();
      return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {(language as string) === 'ar' ? template.nameAr : template.name}
          </h3>
          {template.isDefault && (
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
              {t('system.isDefault')}
            </span>
          )}
        </div>
        <Calendar className="w-5 h-5 text-slate-400" />
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">{t('schedule.periods')}</span>
          <span className="font-semibold text-slate-900">{template.periods}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">{t('schedule.periodDuration')}</span>
          <span className="font-semibold text-slate-900">{template.periodDuration} min</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">{t('schedule.breakDuration')}</span>
          <span className="font-semibold text-slate-900">{template.breakDuration} min</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">{t('schedule.mainBreak')}</span>
          <span className="font-semibold text-slate-900">{template.mainBreakDuration} min</span>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onEdit(template)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
        >
          <Edit className="w-4 h-4" />
          {t('system.edit')}
        </button>
        <button
          onClick={() => onDuplicate(template)}
          className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
        >
          <Copy className="w-4 h-4" />
        </button>
        {!template.isDefault && (
          <button
            onClick={() => onDelete(template)}
            className="px-3 py-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

interface SectionProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}

function Section({ title, icon: Icon, children }: SectionProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-orange-100">
          <Icon className="w-5 h-5 text-orange-600" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      </div>
      {children}
    </div>
  );
}

export const SystemTab = memo(function SystemTab() {
  const { language } = useLanguage();
  const { t } = useTranslation();
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [exitRules, setExitRules] = useState(defaultExitRules);
  const [escalationRules] = useState(defaultEscalationRules);
  const [activeTab, setActiveTab] = useState<'schedules' | 'calendar' | 'exit-rules' | 'escalation'>('schedules');
  const [showBulkAssignment, setShowBulkAssignment] = useState(false);

  // Optimized query for schedule templates with React Query
  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['schedule-templates', session?.schoolId],
    queryFn: async () => {
      if (!session?.schoolId) return [];
      
      const supabase = createClient();
      const { data, error } = await supabase
        .from('schedule_templates')
        .select('id, name_en, name_ar, total_periods, period_duration, break_duration, main_break_duration, is_default, created_at')
        .eq('school_id', session.schoolId)
        .eq('is_active', true)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching schedule templates:', error);
        throw error;
      }

      return (data || []).map((t: any) => ({
        id: `t${t.id}`,
        name: t.name_en || t.name_ar || 'Template',
        nameAr: t.name_ar || t.name_en || 'Template',
        periods: t.total_periods ?? 0,
        periodDuration: t.period_duration ?? 0,
        breakDuration: t.break_duration ?? 0,
        mainBreakDuration: t.main_break_duration ?? 0,
        isDefault: !!t.is_default
      }));
    },
    enabled: !!session?.schoolId,
    staleTime: 60000, // Cache for 1 minute
  });

  // Mutation for deleting a template
  const deleteTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      const supabase = createClient();
      const numericId = parseInt(templateId.replace('t', ''));
      
      // Type assertion to work around Supabase type inference issue
      const result = await (supabase as any)
        .from('schedule_templates')
        .update({ is_active: false })
        .eq('id', numericId)
        .eq('school_id', session?.schoolId);

      if (result.error) throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule-templates'] });
    },
  });

  const handleEditTemplate = (template: ScheduleTemplate) => {
    console.log('Edit template:', template);
    // TODO: Implement edit modal
  };

  const handleDuplicateTemplate = (template: ScheduleTemplate) => {
    console.log('Duplicate template:', template);
    // TODO: Implement duplicate functionality
  };

  const handleDeleteTemplate = (template: ScheduleTemplate) => {
    if (confirm(`${t('system.deleteConfirm')} "${template.name}"?`)) {
      deleteTemplateMutation.mutate(template.id);
    }
  };

  const handleCreateTemplate = () => {
    console.log('Create new template');
    // TODO: Implement create wizard
  };

  const handleDateSelect = (date: Date) => {
    console.log('Date selected:', date);
  };

  const handleTemplateAssign = (date: Date, templateId: number) => {
    console.log('Assign template', templateId, 'to date', date);
    // TODO: Implement API call to save assignment
  };

  const handleBulkAssignment = (data: any) => {
    console.log('Bulk assignment:', data);
    // TODO: Implement API call to save bulk assignment
  };

  // Convert templates to format expected by BulkAssignmentModal
  const bulkTemplates = templates.map(t => ({
    id: parseInt(t.id.replace('t', '')),
    name: t.name,
    nameAr: t.nameAr,
    icon: t.name === 'Normal Day' ? 'book' : t.name === 'Short Day' ? 'zap' : t.name === 'Exam Day' ? 'file' : 'party',
    color: t.name === 'Normal Day' ? 'blue' : t.name === 'Short Day' ? 'yellow' : t.name === 'Exam Day' ? 'orange' : 'purple',
    periods: t.periods,
    duration: t.periodDuration
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          {t('system.systemSettings')}
        </h1>
        <p className="text-orange-100">
          {t('system.manageSchedules')}
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('schedules')}
          className={cn(
            'px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap',
            activeTab === 'schedules'
              ? 'bg-orange-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          )}
        >
          📅 {t('system.scheduleTemplates')}
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={cn(
            'px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap',
            activeTab === 'calendar'
              ? 'bg-orange-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          )}
        >
          📆 {t('system.calendarView')}
        </button>
        <button
          onClick={() => setActiveTab('exit-rules')}
          className={cn(
            'px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap',
            activeTab === 'exit-rules'
              ? 'bg-orange-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          )}
        >
          🚪 {t('system.exitRules')}
        </button>
        <button
          onClick={() => setActiveTab('escalation')}
          className={cn(
            'px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap',
            activeTab === 'escalation'
              ? 'bg-orange-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          )}
        >
          ⚠️ {t('system.behaviorEscalation')}
        </button>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'schedules' && (
          <motion.div
            key="schedules"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <p className="text-slate-600">
                {t('system.createAndManage')}
              </p>
              <button
                onClick={handleCreateTemplate}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                {t('system.createTemplate')}
              </button>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 mx-auto mb-4 text-orange-600 animate-spin" />
                  <p className="text-slate-600 font-medium">{t('system.loadingTemplates')}</p>
                </div>
              </div>
            ) : templates.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <Calendar className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{t('system.noTemplatesFound')}</h3>
                <p className="text-slate-500 mb-4">{t('system.createFirstTemplate')}</p>
                <button
                  onClick={handleCreateTemplate}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {t('system.createTemplate')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    onEdit={handleEditTemplate}
                    onDuplicate={handleDuplicateTemplate}
                    onDelete={handleDeleteTemplate}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'calendar' && (
          <motion.div
            key="calendar"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <p className="text-slate-600">
                {t('system.clickDayToAssign')}
              </p>
              <button
                onClick={() => setShowBulkAssignment(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors"
              >
                <Layers className="w-4 h-4" />
                {t('system.bulkAssignment')}
              </button>
            </div>

            <ScheduleCalendar
              templates={bulkTemplates}
              assignments={[]}
              onDateSelect={handleDateSelect}
              onTemplateAssign={handleTemplateAssign}
            />
          </motion.div>
        )}

        {activeTab === 'exit-rules' && (
          <motion.div
            key="exit-rules"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Section title={t('system.exitRulesConfig')} icon={Clock}>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    {t('system.maxExitDuration')}
                  </label>
                  <input
                    type="number"
                    value={exitRules.maxDuration}
                    onChange={(e) => setExitRules({ ...exitRules, maxDuration: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {t('system.studentsReturnTime')}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    {t('system.maxConcurrentExits')}
                  </label>
                  <input
                    type="number"
                    value={exitRules.maxConcurrent}
                    onChange={(e) => setExitRules({ ...exitRules, maxConcurrent: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {t('system.maxStudentsOut')}
                  </p>
                </div>

                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={exitRules.emergencyOverride}
                      onChange={(e) => setExitRules({ ...exitRules, emergencyOverride: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                    />
                    <span className="text-sm font-medium text-slate-700">
                      {t('system.allowEmergencyOverride')}
                    </span>
                  </label>
                  <p className="text-xs text-slate-500 mt-1 ml-6">
                    {t('system.principalOverride')}
                  </p>
                </div>

                <button className="w-full px-4 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium transition-colors">
                  {t('system.saveExitRules')}
                </button>
              </div>
            </Section>
          </motion.div>
        )}

        {activeTab === 'escalation' && (
          <motion.div
            key="escalation"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Section title={t('system.behaviorEscalationRules')} icon={AlertTriangle}>
              <div className="space-y-4">
                {escalationRules.map((rule) => (
                  <div
                    key={rule.offense}
                    className="p-4 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-slate-900">
                          {rule.offense === 1 && t('system.firstOffense')}
                          {rule.offense === 2 && t('system.secondOffense')}
                          {rule.offense === 3 && t('system.thirdOffense')}
                        </h4>
                        <p className="text-sm text-slate-600 mt-1">
                          {t('system.action')}: <span className="font-medium">{rule.action}</span>
                        </p>
                      </div>
                      <button className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
                        <Edit className="w-4 h-4 text-slate-600" />
                      </button>
                    </div>

                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={rule.notifyParent}
                          readOnly
                          className="w-4 h-4 rounded border-slate-300 text-orange-600"
                        />
                        <span className="text-sm text-slate-700">{t('system.notifyParent')}</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={rule.notifyPrincipal}
                          readOnly
                          className="w-4 h-4 rounded border-slate-300 text-orange-600"
                        />
                        <span className="text-sm text-slate-700">{t('system.notifyPrincipal')}</span>
                      </label>
                    </div>
                  </div>
                ))}

                <button className="w-full px-4 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium transition-colors">
                  {t('system.saveEscalationRules')}
                </button>
              </div>
            </Section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk Assignment Modal */}
      <BulkAssignmentModal
        isOpen={showBulkAssignment}
        onClose={() => setShowBulkAssignment(false)}
        templates={bulkTemplates}
        onConfirm={handleBulkAssignment}
      />
    </div>
  );
});


