'use client';

import { motion } from 'framer-motion';
import { Star, AlertTriangle, AlertOctagon } from 'lucide-react';

interface Step3SeverityProps {
  behaviorType: 'positive' | 'negative';
  selectedLevel: number;
  onSelectLevel: (level: number) => void;
  onContinue: () => void;
}

const REWARD_LEVELS = [
  {
    level: 1,
    name_ar: 'نجمة واحدة',
    name_en: '1 Star',
    description_ar: 'سلوك جيد',
    description_en: 'Good behavior',
    color: '#10B981',
    icon: Star,
    stars: 1,
  },
  {
    level: 2,
    name_ar: 'نجمتان',
    name_en: '2 Stars',
    description_ar: 'سلوك ممتاز',
    description_en: 'Excellent behavior',
    color: '#F59E0B',
    icon: Star,
    stars: 2,
  },
  {
    level: 3,
    name_ar: 'ثلاث نجوم',
    name_en: '3 Stars',
    description_ar: 'سلوك استثنائي',
    description_en: 'Outstanding behavior',
    color: '#8B5CF6',
    icon: Star,
    stars: 3,
  },
];

const SEVERITY_LEVELS = [
  {
    level: 1,
    name_ar: 'المستوى الأول',
    name_en: 'Level 1 - Private',
    description_ar: 'يسجل من قبل المعلم فقط، لا يراه أحد آخر',
    description_en: 'Recorded by teacher only, no one else can see it',
    color: '#F59E0B',
    icon: AlertTriangle,
    visibility: 'Teacher Only',
  },
  {
    level: 2,
    name_ar: 'المستوى الثاني',
    name_en: 'Level 2 - Shared',
    description_ar: 'يشارك مع المعلمين والإدارة، بدون اتخاذ إجراء',
    description_en: 'Shared with teachers and administration, no action taken',
    color: '#EF4444',
    icon: AlertOctagon,
    visibility: 'Teachers & Admin',
  },
  {
    level: 3,
    name_ar: 'المستوى الثالث',
    name_en: 'Level 3 - Action Required',
    description_ar: 'يذهب للإدارة ويجب اتخاذ إجراء، يتطلب مسح البطاقة',
    description_en: 'Goes to administration, action required, card scan needed',
    color: '#DC2626',
    icon: AlertOctagon,
    visibility: 'Admin Action Required',
  },
];

export function Step3Severity({
  behaviorType,
  selectedLevel,
  onSelectLevel,
  onContinue
}: Step3SeverityProps) {
  const levels = behaviorType === 'positive' ? REWARD_LEVELS : SEVERITY_LEVELS;

  const handleLevelSelect = (level: number) => {
    onSelectLevel(level);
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
            behaviorType === 'positive' ? 'from-amber-500 to-amber-600' : 'from-red-500 to-red-600'
          } mb-4 shadow-lg`}
        >
          <span className="text-3xl">{behaviorType === 'positive' ? '⭐' : '⚠️'}</span>
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">
          {behaviorType === 'positive' ? 'How many stars?' : 'How serious?'}
        </h2>
        <p className="text-lg text-gray-600">
          {behaviorType === 'positive' ? 'Choose the reward level' : 'Choose the severity level'}
        </p>
      </motion.div>

      {/* Levels */}
      <div className="space-y-4 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {levels.map((level, index) => {
          const isSelected = selectedLevel === level.level;
          const Icon = level.icon;

          return (
            <motion.button
              key={level.level}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLevelSelect(level.level)}
              className={`w-full p-6 rounded-[24px] text-left transition-all ${
                isSelected
                  ? 'scale-105 shadow-2xl'
                  : 'shadow-lg hover:shadow-xl'
              }`}
              style={{
                background: isSelected
                  ? `linear-gradient(135deg, ${level.color}20, ${level.color}10)`
                  : 'white',
                borderWidth: '2px',
                borderColor: isSelected ? level.color : '#E2E8F0'
              }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-16 h-16 rounded-[16px] flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${level.color}20`, color: level.color }}
                >
                  {behaviorType === 'positive' ? (
                    <div className="flex gap-0.5">
                      {[...Array(level.stars || level.level)].map((_, i) => (
                        <Star key={i} className="w-4 h-4" fill={level.color} />
                      ))}
                    </div>
                  ) : (
                    <Icon className="w-8 h-8" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-xl font-bold text-gray-900 mb-1" dir="rtl">
                    {level.name_ar}
                  </p>
                  <p className="text-sm text-gray-600 mb-2" dir="rtl">
                    {level.description_ar}
                  </p>
                  {behaviorType === 'negative' && 'visibility' in level && (
                    <div
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold"
                      style={{ backgroundColor: `${level.color}20`, color: level.color }}
                    >
                      <span>👁️</span>
                      <span>{level.visibility}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Visual Indicator */}
              <div className="flex gap-1 mt-4">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="h-2 flex-1 rounded-full transition-all"
                    style={{
                      backgroundColor: i < level.level ? level.color : '#E2E8F0'
                    }}
                  />
                ))}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Info Box for Level 3 */}
      {behaviorType === 'negative' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-red-50 border-2 border-red-200 rounded-2xl p-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-lg">ℹ️</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-red-900 mb-1">Level 3 Requires Action</p>
              <p className="text-xs text-red-700" dir="rtl">
                المستوى الثالث يتطلب من الإدارة (شؤون الطلاب أو الأخصائي الاجتماعي) مسح بطاقة الطالب عند وصوله. إذا لم يحضر، ستبقى حالته مقيدة.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
