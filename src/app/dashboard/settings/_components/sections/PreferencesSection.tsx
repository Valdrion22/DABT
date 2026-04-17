"use client";

import { useState, useEffect } from "react";
import { Settings, Check, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";
import { useSupabaseAuth } from "@/hooks/use-supabase-auth";
import { createClient } from "@/lib/supabase/client";
import type { UserRecord } from "@/lib/types/user";

interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

function Toggle({ label, description, checked, onChange, disabled }: ToggleProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="flex-1">
        <div className="text-sm font-medium text-[#1d1d1f] dark:text-zinc-50">
          {label}
        </div>
        {description && (
          <div className="text-xs text-[#86868b] dark:text-zinc-400 mt-1">
            {description}
          </div>
        )}
      </div>
      <button
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
        className={`
          relative w-12 h-7 rounded-full transition-colors duration-200 flex-shrink-0
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
          ${checked ? "bg-[#34c759] dark:bg-purple-600" : "bg-[#e5e5ea] dark:bg-zinc-700"}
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

export function PreferencesSection() {
  const { user, loading: authLoading } = useSupabaseAuth();
  const supabase = createClient();

  const [preferences, setPreferences] = useState({
    language: "ar",
    theme: "light",
    notifications: true,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Load preferences from Supabase
  useEffect(() => {
    async function loadPreferences() {
      if (!user?.id) return;

      try {
        setIsLoading(true);

        const { data, error } = await supabase
          .from("users")
          .select("preferred_language, theme")
          .eq("id", user.id)
          .single();

        if (error) throw error;

        if (data) {
          const userData = data as Pick<UserRecord, 'preferred_language' | 'theme'>;
          setPreferences({
            language: userData.preferred_language || "ar",
            theme: userData.theme || "light",
            notifications: true, // Default for now
          });
        }
      } catch (error) {
        console.error("Error loading preferences:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (!authLoading) {
      loadPreferences();
    }
  }, [user?.id, authLoading, supabase]);

  const handleSave = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (!user?.id) return;

    setIsSaving(true);

    try {
      const updateData = {
        preferred_language: preferences.language as 'ar' | 'en',
        theme: preferences.theme as 'light' | 'dark' | 'auto',
      };

      const { error } = await supabase
        .from("users")
        // @ts-ignore - Supabase types need regeneration
        .update(updateData)
        .eq("id", user.id);

      if (error) throw error;

      setToastMessage("تم حفظ التفضيلات بنجاح");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error: any) {
      console.error("Error saving preferences:", error);
      setToastMessage("فشل حفظ التفضيلات");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <SettingsSectionShell
        icon={<Settings className="w-5 h-5" />}
        title="التفضيلات"
        description="تخصيص تجربة استخدام التطبيق"
      >
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-[#0071e3] dark:text-purple-600" />
        </div>
      </SettingsSectionShell>
    );
  }

  return (
    <>
      <SettingsSectionShell
        icon={<Settings className="w-5 h-5" />}
        title="التفضيلات"
        description="تخصيص تجربة استخدام التطبيق"
      >
        <div className="space-y-8">
          {/* Language */}
          <div>
            <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-3">
              لغة الواجهة
            </label>
            <select
              value={preferences.language}
              onChange={(e) =>
                setPreferences({ ...preferences, language: e.target.value })
              }
              className="w-full md:w-96 px-4 py-3 rounded-[12px] border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-50 focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-purple-500 focus:border-transparent transition-all"
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
            <p className="text-xs text-[#86868b] dark:text-zinc-400 mt-2">
              اختر اللغة المفضلة لعرض واجهة التطبيق
            </p>
          </div>

          {/* Theme */}
          <div>
            <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-3">
              المظهر
            </label>
            <select
              value={preferences.theme}
              onChange={(e) =>
                setPreferences({ ...preferences, theme: e.target.value })
              }
              className="w-full md:w-96 px-4 py-3 rounded-[12px] border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-50 focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-purple-500 focus:border-transparent transition-all"
            >
              <option value="light">فاتح</option>
              <option value="dark">داكن</option>
              <option value="auto">تلقائي (حسب النظام)</option>
            </select>
            <p className="text-xs text-[#86868b] dark:text-zinc-400 mt-2">
              اختر المظهر المفضل للتطبيق
            </p>
          </div>

          {/* Notifications */}
          <div className="pt-4 border-t border-black/[0.08] dark:border-zinc-800">
            <h3 className="text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-4">
              الإشعارات
            </h3>
            <div className="space-y-1">
              <Toggle
                label="تفعيل الإشعارات"
                description="استقبال إشعارات حول الأحداث المهمة"
                checked={preferences.notifications}
                onChange={(checked) =>
                  setPreferences({ ...preferences, notifications: checked })
                }
              />
            </div>
            <p className="text-xs text-[#86868b] dark:text-zinc-400 mt-3">
              يمكنك التحكم في الإشعارات التي تريد استقبالها من التطبيق
            </p>
          </div>

          {/* Save button */}
          <div className="flex justify-end pt-4 border-t border-black/[0.08] dark:border-zinc-800">
            <motion.button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-6 py-3 bg-[#0071e3] hover:bg-[#0077ed] disabled:bg-[#0071e3]/50 dark:bg-purple-600 dark:hover:bg-purple-700 dark:disabled:bg-purple-400 text-white font-medium rounded-[12px] transition-all flex items-center gap-2 shadow-sm"
              whileTap={{ scale: 0.98 }}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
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

      {/* Toast notification */}
      <motion.div
        initial={false}
        animate={{
          opacity: showToast ? 1 : 0,
          y: showToast ? 0 : 50,
          pointerEvents: showToast ? "auto" : "none",
        }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
      >
        <div className="px-6 py-3 rounded-[12px] shadow-lg flex items-center gap-3 bg-[#34c759] dark:bg-green-600 text-white">
          <Check className="w-5 h-5" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      </motion.div>
    </>
  );
}
