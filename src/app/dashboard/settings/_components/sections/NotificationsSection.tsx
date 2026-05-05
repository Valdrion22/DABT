"use client";

import { useState } from "react";
import { Bell, Check, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";

interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function Toggle({ label, description, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="flex-1">
        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
          {label}
        </div>
        {description && (
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {description}
          </div>
        )}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`
          relative w-12 h-7 rounded-full transition-colors duration-200 flex-shrink-0
          ${checked ? "bg-purple-600" : "bg-zinc-300 dark:bg-zinc-700"}
        `}
      >
        <motion.div
          className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-sm"
          animate={{ x: checked ? 26 : 4 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}

export function NotificationsSection() {
  const [settings, setSettings] = useState({
    alertExitOvertime: true,
    alertExitCritical: true,
    alertExitAdminEscalate: false,
    alertBehaviorThreshold: true,
    alertSessionSummary: true,
    alertPushMobile: true,
    thresholdWarn: 5,
    thresholdCritical: 15,
    thresholdEscalate: 30,
    thresholdBehaviorCount: 3,
    thresholdBehaviorDays: 7,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateThresholds = () => {
    if (settings.thresholdWarn >= settings.thresholdCritical || 
        settings.thresholdCritical >= settings.thresholdEscalate) {
      setValidationError("يجب أن تكون العتبات بترتيب تصاعدي: تحذير < حرج < تصعيد");
      return false;
    }
    setValidationError('');
    return true;
  };

  const handleSave = async () => {
    if (!validateThresholds()) {
      return;
    }

    setIsSaving(true);
    try {
      // Save notification settings
      // await settingsService.saveNotificationSettings(settings);
      console.log('Saving notification settings:', settings);
      // Show success message
    } catch (error) {
      console.error('Error saving notification settings:', error);
      // Show error message
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <SettingsSectionShell
        icon={<Bell className="w-5 h-5" />}
        title="التنبيهات والإشعارات"
        description="إدارة التنبيهات والعتبات والإشعارات"
      >
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          <div className="h-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        </div>
      </SettingsSectionShell>
    );
  }

  return (
    <SettingsSectionShell
      icon={<Bell className="w-5 h-5" />}
      title="التنبيهات والإشعارات"
      description="إدارة التنبيهات والعتبات والإشعارات"
    >
      <div className="space-y-8">
        {/* Alert toggles */}
        <div>
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            التنبيهات
          </h3>
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            <Toggle
              label="تنبيه تجاوز وقت الخروج"
              description="تنبيه عند تجاوز الطالب الوقت المتوقع للعودة"
              checked={settings.alertExitOvertime}
              onChange={(checked) =>
                setSettings({ ...settings, alertExitOvertime: checked })
              }
            />
            <Toggle
              label="تنبيه التجاوز الحرج (+15 دقيقة)"
              description="تنبيه عند تجاوز الطالب 15 دقيقة إضافية"
              checked={settings.alertExitCritical}
              onChange={(checked) =>
                setSettings({ ...settings, alertExitCritical: checked })
              }
            />
            <Toggle
              label="التصعيد التلقائي للإدارة"
              description="إرسال تنبيه تلقائي للإدارة عند التجاوز الطويل"
              checked={settings.alertExitAdminEscalate}
              onChange={(checked) =>
                setSettings({ ...settings, alertExitAdminEscalate: checked })
              }
            />
            <Toggle
              label="تذكير تصعيد السلوك"
              description="تنبيه عند وصول الطالب لعتبة المخالفات"
              checked={settings.alertBehaviorThreshold}
              onChange={(checked) =>
                setSettings({ ...settings, alertBehaviorThreshold: checked })
              }
            />
            <Toggle
              label="ملخص الجلسة عند الانتهاء"
              description="عرض ملخص الحضور والغياب عند إنهاء الحصة"
              checked={settings.alertSessionSummary}
              onChange={(checked) =>
                setSettings({ ...settings, alertSessionSummary: checked })
              }
            />
            <Toggle
              label="الإشعارات الفورية (الجوال)"
              description="تلقي إشعارات فورية على الجوال"
              checked={settings.alertPushMobile}
              onChange={(checked) =>
                setSettings({ ...settings, alertPushMobile: checked })
              }
            />
          </div>
        </div>

        {/* Thresholds */}
        <div>
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-4">
            العتبات
          </h3>

          {validationError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-red-700 dark:text-red-300">
                {validationError}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                تحذير عند
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={settings.thresholdWarn}
                  onChange={(e) => {
                    setSettings({
                      ...settings,
                      thresholdWarn: parseInt(e.target.value) || 1,
                    });
                    setValidationError('');
                  }}
                  className="flex-1 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  دقيقة
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                حرج عند
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={settings.thresholdCritical}
                  onChange={(e) => {
                    setSettings({
                      ...settings,
                      thresholdCritical: parseInt(e.target.value) || 1,
                    });
                    setValidationError('');
                  }}
                  className="flex-1 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  دقيقة
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                تصعيد للإدارة عند
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={settings.thresholdEscalate}
                  onChange={(e) => {
                    setSettings({
                      ...settings,
                      thresholdEscalate: parseInt(e.target.value) || 1,
                    });
                    setValidationError('');
                  }}
                  className="flex-1 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  دقيقة
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                عتبة المخالفات
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={settings.thresholdBehaviorCount}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      thresholdBehaviorCount: parseInt(e.target.value) || 1,
                    })
                  }
                  className="flex-1 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  مخالفة
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <motion.button
            onClick={handleSave}
            disabled={isSaving || !!validationError}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium rounded-xl transition-colors flex items-center gap-2"
            whileTap={{ scale: 0.98 }}
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                حفظ الإعدادات
              </>
            )}
          </motion.button>
        </div>
      </div>
    </SettingsSectionShell>
  );
}
