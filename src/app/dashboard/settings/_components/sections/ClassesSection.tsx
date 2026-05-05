"use client";

import { useState, useEffect } from "react";
import { BookOpen, Users, Check } from "lucide-react";
import { motion } from "framer-motion";
import { SettingsSectionShell } from "../SettingsSectionShell";
import { settingsService } from "@/lib/services/settings.service";
import type { Subject, TeacherClass } from "@/lib/services/settings.service";

export function ClassesSection() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<TeacherClass[]>([]);
  const [defaultSubject, setDefaultSubject] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [subjectsData, classesData] = await Promise.all([
          settingsService.getSubjects(),
          settingsService.getTeacherClasses(),
        ]);
        
        setSubjects(subjectsData);
        setClasses(classesData);
        
        // Set first subject as default if available
        if (subjectsData.length > 0) {
          setDefaultSubject(subjectsData[0].ar);
        }
      } catch (error) {
        console.error('Error loading classes data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await settingsService.saveDefaultSubject(defaultSubject);
      // Show success message
    } catch (error) {
      console.error('Error saving default subject:', error);
      // Show error message
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <SettingsSectionShell
        icon={<BookOpen className="w-5 h-5" />}
        title="الصفوف والمواد"
        description="الصفوف المسندة إليك والمادة الافتراضية"
      >
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          <div className="h-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          <div className="h-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        </div>
      </SettingsSectionShell>
    );
  }

  return (
    <SettingsSectionShell
      icon={<BookOpen className="w-5 h-5" />}
      title="الصفوف والمواد"
      description="الصفوف المسندة إليك والمادة الافتراضية"
    >
      <div className="space-y-8">
        {/* Default subject */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
            المادة الافتراضية
          </label>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
            سيتم استخدام هذه المادة تلقائياً عند بدء جلسة جديدة
          </p>
          <select
            value={defaultSubject}
            onChange={(e) => setDefaultSubject(e.target.value)}
            className="w-full md:w-96 px-4 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          >
            {subjects.map((subject) => (
              <option key={subject.ar} value={subject.ar}>
                {subject.ar} ({subject.en})
              </option>
            ))}
          </select>
        </div>

        {/* Classes list */}
        <div>
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-4">
            الصفوف المسندة
          </h3>
          <div className="space-y-3">
            {classes.map((classItem) => (
              <motion.div
                key={classItem.id}
                className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-purple-300 dark:hover:border-purple-700 transition-colors"
                whileHover={{ scale: 1.01 }}
              >
                <div className="flex items-center gap-4">
                  {/* Color dot */}
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: classItem.color }}
                  />

                  {/* Class info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-medium text-zinc-900 dark:text-zinc-50">
                        {classItem.nameAr}
                      </span>
                      <span className="text-sm text-zinc-500 dark:text-zinc-400" dir="ltr">
                        Grade {classItem.grade}-{classItem.section}
                      </span>
                      {classItem.isHomeroom && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 rounded-full">
                          مشرف الصف
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Users className="w-4 h-4 text-zinc-400" />
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">
                        {classItem.studentCount} طالب
                      </span>
                    </div>
                  </div>

                  {/* Status badge */}
                  <div className="flex-shrink-0">
                    <span className="px-3 py-1 text-xs font-medium bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300 rounded-full">
                      نشط
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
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
                حفظ المادة الافتراضية
              </>
            )}
          </motion.button>
        </div>
      </div>
    </SettingsSectionShell>
  );
}
