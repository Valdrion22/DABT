'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from '@/lib/i18n';

interface Step2BehaviorCategoryProps {
  behaviorType: 'positive' | 'negative';
  selectedBehavior: string | null;
  onSelectBehavior: (behaviorId: string) => void;
  onContinue: () => void;
}

interface BehaviorOption {
  id: string;
  name_ar: string;
  name_en: string;
  icon: string;
}

interface BehaviorCategory {
  id: string;
  name_ar: string;
  name_en: string;
  icon: string;
  color: string;
  shadowColor: string;
  behaviors: BehaviorOption[];
}

const POSITIVE_CATEGORIES: BehaviorCategory[] = [
  {
    id: 'academic',
    name_ar: 'التميز الأكاديمي',
    name_en: 'Academic Excellence',
    icon: '📚',
    color: 'bg-blue-500',
    shadowColor: 'bg-blue-300',
    behaviors: [
      { id: 'excellent_homework', name_ar: 'واجب منزلي ممتاز', name_en: 'Excellent Homework', icon: '✍️' },
      { id: 'class_participation', name_ar: 'مشاركة فعالة', name_en: 'Active Participation', icon: '🙋' },
      { id: 'test_improvement', name_ar: 'تحسن في الاختبارات', name_en: 'Test Improvement', icon: '📈' },
      { id: 'creative_thinking', name_ar: 'تفكير إبداعي', name_en: 'Creative Thinking', icon: '💡' },
    ],
  },
  {
    id: 'character',
    name_ar: 'الشخصية والسلوك',
    name_en: 'Character & Conduct',
    icon: '⭐',
    color: 'bg-emerald-500',
    shadowColor: 'bg-emerald-300',
    behaviors: [
      { id: 'helping_others', name_ar: 'مساعدة الآخرين', name_en: 'Helping Others', icon: '🤝' },
      { id: 'respect', name_ar: 'احترام الآخرين', name_en: 'Showing Respect', icon: '🙏' },
      { id: 'honesty', name_ar: 'الصدق والأمانة', name_en: 'Honesty', icon: '💎' },
      { id: 'leadership', name_ar: 'القيادة', name_en: 'Leadership', icon: '👑' },
    ],
  },
  {
    id: 'social',
    name_ar: 'المهارات الاجتماعية',
    name_en: 'Social Skills',
    icon: '🤗',
    color: 'bg-purple-500',
    shadowColor: 'bg-purple-300',
    behaviors: [
      { id: 'teamwork', name_ar: 'العمل الجماعي', name_en: 'Teamwork', icon: '👥' },
      { id: 'conflict_resolution', name_ar: 'حل النزاعات', name_en: 'Conflict Resolution', icon: '🕊️' },
      { id: 'communication', name_ar: 'التواصل الفعال', name_en: 'Communication', icon: '💬' },
      { id: 'empathy', name_ar: 'التعاطف', name_en: 'Empathy', icon: '❤️' },
    ],
  },
];

const NEGATIVE_CATEGORIES: BehaviorCategory[] = [
  {
    id: 'classroom',
    name_ar: 'سلوك الفصل',
    name_en: 'Classroom Behavior',
    icon: '🚫',
    color: 'bg-orange-500',
    shadowColor: 'bg-orange-300',
    behaviors: [
      { id: 'disruption', name_ar: 'إزعاج الفصل', name_en: 'Class Disruption', icon: '📢' },
      { id: 'talking', name_ar: 'التحدث بدون إذن', name_en: 'Talking Without Permission', icon: '🗣️' },
      { id: 'sleeping', name_ar: 'النوم في الفصل', name_en: 'Sleeping in Class', icon: '😴' },
      { id: 'phone_use', name_ar: 'استخدام الهاتف', name_en: 'Phone Use', icon: '📱' },
    ],
  },
  {
    id: 'academic_violations',
    name_ar: 'المخالفات الأكاديمية',
    name_en: 'Academic Violations',
    icon: '📝',
    color: 'bg-red-500',
    shadowColor: 'bg-red-300',
    behaviors: [
      { id: 'no_homework', name_ar: 'عدم إحضار الواجب', name_en: 'No Homework', icon: '📋' },
      { id: 'cheating', name_ar: 'الغش', name_en: 'Cheating', icon: '👀' },
      { id: 'late_submission', name_ar: 'تأخر في التسليم', name_en: 'Late Submission', icon: '⏰' },
      { id: 'no_materials', name_ar: 'عدم إحضار الأدوات', name_en: 'No Materials', icon: '🎒' },
    ],
  },
  {
    id: 'conduct',
    name_ar: 'السلوك العام',
    name_en: 'General Conduct',
    icon: '⚠️',
    color: 'bg-amber-500',
    shadowColor: 'bg-amber-300',
    behaviors: [
      { id: 'disrespect', name_ar: 'عدم الاحترام', name_en: 'Disrespect', icon: '😠' },
      { id: 'fighting', name_ar: 'الشجار', name_en: 'Fighting', icon: '🥊' },
      { id: 'bullying', name_ar: 'التنمر', name_en: 'Bullying', icon: '😢' },
      { id: 'vandalism', name_ar: 'التخريب', name_en: 'Vandalism', icon: '🔨' },
    ],
  },
  {
    id: 'attendance',
    name_ar: 'الحضور والانضباط',
    name_en: 'Attendance & Discipline',
    icon: '🕐',
    color: 'bg-gray-500',
    shadowColor: 'bg-gray-300',
    behaviors: [
      { id: 'late_arrival', name_ar: 'التأخر', name_en: 'Late Arrival', icon: '⏱️' },
      { id: 'skipping_class', name_ar: 'الغياب عن الحصة', name_en: 'Skipping Class', icon: '🚪' },
      { id: 'leaving_without_permission', name_ar: 'المغادرة بدون إذن', name_en: 'Leaving Without Permission', icon: '🏃' },
      { id: 'uniform_violation', name_ar: 'مخالفة الزي', name_en: 'Uniform Violation', icon: '👔' },
    ],
  },
];

