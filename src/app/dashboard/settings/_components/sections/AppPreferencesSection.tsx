"use client";

import { useState } from "react";
import { Settings, Check } from "lucide-react";
import { motion } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
        {label}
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

export function AppPreferencesSection() {
  const [preferences, setPreferences] = useState({
    language: "ar",
    theme: "system",
    defaultExitDuration: 10,
    sessionAutoEnd: 0,
    confirmEndSession: true,
    scanSound: true,
    showStudentPhoto: true,
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
  };

  return (
    <SettingsSectionShell
      icon={<Settings className="w-5 h-5" />}
      title="تفضيلات التطبيق"
      description="تخصيص تجربة استخدام التطبيق"
    >
      <div className="space-y-8">
        {/* Language */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
            لغة الواجهة
          </label>
          <select
            value={preferences.language}
            onChange={(e) =>
              setPreferences({ ...preferences, language: e.target.value })
            }
            className="w-full md:w-96 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          >
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </div>

        {/* Theme */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
            المظهر
          </label>
          <select
            value={preferences.theme}
            onChange={(e) =>
              setPreferences({ ...preferences, theme: e.target.value })
            }
            className="w-full md:w-96 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          >
            <option value="system">تلقائي (حسب النظام)</option>
            <option value="light">فاتح</option>
            <option value="dark">داكن</option>
          </select>
        </div>

        {/* Default exit duration */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
            مدة الخروج الافتراضية
          </label>
          <select
            value={preferences.defaultExitDuration}
            onChange={(e) =>
              setPreferences({
                ...preferences,
                defaultExitDuration: parseInt(e.target.value),
              })
            }
            className="w-full md:w-96 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          >
            <option value="5">5 دقائق</option>
            <option value="10">10 دقائق</option>
            <option value="15">15 دقيقة</option>
            <option value="20">20 دقيقة</option>
            <option value="30">30 دقيقة</option>
          </select>
        </div>

        {/* Session auto-end */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
            إنهاء الجلسة تلقائياً
          </label>
          <select
            value={preferences.sessionAutoEnd}
            onChange={(e) =>
              setPreferences({
                ...preferences,
                sessionAutoEnd: parseInt(e.target.value),
              })
            }
            className="w-full md:w-96 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          >
            <option value="0">معطل</option>
            <option value="45">بعد 45 دقيقة</option>
            <option value="50">بعد 50 دقيقة</option>
            <option value="60">بعد 60 دقيقة</option>
          </select>
        </div>

        {/* Toggles */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-4">
            خيارات إضافية
          </h3>
          <div className="space-y-1">
            <Toggle
              label="طلب تأكيد قبل إنهاء الجلسة"
              checked={preferences.confirmEndSession}
              onChange={(checked) =>
                setPreferences({ ...preferences, confirmEndSession: checked })
              }
            />
            <Toggle
              label="صوت عند مسح رمز QR"
              checked={preferences.scanSound}
              onChange={(checked) =>
                setPreferences({ ...preferences, scanSound: checked })
              }
            />
            <Toggle
              label="عرض صورة الطالب عند المسح"
              checked={preferences.showStudentPhoto}
              onChange={(checked) =>
                setPreferences({ ...preferences, showStudentPhoto: checked })
              }
            />
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <motion.button
            onClick={handleSave}
            disabled={isSaving}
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
                حفظ التفضيلات
              </>
            )}
          </motion.button>
        </div>
      </div>
    </SettingsSectionShell>
  );
}
