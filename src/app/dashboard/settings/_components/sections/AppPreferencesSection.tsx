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
      <div className="text-sm font-medium text-gray-900">
        {label}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`
          relative w-12 h-7 rounded-full transition-colors duration-200 flex-shrink-0
          ${checked ? "bg-blue-600" : "bg-gray-300"}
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
          <label className="block text-sm font-medium text-gray-700 mb-3">
            لغة الواجهة
          </label>
          <select
            value={preferences.language}
            onChange={(e) =>
              setPreferences({ ...preferences, language: e.target.value })
            }
            className="w-full md:w-96 px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </div>

        {/* Theme */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            المظهر
          </label>
          <select
            value={preferences.theme}
            onChange={(e) =>
              setPreferences({ ...preferences, theme: e.target.value })
            }
            className="w-full md:w-96 px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value="system">تلقائي (حسب النظام)</option>
            <option value="light">فاتح</option>
            <option value="dark">داكن</option>
          </select>
        </div>

        {/* Default exit duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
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
            className="w-full md:w-96 px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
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
          <label className="block text-sm font-medium text-gray-700 mb-3">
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
            className="w-full md:w-96 px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value="0">معطل</option>
            <option value="45">بعد 45 دقيقة</option>
            <option value="50">بعد 50 دقيقة</option>
            <option value="60">بعد 60 دقيقة</option>
          </select>
        </div>

        {/* Toggles */}
        <div className="pt-4 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-700 mb-4">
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
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <motion.button
            onClick={handleSave}
            disabled={isSaving}
            className="px-8 py-4 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:via-blue-700 hover:to-blue-800 disabled:from-blue-300 disabled:via-blue-400 disabled:to-blue-500 text-white font-semibold rounded-2xl transition-all flex items-center gap-2 shadow-lg shadow-blue-500/30"
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.02 }}
          >
            {isSaving ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                حفظ التفضيلات
              </>
            )}
          </motion.button>
        </div>
      </div>
    </SettingsSectionShell>
  );
}
