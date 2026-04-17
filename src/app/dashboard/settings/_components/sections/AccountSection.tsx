"use client";

import { useState } from "react";
import { Lock, Download, Trash2, LogOut, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";

export function AccountSection() {
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    // Simulate download
    console.log("Exporting data...");
    setIsExporting(false);
  };

  const handleClearHistory = async () => {
    if (deleteConfirmText !== "DELETE") return;

    setIsClearing(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setShowClearConfirm(false);
    setDeleteConfirmText("");
    setIsClearing(false);
  };

  const handleSignOutAll = async () => {
    setIsSigningOut(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    // Redirect to sign-in
    window.location.href = "/sign-in";
  };

  return (
    <>
      <SettingsSectionShell
        icon={<Lock className="w-5 h-5" />}
        title="الحساب والبيانات"
        description="إدارة بياناتك وجلساتك"
      >
        <div className="space-y-6">
          {/* Export data */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex-shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-medium text-zinc-900 dark:text-zinc-50">
                  تصدير بياناتي
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  احصل على نسخة من جميع بياناتك (الجلسات، الحضور، الخروج، السلوك) بصيغة Excel
                </p>
                <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  {isExporting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      جاري التصدير...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      تصدير البيانات
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Clear history */}
          <div className="p-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex-shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-medium text-zinc-900 dark:text-zinc-50">
                  مسح سجل الجلسات
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  حذف جميع الجلسات والبيانات المرتبطة بها. هذا الإجراء لا يمكن التراجع عنه.
                </p>
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  مسح السجل
                </button>
              </div>
            </div>
          </div>

          {/* Sign out all devices */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 flex-shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-medium text-zinc-900 dark:text-zinc-50">
                  تسجيل الخروج من جميع الأجهزة
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  إنهاء جميع الجلسات النشطة على جميع الأجهزة
                </p>
                <button
                  onClick={handleSignOutAll}
                  disabled={isSigningOut}
                  className="mt-3 px-4 py-2 bg-zinc-600 hover:bg-zinc-700 disabled:bg-zinc-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  {isSigningOut ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      جاري تسجيل الخروج...
                    </>
                  ) : (
                    <>
                      <LogOut className="w-4 h-4" />
                      تسجيل الخروج من الكل
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </SettingsSectionShell>

      {/* Clear history confirmation modal */}
      <AnimatePresence>
        {showClearConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowClearConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                      تأكيد مسح السجل
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                      هذا الإجراء لا يمكن التراجع عنه
                    </p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  سيتم حذف جميع الجلسات والبيانات المرتبطة بها بشكل دائم. للمتابعة، يرجى كتابة{" "}
                  <span className="font-mono font-semibold text-red-600 dark:text-red-400" dir="ltr">
                    DELETE
                  </span>{" "}
                  في الحقل أدناه:
                </p>

                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all font-mono"
                  dir="ltr"
                />
              </div>

              {/* Actions */}
              <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 flex gap-3">
                <button
                  onClick={handleClearHistory}
                  disabled={deleteConfirmText !== "DELETE" || isClearing}
                  className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-xl transition-colors"
                >
                  {isClearing ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      جاري المسح...
                    </div>
                  ) : (
                    "مسح السجل نهائياً"
                  )}
                </button>
                <button
                  onClick={() => {
                    setShowClearConfirm(false);
                    setDeleteConfirmText("");
                  }}
                  disabled={isClearing}
                  className="px-4 py-3 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-medium rounded-xl transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
