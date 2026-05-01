'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { HEALTH_CARD_TEMPLATES, calculateExpiryDate } from '@/lib/health-cards/templates';
import { Heart, X } from 'lucide-react';
import { motion } from 'framer-motion';

interface HealthCardCreateDialogProps {
  studentId: number;
  schoolId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function HealthCardCreateDialog({
  studentId,
  schoolId,
  isOpen,
  onClose,
}: HealthCardCreateDialogProps) {
  const { language } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const createMutation = useMutation({
    mutationFn: async (templateId: string) => {
      const template = HEALTH_CARD_TEMPLATES.find(t => t.id === templateId);
      if (!template) throw new Error('Template not found');

      const expiresAt = calculateExpiryDate(template.card_type);

      const response = await fetch('/api/student-affairs/health-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: studentId,
          school_id: schoolId,
          condition_type: template.id,
          card_type: template.card_type,
          template_key: template.id,
          duration_type: template.card_type,
          ...template.default_permissions,
          expires_at: expiresAt,
          notes,
          is_active: true,
        }),
      });

      if (!response.ok) throw new Error('Failed to create health card');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-cards'] });
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      onClose();
      setSelectedTemplate(null);
      setNotes('');
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-2xl">
            <Heart className="w-6 h-6 text-rose-600" />
            {language === 'ar' ? 'إنشاء بطاقة صحية' : 'Create Health Card'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HEALTH_CARD_TEMPLATES.filter(t => t.id !== 'other').map((template, index) => (
              <motion.button
                key={template.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedTemplate(template.id)}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  selectedTemplate === template.id
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-slate-200 hover:border-purple-300'
                }`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ backgroundColor: `${template.color}20` }}
                  >
                    {template.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800">
                      {language === 'ar' ? template.name_ar : template.name_en}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      {language === 'ar' ? template.description_ar : template.description_en}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  {template.default_permissions.extra_time_minutes > 0 && (
                    <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold">
                      +{template.default_permissions.extra_time_minutes} {language === 'ar' ? 'دقيقة' : 'min'}
                    </span>
                  )}
                  {template.default_permissions.min_exit_duration_minutes && (
                    <span className="px-2 py-1 rounded-full bg-purple-100 text-purple-700 font-semibold">
                      {language === 'ar' ? 'حد أدنى' : 'Min'} {template.default_permissions.min_exit_duration_minutes}
                    </span>
                  )}
                  {!template.default_permissions.requires_scan_return && (
                    <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 font-semibold">
                      {language === 'ar' ? 'بدون مسح' : 'No scan'}
                    </span>
                  )}
                </div>
              </motion.button>
            ))}
          </div>

          {selectedTemplate && (
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">
                {language === 'ar' ? 'ملاحظات (اختياري)' : 'Notes (optional)'}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={language === 'ar' ? 'أضف ملاحظات...' : 'Add notes...'}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none min-h-[100px]"
              />
            </div>
          )}

          <div className="flex gap-3">
            <Button
              onClick={() => selectedTemplate && createMutation.mutate(selectedTemplate)}
              disabled={!selectedTemplate || createMutation.isPending}
              className="flex-1 bg-purple-600 hover:bg-purple-700"
            >
              {createMutation.isPending
                ? (language === 'ar' ? 'جاري الإنشاء...' : 'Creating...')
                : (language === 'ar' ? 'إنشاء البطاقة' : 'Create Card')}
            </Button>
            <Button variant="outline" onClick={onClose}>
              <X className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
