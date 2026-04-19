'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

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

const POSITIVE_CATEGORIES = [
  {
    id: 'academic',
    name_ar: 'التميز الأكاديمي',
    name_en: 'Academic Excellence',
    icon: '📚',
    color: 'from-blue-500 to-blue-600',
    behaviors: [
      { id: 'excellent_homework', name_ar: 'واجب منزلي ممتاز', name_en: 'Excellent Homework', icon: '✍️' },
      { id: 'class_participation', name_ar: 'مشاركة فعالة في الصف', name_en: 'Active Class Participation', icon: '🙋' },
      { id: 'helping_others', name_ar: 'مساعدة الزملاء', name_en: 'Helping Classmates', icon: '🤝' },
      { id: 'creative_thinking', name_ar: 'تفكير إبداعي', name_en: 'Creative Thinking', icon: '💡' },
    ]
  },
  {
    id: 'character',
    name_ar: 'الأخلاق والسلوك',
    name_en: 'Character & Conduct',
    icon: '⭐',
    color: 'from-amber-500 to-amber-600',
    behaviors: [
      { id: 'respect', name_ar: 'احترام الآخرين', name_en: 'Respect for Others', icon: '🙏' },
      { id: 'honesty', name_ar: 'الصدق والأمانة', name_en: 'Honesty & Integrity', icon: '💎' },
      { id: 'leadership', name_ar: 'القيادة والمبادرة', name_en: 'Leadership & Initiative', icon: '👑' },
      { id: 'responsibility', name_ar: 'المسؤولية', name_en: 'Responsibility', icon: '🎯' },
    ]
  },
  {
    id: 'social',
    name_ar: 'المهارات الاجتماعية',
    name_en: 'Social Skills',
    icon: '🤗',
    color: 'from-purple-500 to-purple-600',
    behaviors: [
      { id: 'teamwork', name_ar: 'العمل الجماعي', name_en: 'Teamwork', icon: '👥' },
      { id: 'kindness', name_ar: 'اللطف والتعاطف', name_en: 'Kindness & Empathy', icon: '💝' },
      { id: 'conflict_resolution', name_ar: 'حل النزاعات', name_en: 'Conflict Resolution', icon: '🕊️' },
    ]
  },
];

const NEGATIVE_CATEGORIES = [
  {
    id: 'classroom',
    name_ar: 'سلوكيات الصف',
    name_en: 'Classroom Behavior',
    icon: '🏫',
    color: 'from-orange-500 to-orange-600',
    behaviors: [
      { id: 'disruption', name_ar: 'إزعاج الصف', name_en: 'Class Disruption', icon: '📢' },
      { id: 'not_listening', name_ar: 'عدم الاستماع', name_en: 'Not Listening', icon: '🙉' },
      { id: 'talking', name_ar: 'الحديث بدون إذن', name_en: 'Talking Without Permission', icon: '🗣️' },
      { id: 'sleeping', name_ar: 'النوم في الصف', name_en: 'Sleeping in Class', icon: '😴' },
      { id: 'phone_use', name_ar: 'استخدام الهاتف', name_en: 'Phone Usage', icon: '📱' },
    ]
  },
  {
    id: 'academic_violations',
    name_ar: 'المخالفات الأكاديمية',
    name_en: 'Academic Violations',
    icon: '📝',
    color: 'from-red-500 to-red-600',
    behaviors: [
      { id: 'no_homework', name_ar: 'عدم إحضار الواجب', name_en: 'Missing Homework', icon: '📋' },
      { id: 'cheating', name_ar: 'الغش', name_en: 'Cheating', icon: '🚫' },
      { id: 'no_materials', name_ar: 'عدم إحضار الأدوات', name_en: 'Missing Materials', icon: '📚' },
      { id: 'late_submission', name_ar: 'تأخر في التسليم', name_en: 'Late Submission', icon: '⏰' },
    ]
  },
  {
    id: 'conduct',
    name_ar: 'السلوك العام',
    name_en: 'General Conduct',
    icon: '⚠️',
    color: 'from-rose-500 to-rose-600',
    behaviors: [
      { id: 'disrespect', name_ar: 'عدم الاحترام', name_en: 'Disrespect', icon: '😤' },
      { id: 'fighting', name_ar: 'الشجار', name_en: 'Fighting', icon: '🥊' },
      { id: 'bullying', name_ar: 'التنمر', name_en: 'Bullying', icon: '😠' },
      { id: 'vandalism', name_ar: 'إتلاف الممتلكات', name_en: 'Vandalism', icon: '🔨' },
      { id: 'inappropriate_language', name_ar: 'لغة غير لائقة', name_en: 'Inappropriate Language', icon: '🤬' },
    ]
  },
  {
    id: 'attendance',
    name_ar: 'الحضور والانضباط',
    name_en: 'Attendance & Discipline',
    icon: '🕐',
    color: 'from-gray-500 to-gray-600',
    behaviors: [
      { id: 'late', name_ar: 'التأخر', name_en: 'Tardiness', icon: '⏱️' },
      { id: 'skipping', name_ar: 'الغياب بدون عذر', name_en: 'Skipping Class', icon: '🚪' },
      { id: 'leaving_without_permission', name_ar: 'المغادرة بدون إذن', name_en: 'Leaving Without Permission', icon: '🏃' },
    ]
  },
];

