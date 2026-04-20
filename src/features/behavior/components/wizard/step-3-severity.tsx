'use client';

import { motion } from 'framer-motion';
import { Star, AlertCircle, AlertTriangle, AlertOctagon } from 'lucide-react';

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
    name_en: 'Good Behavior',
    icon: '⭐',
    stars: 1,
    color: 'from-emerald-400 to-emerald-500',
    description_ar: 'سلوك إيجابي يستحق التقدير',
    description_en: 'Positive behavior worth recognition'
  },
  {
    level: 2,
    name_ar: 'سلوك ممتاز',
    name_en: 'Excellent Behavior',
    icon: '⭐⭐',
    stars: 2,
    color: 'from-emerald-500 to-emerald-600',
    description_ar: 'سلوك متميز يستحق الإشادة',
    description_en: 'Outstanding behavior deserving praise'
  },
  {
    level: 3,
    name_ar: 'سلوك استثنائي',
    name_en: 'Outstanding Behavior',
    icon: '⭐⭐⭐',
    stars: 3,
    color: 'from-emerald-600 to-emerald-700',
    description_ar: 'سلوك استثنائي يستحق التكريم',
    description_en: 'Exceptional behavior deserving honor'
  }
];

const NEGATIVE_LEVELS = [
  {
    level: 1,
    name_ar: 'خاص',
    name_en: 'Private',
    icon: AlertCircle,
    color: 'from-yellow-400 to-yellow-500',
    badge: '🟡',
    description_ar: 'للمعلم فقط - تنبيه بسيط',
    description_en: 'Teacher only - Minor warning',
    visibility: 'المعلم فقط'
  },
  {
    level: 2,
    name_ar: 'مشترك',
    name_en: 'Shared',
    icon: AlertTriangle,
    color: 'from-orange-500 to-orange-600',
    badge: '🟠',
    description_ar: 'المعلمون والإدارة - يتطلب المتابعة',
    description_en: 'Teachers & Admin - Requires follow-up',
    visibility: 'المعلمون + الإدارة'
  },
  {
    level: 3,
    name_ar: 'يتطلب إجراء',
    name_en: 'Action Required',
    icon: AlertOctagon,
    color: 'from-red-500 to-red-600',
    badge: '🔴',
    description_ar: 'الجميع - يتطلب تدخل فوري',
    description_en: 'Everyone - Requires immediate intervention',
    visibility: 'الجميع + ولي الأمر'
  }
];

export function Step3Severity({
  behaviorType,
  selectedLevel,
  onSelectLevel,
  onContinue
}: Step3SeverityProps) {
  const levels = behaviorType === 'positive' ? POSITIVE_LEVELS : NEGATIVE_LEVELS;

  const handleLevelClick = (level: number) => {
    onSelectLevel(level);
    setTimeout(() => {
      onContinue();
    }, 400);
  };

  return (
    <div className="space-y-8 flex-1 flex flex-col items-center justify-center min-h-[60vh] pb-32">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${
            behaviorType === 'positive' ? 'from-emerald-500 to-emerald-600' : 'from-orange-500 to-orange-600'
          } mb-4 shadow-lg`}
        >
          {behaviorType === 'positive' ? (
            <Star className="w-8 h-8 text-white" fill="white" />
          ) : (
            <AlertTriangle className="w-8 h-8 text-white" />
          )}
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">
          {behaviorType === 'positive' ? 'Reward Level' : 'Severity Level'}
        </h2>
        <p className="text-lg text-gray-600">
          {behaviorType === 'positive' 
            ? 'How many stars does this deserve?' 
            : 'How serious is this violation?'
          }
        </p>
      </motion.div>

      {/* Level Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-2xl space-y-4"
      >
        {levels.map((levelData, index) => {
          const isSelected = selectedLevel === levelData.level;
          const Icon = behaviorType === 'negative' ? levelData.icon as any : null;

          return (
            <motion.button
              key={levelData.level}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.03, x: 8 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleLevelClick(levelData.level)}
              className={`w-full rounded-2xl p-6 transition-all border-0 ${
                isSelected
                  ? `bg-gradient-to-br ${levelData.color} text-white shadow-[0_8px_0_0_rgba(0,0,0,0.15)]`
                  : 'bg-white shadow-[0_4px_0_0_#E5E5E5] hover:shadow-[0_6px_0_0_#E5E5E5]'
              }`}
            >
              <div className="flex items-center gap-5">
                {/* Icon/Badge */}
                <div className={`flex-shrink-0 w-16 h-16 rounded-xl flex items-center justify-center ${
                  isSelected ? 'bg-white/20' : `bg-gradient-to-br ${levelData.color}`
                }`}>
                  {behaviorType === 'positive' ? (
                    <span className="text-3xl">{levelData.icon}</span>
                  ) : (
                    Icon && <Icon className={`w-8 h-8 ${isSelected ? 'text-white' : 'text-white'}`} strokeWidth={2.5} />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className={`text-xl font-black ${isSelected ? 'text-white' : 'text-gray-900'}`} dir="rtl">
                      {levelData.name_ar}
                    </h3>
                    {behaviorType === 'negative' && (
                      <span className="text-2xl">{(levelData as any).badge}</span>
                    )}
                  </div>
                  <p className={`text-sm font-semibold mb-1 ${isSelected ? 'text-white/90' : 'text-gray-700'}`}>
                    {levelData.name_en}
                  </p>
                  <p className={`text-sm ${isSelected ? 'text-white/80' : 'text-gray-600'}`} dir="rtl">
                    {levelData.description_ar}
                  </p>
                  {behaviorType === 'negative' && (
                    <p className={`text-xs mt-2 ${isSelected ? 'text-white/70' : 'text-gray-500'}`}>
                      👁️ {(levelData as any).visibility}
                    </p>
                  )}
                </div>

                {/* Stars for positive */}
                {behaviorType === 'positive' && (
                  <div className="flex-shrink-0 flex gap-1">
                    {Array.from({ length: levelData.stars }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-emerald-500'}`}
                        fill={isSelected ? 'white' : '#10b981'}
                      />
                    ))}
                  </div>
                )}

                {/* Arrow indicator */}
                <motion.div
                  animate={isSelected ? { x: [0, 5, 0] } : {}}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="flex-shrink-0"
                >
                  <svg 
                    className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-gray-400'}`} 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor" 
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </motion.div>
              </div>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Helper Text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center max-w-md"
      >
        <p className="text-sm text-gray-500">
          {behaviorType === 'positive' 
            ? 'Higher stars = Greater recognition and rewards'
            : 'Higher levels = More serious consequences and notifications'
          }
        </p>
      </motion.div>
    </div>
  );
}
