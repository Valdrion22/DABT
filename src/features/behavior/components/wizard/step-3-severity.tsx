'use client';

import { motion } from 'framer-motion';
import { Star, Check } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface Step3SeverityProps {
  behaviorType: 'positive' | 'negative';
  selectedLevel: number;
  onSelectLevel: (level: number) => void;
  onContinue: () => void;
}

const POSITIVE_LEVELS = [
  {
    level: 1,
    name_ar: 'سلوك جيد',
    name_en: 'Good',
    stars: 1,
    color: 'bg-emerald-500',
    shadowColor: 'bg-emerald-300',
    borderColor: 'border-emerald-200',
    descriptionKey: 'positiveBehaviorRecognition' as const,
  },
  {
    level: 2,
    name_ar: 'سلوك ممتاز',
    name_en: 'Excellent',
    stars: 2,
    color: 'bg-emerald-600',
    shadowColor: 'bg-emerald-400',
    borderColor: 'border-emerald-200',
    descriptionKey: 'outstandingBehaviorPraise' as const,
  },
  {
    level: 3,
    name_ar: 'سلوك استثنائي',
    name_en: 'Outstanding',
    stars: 3,
    color: 'bg-emerald-700',
    shadowColor: 'bg-emerald-500',
    borderColor: 'border-emerald-200',
    descriptionKey: 'exceptionalBehaviorHonor' as const,
  },
];

const NEGATIVE_LEVELS = [
  {
    level: 1,
    name_ar: 'خاص',
    name_en: 'Private',
    badge: '🟡',
    color: 'bg-yellow-500',
    shadowColor: 'bg-yellow-300',
    borderColor: 'border-yellow-200',
    descriptionKey: 'teacherOnlyMinorWarning' as const,
    visibilityKey: 'teacherOnly' as const,
  },
  {
    level: 2,
    name_ar: 'مشترك',
    name_en: 'Shared',
    badge: '🟠',
    color: 'bg-orange-500',
    shadowColor: 'bg-orange-300',
    borderColor: 'border-orange-200',
    descriptionKey: 'teachersAdminFollowup' as const,
    visibilityKey: 'teachersAdmin' as const,
  },
  {
    level: 3,
    name_ar: 'يتطلب إجراء',
    name_en: 'Action Required',
    badge: '🔴',
    color: 'bg-red-500',
    shadowColor: 'bg-red-300',
    borderColor: 'border-red-200',
    descriptionKey: 'immediateIntervention' as const,
    visibilityKey: 'everyoneParent' as const,
  },
];

export function Step3Severity({
  behaviorType,
  selectedLevel,
  onSelectLevel,
  onContinue,
}: Step3SeverityProps) {
  const { t, language } = useTranslation();
  const levels = behaviorType === 'positive' ? POSITIVE_LEVELS : NEGATIVE_LEVELS;

  const handleClick = (level: number) => {
    onSelectLevel(level);
    setTimeout(() => onContinue(), 350);
  };

  return (
    <div className="flex-1 flex flex-col justify-center py-8">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-[1.75rem] font-extrabold text-gray-900 mb-1">
          {behaviorType === 'positive' ? t.behaviorWizard.rewardLevel : t.behaviorWizard.severityLevel}
        </h1>
        <p className="text-sm text-gray-500 font-medium">
          {behaviorType === 'positive' ? t.behaviorWizard.howManyStars : t.behaviorWizard.howSeriousIsThis}
        </p>
      </motion.div>

      {/* Level Cards */}
      <div className="space-y-3.5">
        {levels.map((levelData, index) => {
          const isSelected = selectedLevel === levelData.level;

          return (
            <motion.button
              key={levelData.level}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.08 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleClick(levelData.level)}
              className="w-full relative group"
            >
              {/* 3D shadow */}
              <div className={`absolute inset-0 rounded-2xl translate-y-[4px] ${
                isSelected ? levelData.shadowColor : 'bg-gray-200'
              }`} />
              <div className={`relative rounded-2xl p-5 transition-all flex items-center gap-4 ${
                isSelected
                  ? `${levelData.color} text-white`
                  : `bg-white border-2 ${levelData.borderColor} group-hover:border-gray-300`
              } group-active:translate-y-[2px]`}>
                {/* Icon/Stars */}
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isSelected ? 'bg-white/20' : `${levelData.color}`
                }`}>
                  {behaviorType === 'positive' ? (
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: (levelData as any).stars }).map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-white'}`} fill="currentColor" />
                      ))}
                    </div>
                  ) : (
                    <span className="text-2xl">{(levelData as any).badge}</span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className={`text-lg font-bold ${isSelected ? 'text-white' : 'text-gray-900'}`} dir="rtl">
                      {levelData.name_ar}
                    </h3>
                  </div>
                  <p className={`text-sm font-semibold mb-0.5 ${isSelected ? 'text-white/90' : 'text-gray-600'}`}>
                    {levelData.name_en}
                  </p>
                  <p className={`text-xs ${isSelected ? 'text-white/70' : 'text-gray-400'}`}>
                    {t.behaviorWizard[levelData.descriptionKey]}
                  </p>
                  {behaviorType === 'negative' && 'visibilityKey' in levelData && (
                    <p className={`text-xs mt-1 ${isSelected ? 'text-white/70' : 'text-gray-400'}`}>
                      👁️ {t.behaviorWizard[levelData.visibilityKey]}
                    </p>
                  )}
                </div>

                {/* Check */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0"
                  >
                    <Check className="w-5 h-5 text-white" strokeWidth={3} />
                  </motion.div>
                )}

                {!isSelected && (
                  <div className="w-8 h-8 rounded-full border-2 border-gray-200 flex-shrink-0" />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-center text-xs text-gray-400 mt-6 font-medium"
      >
        {behaviorType === 'positive'
          ? t.behaviorWizard.higherStarsGreaterRecognition
          : t.behaviorWizard.higherLevelsMoreConsequences}
      </motion.p>
    </div>
  );
}