export function Step2BehaviorCategory({
  behaviorType,
  selectedBehavior,
  onSelectBehavior,
  onContinue
}: Step2BehaviorCategoryProps) {
  const categories = behaviorType === 'positive' ? POSITIVE_CATEGORIES : NEGATIVE_CATEGORIES;
  const [expandedCategories, setExpandedCategories] = useState<string[]>([categories[0]?.id || '']);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleBehaviorSelect = (behaviorId: string) => {
    onSelectBehavior(behaviorId);
    setTimeout(onContinue, 150);
  };

  return (
    <div className="space-y-6 flex-1 flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center flex-shrink-0"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${
            behaviorType === 'positive' ? 'from-emerald-500 to-emerald-600' : 'from-red-500 to-red-600'
          } mb-4 shadow-lg`}
        >
          <span className="text-3xl">{behaviorType === 'positive' ? '⭐' : '⚠️'}</span>
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">
          {behaviorType === 'positive' ? 'What did they do well?' : 'What happened?'}
        </h2>
        <p className="text-lg text-gray-600">
          {behaviorType === 'positive' ? 'Select the positive behavior' : 'Select the violation type'}
        </p>
      </motion.div>

      {/* Categories */}
      <div className="space-y-3 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-28">
        {categories.map((category, catIndex) => {
          const isExpanded = expandedCategories.includes(category.id);

          return (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: catIndex * 0.05 }}
              className="bg-white rounded-2xl shadow-[0_4px_0_0_#E5E5E5] overflow-hidden"
            >
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category.id)}
                className="w-full p-5 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center text-2xl`}>
                    {category.icon}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-gray-900" dir="rtl">{category.name_ar}</p>
                    <p className="text-sm text-gray-600">{category.name_en}</p>
                  </div>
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
                    className="border-t border-gray-100"
                  >
                    <div className="p-3 grid grid-cols-2 gap-2">
                      {category.behaviors.map((behavior, behaviorIndex) => {
                        const isSelected = selectedBehavior === behavior.id;

                        return (
                          <motion.button
                            key={behavior.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: behaviorIndex * 0.03 }}
                            onClick={() => handleBehaviorSelect(behavior.id)}
                            className={`w-full rounded-xl p-4 transition-all ${
                              isSelected
                                ? `bg-gradient-to-br ${category.color} text-white shadow-lg`
                                : 'bg-gray-50 hover:bg-gray-100'
                            }`}
                          >
                            <div className="text-center">
                              <div className="text-3xl mb-2">{behavior.icon}</div>
                              <p className={`font-bold text-sm mb-1 ${isSelected ? 'text-white' : 'text-gray-900'}`} dir="rtl">
                                {behavior.name_ar}
                              </p>
                              <p className={`text-xs ${isSelected ? 'text-white/80' : 'text-gray-600'}`}>
                                {behavior.name_en}
                              </p>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
