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
          <div className="p-4 rounded-xl border border-gray-200 bg-white">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex-shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-medium text-gray-900">
                  تصدير بياناتي
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  احصل على نسخة من جميع بياناتك (الجلسات، الحضور، الخروج، السلوك) بصيغة Excel
                </p>
                <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="mt-3 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-blue-300 disabled:to-blue-400 text-white text-sm font-semibold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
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
          <div className="p-4 rounded-xl border border-red-200 bg-red-50">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-red-100 text-red-600 flex-shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-medium text-gray-900">
                  مسح سجل الجلسات
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  حذف جميع الجلسات والبيانات المرتبطة بها. هذا الإجراء لا يمكن التراجع عنه.
                </p>
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="mt-3 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-sm font-semibold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-red-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                  مسح السجل
                </button>
              </div>
            </div>
          </div>

          {/* Sign out all devices */}
          <div className="p-4 rounded-xl border border-gray-200 bg-white">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gray-100 text-gray-600 flex-shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-medium text-gray-900">
                  تسجيل الخروج من جميع الأجهزة
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  إنهاء جميع الجلسات النشطة على جميع الأجهزة
                </p>
                <button
                  onClick={handleSignOutAll}
                  disabled={isSigningOut}
                  className="mt-3 px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 disabled:from-gray-300 disabled:to-gray-400 text-white text-sm font-semibold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-gray-500/20"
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
              className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-red-100 text-red-600">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      تأكيد مسح السجل
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                      هذا الإجراء لا يمكن التراجع عنه
                    </p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                <p className="text-sm text-gray-600">
                  سيتم حذف جميع الجلسات والبيانات المرتبطة بها بشكل دائم. للمتابعة، يرجى كتابة{" "}
                  <span className="font-mono font-semibold text-red-600" dir="ltr">
                    DELETE
                  </span>{" "}
                  في الحقل أدناه:
                </p>

                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all font-mono"
                  dir="ltr"
                />
              </div>

              {/* Actions */}
              <div className="p-6 border-t border-gray-200 flex gap-3">
                <button
                  onClick={handleClearHistory}
                  disabled={deleteConfirmText !== "DELETE" || isClearing}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 disabled:from-red-300 disabled:to-red-400 text-white font-semibold rounded-2xl transition-all shadow-lg shadow-red-500/30"
                >
                  {isClearing ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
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
                  className="px-6 py-4 text-gray-700 bg-gray-100 hover:bg-gray-200 font-semibold rounded-2xl transition-all"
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