export function Step2BehaviorCategory({
  behaviorType,
  selectedBehavior,
  onSelectBehavior,
  onContinue,
}: Step2BehaviorCategoryProps) {
  const { t, language } = useTranslation();
  const categories = behaviorType === 'positive' ? POSITIVE_CATEGORIES : NEGATIVE_CATEGORIES;
  const [expandedCategories, setExpandedCategories] = useState<string[]>([categories[0]?.id]);

  const toggleCategory = (id: string) => {
    setExpandedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleBehaviorClick = (id: string) => {
    onSelectBehavior(id);
    setTimeout(() => onContinue(), 350);
  };

  return (
    <div className="flex-1 flex flex-col pb-6">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5"
      >
        <h1 className="text-[1.75rem] font-extrabold text-gray-900 mb-1">{t.dashboard.pickBehavior}</h1>
        <p className="text-sm text-gray-500 font-medium">
          {behaviorType === 'positive' ? t.dashboard.whatDidStudentDoWell : t.dashboard.whatWasViolation}
        </p>
      </motion.div>

      {/* Categories */}
      <div className="space-y-3 flex-1 overflow-y-auto pb-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {categories.map((category, catIndex) => {
          const isExpanded = expandedCategories.includes(category.id);

          return (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: catIndex * 0.05 }}
              className="relative"
            >
              {/* Shadow */}
              <div className="absolute inset-0 rounded-2xl bg-gray-200 translate-y-[3px]" />
              <div className="relative bg-white rounded-2xl border-2 border-gray-100 overflow-hidden">
                {/* Category Header */}
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="w-full p-4 flex items-center gap-3.5 hover:bg-gray-50 transition-colors"
                >
                  <div className={`w-11 h-11 rounded-xl ${category.color} flex items-center justify-center text-xl flex-shrink-0`}>
                    {category.icon}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-bold text-gray-900 text-[15px]" dir="rtl">{category.name_ar}</p>
                    <p className="text-xs text-gray-500 font-medium">{category.name_en}</p>
                  </div>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  </motion.div>
                </button>

                {/* Behaviors */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-3 pb-3 grid grid-cols-2 gap-2 border-t border-gray-100 pt-2">
                        {category.behaviors.map((behavior) => {
                          const isSelected = selectedBehavior === behavior.id;

                          return (
                            <motion.button
                              key={behavior.id}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleBehaviorClick(behavior.id)}
                              className={`relative rounded-xl p-3.5 text-center transition-all ${
                                isSelected
                                  ? `${category.color} text-white shadow-md`
                                  : 'bg-gray-50 hover:bg-gray-100 border border-gray-100'
                              }`}
                            >
                              {isSelected && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="absolute top-1.5 right-1.5 w-5 h-5 bg-white rounded-full flex items-center justify-center"
                                >
                                  <Check className="w-3 h-3 text-gray-700" strokeWidth={3} />
                                </motion.div>
                              )}
                              <div className="text-2xl mb-1.5">{behavior.icon}</div>
                              <p className={`font-bold text-[13px] leading-tight mb-0.5 ${isSelected ? 'text-white' : 'text-gray-800'}`} dir="rtl">
                                {behavior.name_ar}
                              </p>
                              <p className={`text-[11px] font-medium ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                                {behavior.name_en}
                              </p>
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
