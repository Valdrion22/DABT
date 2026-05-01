"use client";

import { useState } from "react";
import { Lock, Eye, EyeOff, Check, X, LogOut, AlertTriangle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";
import { useSupabaseAuth } from "@/hooks/use-supabase-auth";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function SecuritySection() {
  const { user, signOut } = useSupabaseAuth();
  const supabase = createClient();
  const router = useRouter();

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  const validatePassword = (password: string): { valid: boolean; message: string } => {
    if (password.length < 8) {
      return { valid: false, message: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" };
    }
    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: "كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل" };
    }
    if (!/[a-z]/.test(password)) {
      return { valid: false, message: "كلمة المرور يجب أن تحتوي على حرف صغير واحد على الأقل" };
    }
    if (!/[0-9]/.test(password)) {
      return { valid: false, message: "كلمة المرور يجب أن تحتوي على رقم واحد على الأقل" };
    }
    return { valid: true, message: "" };
  };

  const handleChangePassword = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (!user?.id) return;

    // Validate inputs
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      showToastMessage("يرجى ملء جميع الحقول", "error");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToastMessage("كلمة المرور الجديدة غير متطابقة", "error");
      return;
    }

    const validation = validatePassword(passwordData.newPassword);
    if (!validation.valid) {
      showToastMessage(validation.message, "error");
      return;
    }

    setIsChangingPassword(true);

    try {
      const { isPasswordPwned } = await import("@/lib/auth/hibp");
      const pwned = await isPasswordPwned(passwordData.newPassword);
      if (pwned.pwned) {
        showToastMessage(
          "كلمة المرور هذه ظهرت في تسريب بيانات معروف. اختر كلمة مرور أخرى",
          "error"
        );
        setIsChangingPassword(false);
        return;
      }

      // Update password using Supabase Auth
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword,
      });

      if (error) throw error;

      // Clear form
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      showToastMessage("تم تغيير كلمة المرور بنجاح", "success");
    } catch (error: any) {
      showToastMessage(error.message || "فشل تغيير كلمة المرور", "error");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSignOut = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    setIsSigningOut(true);

    try {
      await signOut();
      router.push("/login");
    } catch (error: any) {
      showToastMessage("فشل تسجيل الخروج", "error");
      setIsSigningOut(false);
    }
  };

  const showToastMessage = (message: string, type: "success" | "error") => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <>
      <SettingsSectionShell
        icon={<Lock className="w-5 h-5" />}
        title="الأمان"
        description="إدارة كلمة المرور وتسجيل الخروج"
      >
        <div className="space-y-8">
          {/* Change Password Section */}
          <div className="p-6 rounded-[16px] border border-black/[0.08] dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <h3 className="text-base font-semibold text-[#1d1d1f] dark:text-zinc-50 mb-4">
              تغيير كلمة المرور
            </h3>

            <div className="space-y-4">
              {/* Current Password */}
              <div>
                <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-2">
                  كلمة المرور الحالية
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, currentPassword: e.target.value })
                    }
                    className="w-full px-4 py-3 pr-12 rounded-[12px] border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-50 focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-purple-500 focus:border-transparent transition-all"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-zinc-300 transition-colors"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-2">
                  كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, newPassword: e.target.value })
                    }
                    className="w-full px-4 py-3 pr-12 rounded-[12px] border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-50 focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-purple-500 focus:border-transparent transition-all"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-zinc-300 transition-colors"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-[#86868b] dark:text-zinc-400 mt-2">
                  يجب أن تحتوي على 8 أحرف على الأقل، حرف كبير، حرف صغير، ورقم
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-[#1d1d1f] dark:text-zinc-300 mb-2">
                  تأكيد كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                    }
                    className="w-full px-4 py-3 pr-12 rounded-[12px] border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#1d1d1f] dark:text-zinc-50 focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-purple-500 focus:border-transparent transition-all"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-zinc-300 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Change Password Button */}
              <div className="pt-2">
                <motion.button
                  type="button"
                  onClick={handleChangePassword}
                  disabled={isChangingPassword}
                  className="w-full md:w-auto px-6 py-3 bg-[#0071e3] hover:bg-[#0077ed] disabled:bg-[#0071e3]/50 dark:bg-purple-600 dark:hover:bg-purple-700 dark:disabled:bg-purple-400 text-white font-medium rounded-[12px] transition-all flex items-center justify-center gap-2 shadow-sm"
                  whileTap={{ scale: 0.98 }}
                >
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      جاري التغيير...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      تغيير كلمة المرور
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>

          {/* Sign Out Section */}
          <div className="p-6 rounded-[16px] border border-black/[0.08] dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-[10px] bg-black/[0.05] dark:bg-zinc-800 text-[#86868b] dark:text-zinc-400 flex-shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-[#1d1d1f] dark:text-zinc-50">
                  تسجيل الخروج
                </h3>
                <p className="text-sm text-[#86868b] dark:text-zinc-400 mt-1">
                  إنهاء الجلسة الحالية وتسجيل الخروج من التطبيق
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowSignOutConfirm(true);
                  }}
                  className="mt-3 px-4 py-2 bg-[#86868b] hover:bg-[#6e6e73] dark:bg-zinc-600 dark:hover:bg-zinc-700 text-white text-sm font-medium rounded-[10px] transition-all flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  تسجيل الخروج
                </button>
              </div>
            </div>
          </div>
        </div>
      </SettingsSectionShell>

      {/* Sign Out Confirmation Modal */}
      <AnimatePresence>
        {showSignOutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowSignOutConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-[20px] shadow-xl border border-black/[0.08] dark:border-zinc-800 overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 border-b border-black/[0.08] dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-12 h-12 rounded-[12px] bg-[#ff9500]/10 dark:bg-zinc-800 text-[#ff9500] dark:text-zinc-400">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#1d1d1f] dark:text-zinc-50">
                      تأكيد تسجيل الخروج
                    </h3>
                    <p className="text-sm text-[#86868b] dark:text-zinc-400 mt-0.5">
                      هل أنت متأكد من تسجيل الخروج؟
                    </p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="text-sm text-[#86868b] dark:text-zinc-400">
                  سيتم إنهاء جلستك الحالية وستحتاج إلى تسجيل الدخول مرة أخرى للوصول إلى التطبيق.
                </p>
              </div>

              {/* Actions */}
              <div className="p-6 border-t border-black/[0.08] dark:border-zinc-800 flex gap-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="flex-1 px-4 py-3 bg-[#ff3b30] hover:bg-[#ff453a] disabled:bg-[#ff3b30]/50 dark:bg-zinc-600 dark:hover:bg-zinc-700 dark:disabled:bg-zinc-400 text-white font-medium rounded-[12px] transition-all"
                >
                  {isSigningOut ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      جاري تسجيل الخروج...
                    </div>
                  ) : (
                    "تسجيل الخروج"
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowSignOutConfirm(false);
                  }}
                  disabled={isSigningOut}
                  className="px-4 py-3 text-[#0071e3] dark:text-zinc-400 hover:bg-black/[0.03] dark:hover:bg-zinc-800 font-medium rounded-[12px] transition-all"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
