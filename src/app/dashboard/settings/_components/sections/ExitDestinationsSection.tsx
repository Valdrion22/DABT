"use client";

import { useState, useEffect } from "react";
import { MapPin, Plus, X, Info, Clock, Edit2, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";
import { settingsService, EXIT_DESTINATION_ICONS } from "@/lib/services/settings.service";
import type { SchoolDestination } from "@/lib/services/settings.service";

interface CustomDestination {
  id: string;
  nameAr: string;
  nameEn: string;
  duration: number;
  icon: string;
  isCustom: boolean;
}

export function ExitDestinationsSection() {
  const [schoolDestinations, setSchoolDestinations] = useState<SchoolDestination[]>([]);
  const [destinations, setDestinations] = useState<CustomDestination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newDestination, setNewDestination] = useState({
    nameAr: "",
    nameEn: "",
    duration: 10,
    icon: "📍",
  });

  useEffect(() => {
    async function load() {
      const fetched = await settingsService.getSchoolDestinations();
      setSchoolDestinations(fetched.filter(d => !d.isCustom));
      // For now, start with one default custom destination
      setDestinations([
        { id: "custom-1", nameAr: "مختبر الحاسوب", nameEn: "Computer Lab", duration: 20, icon: "💻", isCustom: true },
      ]);
      setIsLoading(false);
    }
    load();
  }, []);

  const handleAdd = async () => {
    if (!newDestination.nameAr) return;

    const added = await settingsService.addCustomDestination(newDestination);
    setDestinations([...destinations, {
      id: added.id,
      ...newDestination,
      isCustom: true,
    }]);
    setNewDestination({ nameAr: "", nameEn: "", duration: 10, icon: "📍" });
    setShowAddForm(false);
  };

  const handleDelete = async (id: string) => {
    await settingsService.deleteCustomDestination(id);
    setDestinations(destinations.filter((d) => d.id !== id));
  };

  const handleEdit = (destination: CustomDestination) => {
    setEditingId(destination.id);
    setNewDestination({
      nameAr: destination.nameAr,
      nameEn: destination.nameEn,
      duration: destination.duration,
      icon: destination.icon,
    });
  };

  const handleUpdate = async () => {
    if (!newDestination.nameAr || editingId === null) return;

    await settingsService.updateCustomDestination(editingId, newDestination);
    setDestinations(
      destinations.map((d) =>
        d.id === editingId ? { ...d, ...newDestination } : d
      )
    );

    setEditingId(null);
    setNewDestination({ nameAr: "", nameEn: "", duration: 10, icon: "📍" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setNewDestination({ nameAr: "", nameEn: "", duration: 10, icon: "📍" });
  };

  if (isLoading) {
    return (
      <SettingsSectionShell
        icon={<MapPin className="w-5 h-5" />}
        title="وجهات الخروج المخصصة"
        description="أضف وجهات خروج خاصة بصفوفك"
      >
        <div className="animate-pulse space-y-4">
          <div className="h-16 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          <div className="h-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        </div>
      </SettingsSectionShell>
    );
  }

  return (
    <SettingsSectionShell
      icon={<MapPin className="w-5 h-5" />}
      title="وجهات الخروج المخصصة"
      description="أضف وجهات خروج خاصة بصفوفك"
    >
      <div className="space-y-6">
        {/* Info banner */}
        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-blue-900 dark:text-blue-100">
            <p className="font-medium mb-1">وجهات مخصصة</p>
            <p className="text-blue-700 dark:text-blue-300">
              أضف وجهات خروج إضافية خاصة بك. ستظهر هذه الوجهات فقط لك عند إنشاء تصاريح الخروج.
            </p>
          </div>
        </div>

        {/* School-wide destinations */}
        <div>
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3 flex items-center gap-2">
            <span>الوجهات المدرسية</span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">(للقراءة فقط)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {schoolDestinations.map((dest) => (
              <div
                key={dest.id}
                className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{dest.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      {dest.nameAr}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {dest.nameEn}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                    <Clock className="w-3 h-3" />
                    <span>{dest.duration} دقيقة</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Custom destinations */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
            وجهاتي المخصصة
          </h3>

          {destinations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              {destinations.map((dest) => (
                <motion.div
                  key={dest.id}
                  className="p-4 rounded-xl border-2 border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/20 group hover:border-purple-300 dark:hover:border-purple-700 transition-colors"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{dest.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        {dest.nameAr}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {dest.nameEn}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                        <Clock className="w-3 h-3" />
                        <span>{dest.duration} دقيقة</span>
                      </div>
                      <button
                        onClick={() => handleEdit(dest)}
                        className="p-1.5 hover:bg-purple-100 dark:hover:bg-purple-900/50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      </button>
                      <button
                        onClick={() => handleDelete(dest.id)}
                        className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <X className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-zinc-500 dark:text-zinc-400 text-sm mb-4">
              لم تقم بإضافة أي وجهات مخصصة بعد
            </div>
          )}

          {/* Add/Edit form */}
          {!showAddForm && editingId === null ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30 rounded-xl transition-colors w-full justify-center border-2 border-dashed border-purple-300 dark:border-purple-700"
            >
              <Plus className="w-4 h-4" />
              إضافة وجهة مخصصة جديدة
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
                      اسم الوجهة (عربي) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newDestination.nameAr}
                      onChange={(e) =>
                        setNewDestination({ ...newDestination, nameAr: e.target.value })
                      }
                      placeholder="مثال: مختبر الحاسوب"
                      className="w-full px-3 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                      dir="rtl"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      اسم الوجهة (إنجليزي)
                    </label>
                    <input
                      type="text"
                      value={newDestination.nameEn}
                      onChange={(e) =>
                        setNewDestination({ ...newDestination, nameEn: e.target.value })
                      }
                      placeholder="Example: Computer Lab"
                      className="w-full px-3 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      المدة الافتراضية (دقيقة)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="60"
                      value={newDestination.duration}
                      onChange={(e) =>
                        setNewDestination({
                          ...newDestination,
                          duration: parseInt(e.target.value) || 10,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      الأيقونة
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {EXIT_DESTINATION_ICONS.map((icon) => (
                        <button
                          key={icon}
                          onClick={() =>
                            setNewDestination({ ...newDestination, icon })
                          }
                          className={`
                            w-10 h-10 rounded-lg border-2 text-xl flex items-center justify-center transition-all
                            ${
                              newDestination.icon === icon
                                ? "border-purple-500 bg-purple-100 dark:bg-purple-950/50"
                                : "border-zinc-300 dark:border-zinc-700 hover:border-purple-300 dark:hover:border-purple-700"
                            }
                          `}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  {editingId === null ? (
                    <>
                      <button
                        onClick={handleAdd}
                        disabled={!newDestination.nameAr}
                        className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        إضافة
                      </button>
                      <button
                        onClick={() => {
                          setShowAddForm(false);
                          setNewDestination({ nameAr: "", nameEn: "", duration: 10, icon: "📍" });
                        }}
                        className="px-4 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                      >
                        إلغاء
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleUpdate}
                        disabled={!newDestination.nameAr}
                        className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        حفظ التعديلات
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="px-4 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                      >
                        إلغاء
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </SettingsSectionShell>
  );
}
