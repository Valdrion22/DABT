"use client";

import { useState, useEffect } from "react";
import { User, X, Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";
import { useSupabaseAuth } from "@/hooks/use-supabase-auth";
import { createClient } from "@/lib/supabase/client";
import type { UserRecord } from "@/lib/types/user";

interface ProfileData {
  fullNameAr: string;
  fullNameEn: string;
  email: string;
  phone: string;
  schoolNameAr: string;
  role: string;
}

export function ProfileSection() {
  const { user, loading: authLoading } = useSupabaseAuth();
  const supabase = createClient();

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  const [formData, setFormData] = useState<ProfileData>({
    fullNameAr: "",
    fullNameEn: "",
    email: "",
    phone: "",
    schoolNameAr: "",
    role: "",
  });

  // Load user data from Supabase
  useEffect(() => {
    async function loadUserData() {
      if (!user?.id) return;

      try {
        setIsLoading(true);

        const { data: userData, error } = await supabase
          .from("users")
          .select(`
            full_name_ar,
            full_name_en,
            email,
            phone,
            role,
            schools (
              name_ar
            )
          `)
          .eq("id", user.id)
          .single();

        if (error) throw error;

        if (userData) {
          const typedUserData = userData as Pick<UserRecord, 'full_name_ar' | 'full_name_en' | 'email' | 'phone' | 'role'> & {
            schools: { name_ar: string } | null;
          };
          
          setFormData({
            fullNameAr: typedUserData.full_name_ar || "",
            fullNameEn: typedUserData.full_name_en || "",
            email: typedUserData.email || "",
            phone: typedUserData.phone || "",
            schoolNameAr: typedUserData.schools?.name_ar || "",
            role: getRoleLabel(typedUserData.role),
          });
        }
      } catch (error) {
        console.error("Error loading user data:", error);
        showToastMessage("فشل تحميل البيانات", "error");
      } finally {
        setIsLoading(false);
      }
    }

    if (!authLoading) {
      loadUserData();
    }
  }, [user?.id, authLoading, supabase]);

  const getRoleLabel = (role: string): string => {
    const roleLabels: Record<string, string> = {
      teacher: "معلم",
      principal: "مدير",
      assistant_principal: "مساعد مدير",
      student_affairs: "شؤون الطلاب",
      attendance_officer: "مسؤول الحضور",
      activities_specialist: "أخصائي أنشطة",
    };
    return roleLabels[role] || role;
  };



  const handleSave = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (!user?.id) return;

    setIsSaving(true);

    try {
      // Validate
      if (!formData.fullNameAr || !formData.fullNameEn || !formData.email) {
        showToastMessage("يرجى ملء جميع الحقول المطلوبة", "error");
        setIsSaving(false);
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        showToastMessage("البريد الإلكتروني غير صالح", "error");
        setIsSaving(false);
        return;
      }

      // Update user record
      const updateData = {
        full_name_ar: formData.fullNameAr,
        full_name_en: formData.fullNameEn,
        email: formData.email,
        phone: formData.phone || null,
      };

      const { error } = await supabase
        .from("users")
        // @ts-ignore - Supabase types need regeneration
        .update(updateData)
        .eq("id", user.id);

      if (error) throw error;

      showToastMessage("تم تحديث الملف الشخصي بنجاح", "success");
    } catch (error: any) {
      console.error("Error updating profile:", error);
      showToastMessage(error.message || "فشل تحديث الملف الشخصي", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const showToastMessage = (message: string, type: "success" | "error") => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const getInitials = () => {
    if (!formData.fullNameAr) return "؟";
    const names = formData.fullNameAr.split(" ");
    return names.length >= 2
      ? `${names[0][0]}${names[names.length - 1][0]}`
      : names[0][0];
  };

  if (authLoading || isLoading) {
    return (
      <SettingsSectionShell
        icon={<User className="w-5 h-5" />}
        title="الملف الشخصي"
        description="قم بتحديث معلوماتك الشخصية وصورة الملف الشخصي"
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
        icon={<User className="w-5 h-5" />}
        title="الملف الشخصي"
        description="قم بتحديث معلوماتك الشخصية"
      >
        <div className="space-y-8">
          {/* Profile Avatar (Display Only) */}
          <div className="flex items-center gap-4 pb-6 border-b border-black/[0.08] dark:border-zinc-800">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#0071e3] to-[#0077ed] flex items-center justify-center text-white text-2xl font-semibold ring-4 ring-[#0071e3]/10 dark:ring-purple-950/50">
              {getInitials()}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#1d1d1f] dark:text-zinc-50">
                {formData.fullNameAr}
              </h3>
              <p className="text-sm text-[#86868b] dark:text-zinc-400 mt-0.5">
                {formData.role}
              </p>
            </div>
          </div>

          {/* Form fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name Arabic */}
            <div>
              <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-2">
                الاسم الكامل (عربي) <span className="text-[#ff3b30]">*</span>
              </label>
              <input
                type="text"
                value={formData.fullNameAr}
                onChange={(e) =>
                  setFormData({ ...formData, fullNameAr: e.target.value })
                }
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-50 focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-purple-500 focus:border-transparent transition-all placeholder:text-[#86868b]"
                dir="rtl"
              />
            </div>

            {/* Name English */}
            <div>
              <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-2">
                الاسم الكامل (إنجليزي) <span className="text-[#ff3b30]">*</span>
              </label>
              <input
                type="text"
                value={formData.fullNameEn}
                onChange={(e) =>
                  setFormData({ ...formData, fullNameEn: e.target.value })
                }
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-50 focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-purple-500 focus:border-transparent transition-all placeholder:text-[#86868b]"
                dir="ltr"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-2">
                البريد الإلكتروني <span className="text-[#ff3b30]">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-50 focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-purple-500 focus:border-transparent transition-all placeholder:text-[#86868b]"
                dir="ltr"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-2">
                رقم الهاتف
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="+968 9123 4567"
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-50 focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-purple-500 focus:border-transparent transition-all placeholder:text-[#86868b]"
                dir="ltr"
              />
            </div>

            {/* School (read-only) */}
            <div>
              <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-2">
                المدرسة
              </label>
              <input
                type="text"
                value={formData.schoolNameAr}
                readOnly
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.06] dark:border-zinc-700 bg-black/[0.02] dark:bg-zinc-800/50 text-[#86868b] dark:text-zinc-400 cursor-not-allowed"
                dir="rtl"
              />
            </div>

            {/* Role (read-only) */}
            <div>
              <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-2">
                الدور الوظيفي
              </label>
              <input
                type="text"
                value={formData.role}
                readOnly
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.06] dark:border-zinc-700 bg-black/[0.02] dark:bg-zinc-800/50 text-[#86868b] dark:text-zinc-400 cursor-not-allowed"
                dir="rtl"
              />
            </div>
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
                  حفظ التغييرات
                </>
              )}
            </motion.button>
          </div>
        </div>
      </SettingsSectionShell>

      {/* Toast notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <div
              className={`
              px-6 py-3 rounded-[12px] shadow-lg flex items-center gap-3
              ${
                toastType === "success"
                  ? "bg-[#34c759] dark:bg-green-600 text-white"
                  : "bg-[#ff3b30] dark:bg-red-600 text-white"
              }
            `}
            >
              {toastType === "success" ? (
                <Check className="w-5 h-5" />
              ) : (
                <X className="w-5 h-5" />
              )}
              <span className="font-medium">{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
