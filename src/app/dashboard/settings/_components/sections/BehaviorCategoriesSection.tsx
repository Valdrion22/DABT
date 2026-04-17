"use client";

import { useState, useEffect } from "react";
import { Shield, Plus, X, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";
import { settingsService } from "@/lib/services/settings.service";
import type { BehaviorCategory } from "@/lib/services/settings.service";

export function BehaviorCategoriesSection() {
  const [categories, setCategories] = useState<BehaviorCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCategory, setNewCategory] = useState({
    nameAr: "",
    nameEn: "",
    severity: "low" as "low" | "medium" | "high",
  });

  useEffect(() => {
    async function load() {
      const fetched = await settingsService.getBehaviorCategories();
      setCategories(fetched);
      setIsLoading(false);
    }
    load();
  }, []);

  const handleAdd = async () => {
    if (!newCategory.nameAr) return;

    const added = await settingsService.addBehaviorCategory({
      ...newCategory,
      isCustom: true,
    });

    setCategories([...categories, added]);
    setNewCategory({ nameAr: "", nameEn: "", severity: "low" });
    setShowAddForm(false);
  };

  const handleDelete = async (id: number) => {
    await settingsService.deleteBehaviorCategory(id);
    setCategories(categories.filter((c) => c.id !== id));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800";
      case "medium":
        return "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800";
      case "low":
        return "bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800";
      default:
        return "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700";
    }
  };

  const groupedCategories = {
    high: categories.filter((c) => c.severity === "high"),
    medium: categories.filter((c) => c.severity === "medium"),
    low: categories.filter((c) => c.severity === "low"),
  };

  if (isLoading) {
    return (
      <SettingsSectionShell
        icon={<Shield className="w-5 h-5" />}
        title="فئات السلوك"
        description="إدارة أنواع المخالفات السلوكية الخاصة بك"
      >
        <div className="animate-pulse space-y-4">
          <div className="h-16 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          <div className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        </div>
      </SettingsSectionShell>
    );
  }

  return (
    <SettingsSectionShell
      icon={<Shield className="w-5 h-5" />}
      title="فئات السلوك"
      description="إدارة أنواع المخالفات السلوكية الخاصة بك"
    >
      <div className="space-y-6">
        {/* Info banner */}
        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-blue-900 dark:text-blue-100">
            <p className="font-medium mb-1">الفئات المخصصة</p>
            <p className="text-blue-700 dark:text-blue-300">
              يمكنك إضافة فئات سلوك خاصة بك. ستظهر هذه الفئات فقط لك عند تسجيل المخالفات.
            </p>
          </div>
        </div>

        {/* School-wide categories */}
        <div>
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3 flex items-center gap-2">
            <span>الفئات المدرسية</span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">(للقراءة فقط)</span>
          </h3>
          <div className="space-y-3">
            {(["high", "medium", "low"] as const).map((severity) => {
              const label = severity === "high" ? "شدة عالية" : severity === "medium" ? "شدة متوسطة" : "شدة منخفضة";
              const items = groupedCategories[severity].filter(c => !c.isCustom);
              if (items.length === 0) return null;
              return (
                <div key={severity}>
                  <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">
                    {label}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {items.map((category) => (
                      <div
                        key={category.id}
                        className={`px-3 py-2 rounded-lg border text-sm font-medium ${getSeverityColor(category.severity)}`}
                      >
                        {category.nameAr}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom categories */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
            فئاتي المخصصة
          </h3>

          {categories.filter(c => c.isCustom).length > 0 ? (
            <div className="space-y-3 mb-4">
              {(["high", "medium", "low"] as const).map((severity) => {
                const label = severity === "high" ? "شدة عالية" : severity === "medium" ? "شدة متوسطة" : "شدة منخفضة";
                const items = groupedCategories[severity].filter(c => c.isCustom);
                if (items.length === 0) return null;
                return (
                  <div key={severity}>
                    <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">
                      {label}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {items.map((category) => (
                        <motion.div
                          key={category.id}
                          className={`px-3 py-2 rounded-lg border text-sm font-medium flex items-center gap-2 ${getSeverityColor(category.severity)}`}
                          whileHover={{ scale: 1.05 }}
                        >
                          <span>{category.nameAr}</span>
                          <button
                            onClick={() => handleDelete(category.id)}
                            className="hover:opacity-70 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-zinc-500 dark:text-zinc-400 text-sm">
              لم تقم بإضافة أي فئات مخصصة بعد
            </div>
          )}

          {/* Add button */}
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30 rounded-xl transition-colors w-full justify-center border-2 border-dashed border-purple-300 dark:border-purple-700"
            >
              <Plus className="w-4 h-4" />
              إضافة فئة مخصصة جديدة
            </button>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 rounded-xl border-2 border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/20 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      اسم الفئة (عربي) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newCategory.nameAr}
                      onChange={(e) =>
                        setNewCategory({ ...newCategory, nameAr: e.target.value })
                      }
                      placeholder="مثال: استخدام الهاتف"
                      className="w-full px-3 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                      dir="rtl"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      اسم الفئة (إنجليزي)
                    </label>
                    <input
                      type="text"
                      value={newCategory.nameEn}
                      onChange={(e) =>
                        setNewCategory({ ...newCategory, nameEn: e.target.value })
                      }
                      placeholder="Example: Phone usage"
                      className="w-full px-3 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                      dir="ltr"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    الشدة الافتراضية
                  </label>
                  <select
                    value={newCategory.severity}
                    onChange={(e) =>
                      setNewCategory({
                        ...newCategory,
                        severity: e.target.value as "low" | "medium" | "high",
                      })
                    }
                    className="w-full md:w-64 px-3 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                  >
                    <option value="low">منخفضة</option>
                    <option value="medium">متوسطة</option>
                    <option value="high">عالية</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleAdd}
                    disabled={!newCategory.nameAr}
                    className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    إضافة
                  </button>
                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      setNewCategory({ nameAr: "", nameEn: "", severity: "low" });
                    }}
                    className="px-4 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </SettingsSectionShell>
  );
}
