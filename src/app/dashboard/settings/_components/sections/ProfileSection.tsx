"use client";

import { useState, useEffect } from "react";
import { User, X, Check, Loader2, Mail, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";
import { useSupabaseAuth } from "@/hooks/use-supabase-auth";
import { createClient } from "@/lib/supabase/client";
import { hasRealEmail, isPlaceholderEmail, PLACEHOLDER_EMAIL_DOMAIN } from "@/lib/auth/identity";
import type { UserRecord } from "@/lib/types/user";

interface ProfileData {
  fullNameAr: string;
  fullNameEn: string;
  username: string;
  email: string;
  phone: string;
  schoolNameAr: string;
  role: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    username: "",
    email: "",
    phone: "",
    schoolNameAr: "",
    role: "",
  });

  // Email-change flow state.
  const [emailDraft, setEmailDraft] = useState("");
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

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
            username,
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
          const typed = userData as Pick<UserRecord, 'full_name_ar' | 'full_name_en' | 'email' | 'phone' | 'role'> & {
            username: string | null;
            schools: { name_ar: string } | null;
          };

          setFormData({
            fullNameAr: typed?.full_name_ar || "",
            fullNameEn: typed.full_name_en || "",
            username: typed.username || "",
            email: typed.email || "",
            phone: typed.phone || "",
            schoolNameAr: typed.schools?.name_ar || "",
            role: getRoleLabel(typed.role),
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

  const showToastMessage = (message: string, type: "success" | "error") => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSaveProfile = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (!user?.id) return;

    setIsSaving(true);
    try {
      if (!formData.fullNameAr || !formData.fullNameEn) {
        showToastMessage("يرجى ملء جميع الحقول المطلوبة", "error");
        setIsSaving(false);
        return;
      }

      const updateData = {
        full_name_ar: formData.fullNameAr,
        full_name_en: formData.fullNameEn,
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

  /**
   * Trigger Supabase's built-in email-change confirmation. The verification
   * code is sent to the NEW email the user entered, never to the placeholder.
   * After the user confirms via the link, auth.users.email is updated and a
   * Postgres trigger mirrors the value into public.users.email.
   */
  const handleSubmitEmail = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (!user?.id) return;

    const next = emailDraft.trim().toLowerCase();
    if (!EMAIL_REGEX.test(next)) {
      showToastMessage("البريد الإلكتروني غير صالح", "error");
      return;
    }
    if (next.endsWith(`@${PLACEHOLDER_EMAIL_DOMAIN}`)) {
      showToastMessage(`لا يمكن استخدام نطاق ${PLACEHOLDER_EMAIL_DOMAIN}`, "error");
      return;
    }
    if (next === formData.email.toLowerCase()) {
      showToastMessage("هذا البريد المسجّل بالفعل", "error");
      return;
    }

    setIsSubmittingEmail(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: next });
      if (error) throw error;

      setPendingEmail(next);
      setEmailDraft("");
      showToastMessage("أُرسل رابط التأكيد إلى البريد الجديد", "success");
    } catch (error: any) {
      console.error("Error submitting email:", error);
      showToastMessage(error.message || "فشل إرسال رابط التأكيد", "error");
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  const getInitials = () => {
    if (!formData.fullNameAr) return "؟";
    const names = String(formData.fullNameAr).split(" ");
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
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </SettingsSectionShell>
    );
  }

  const isPlaceholder = isPlaceholderEmail(formData.email);
  const realEmail = hasRealEmail(formData.email);

  return (
    <>
      <SettingsSectionShell
        icon={<User className="w-5 h-5" />}
        title="الملف الشخصي"
        description="قم بتحديث معلوماتك الشخصية"
      >
        <div className="space-y-8">
          {/* Profile Avatar */}
          <div className="flex items-center gap-4 pb-6 border-b border-black/[0.08]">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-semibold ring-4 ring-blue-50">
              {getInitials()}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {formData.fullNameAr}
              </h3>
              <p className="text-sm text-gray-500 mt-0.5">
                {formData.role}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الاسم الكامل (عربي) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.fullNameAr}
                onChange={(e) => setFormData({ ...formData, fullNameAr: e.target.value })}
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.1] bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400"
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الاسم الكامل (إنجليزي) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.fullNameEn}
                onChange={(e) => setFormData({ ...formData, fullNameEn: e.target.value })}
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.1] bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                اسم المستخدم
              </label>
              <input
                type="text"
                value={formData.username}
                readOnly
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.06] bg-gray-50 text-gray-500 cursor-not-allowed"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                رقم الهاتف
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+968 9123 4567"
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.1] bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المدرسة
              </label>
              <input
                type="text"
                value={formData.schoolNameAr}
                readOnly
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.06] bg-gray-50 text-gray-500 cursor-not-allowed"
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الدور الوظيفي
              </label>
              <input
                type="text"
                value={formData.role}
                readOnly
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.06] bg-gray-50 text-gray-500 cursor-not-allowed"
                dir="rtl"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-black/[0.08]">
            <motion.button
              type="button"
              onClick={handleSaveProfile}
              disabled={isSaving}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:via-blue-700 hover:to-blue-800 disabled:from-blue-300 disabled:via-blue-400 disabled:to-blue-500 text-white font-semibold rounded-2xl transition-all flex items-center gap-2 shadow-lg shadow-blue-500/30"
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.02 }}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  جاري الحفظ...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  حفظ التغييرات
                </>
              )}
            </motion.button>
          </div>
        </div>
      </SettingsSectionShell>

      {/* Email subsection */}
      <SettingsSectionShell
        icon={<Mail className="w-5 h-5" />}
        title="البريد الإلكتروني"
        description={
          isPlaceholder
            ? "لم تُضِف بريداً إلكترونياً بعد. أضِفه لتفعيل استعادة كلمة المرور والإشعارات."
            : "بريدك المسجَّل لاستعادة كلمة المرور والإشعارات."
        }
      >
        <div className="space-y-4">
          {realEmail && !pendingEmail && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-[12px] bg-emerald-50 border border-emerald-200">
              <Check className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-emerald-900">{formData.email}</p>
                <p className="text-xs text-emerald-700">بريد مؤكَّد</p>
              </div>
            </div>
          )}

          {isPlaceholder && !pendingEmail && (
            <div className="flex items-start gap-3 px-4 py-3 rounded-[12px] bg-amber-50 border border-amber-200">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-amber-900">
                  لا يوجد بريد إلكتروني مرتبط بحسابك
                </p>
                <p className="text-xs text-amber-700 mt-1">
                  استعادة كلمة المرور غير متاحة حتى تُضيف بريداً إلكترونياً حقيقياً.
                </p>
              </div>
            </div>
          )}

          {pendingEmail && (
            <div className="flex items-start gap-3 px-4 py-3 rounded-[12px] bg-blue-50 border border-blue-200">
              <Mail className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">
                  أُرسل رابط التأكيد إلى {pendingEmail}
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  افتح بريدك الجديد واضغط على رابط التأكيد لإكمال التغيير. لن نُرسل أي شيء إلى عنوان العنصر النائب.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {isPlaceholder ? "إضافة بريد إلكتروني" : "تغيير البريد الإلكتروني"}
              </label>
              <input
                type="email"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                placeholder="name@example.com"
                disabled={isSubmittingEmail}
                className="w-full px-4 py-3 rounded-[12px] border border-black/[0.1] bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400 disabled:bg-gray-50"
                dir="ltr"
              />
            </div>
            <motion.button
              type="button"
              onClick={handleSubmitEmail}
              disabled={isSubmittingEmail || !emailDraft.trim()}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-blue-300 disabled:to-blue-400 text-white font-semibold rounded-2xl transition-all flex items-center gap-2 shadow-lg shadow-blue-500/30 whitespace-nowrap"
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.02 }}
            >
              {isSubmittingEmail ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  جاري الإرسال...
                </>
              ) : (
                <>
                  <Mail className="w-5 h-5" />
                  إرسال رابط التأكيد
                </>
              )}
            </motion.button>
          </div>
        </div>
      </SettingsSectionShell>

      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <div
              className={`px-6 py-3 rounded-[12px] shadow-lg flex items-center gap-3 ${
                toastType === "success"
                  ? "bg-green-500 text-white"
                  : "bg-red-500 text-white"
              }`}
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
