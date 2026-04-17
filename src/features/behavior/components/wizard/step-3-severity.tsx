'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, BookOpen, Users, MapPin, Bell, MessageSquare, AlertTriangle, Info, Star } from 'lucide-react';
import type { Student, Violation, SeverityLevel } from './types';

interface Props {
  student: Student;
  violation: Violation;
  behaviorType?: 'positive' | 'negative';
  onComplete: (severity: SeverityLevel, notes: string) => void;
  onBack: () => void;
}

const NEGATIVE_SEVERITY_LEVELS: SeverityLevel[] = [
  {
    level: 1,
    label: 'Warning',
    labelAr: 'تحذير',
    description: 'Private record. Suitable for first-time or minor incidents.',
    descriptionAr: 'سجل خاص. مناسب للحوادث الأولى أو البسيطة.',
    guideText: 'This creates a private record only you can see. Good for documenting minor issues or first-time incidents. No notifications are sent.',
    guideTextAr: 'هذا يُنشئ سجلاً خاصاً يمكنك رؤيته فقط. مناسب لتوثيق المشاكل البسيطة أو الحوادث الأولى. لا يتم إرسال إشعارات.',
    color: '#F59E0B',
    bgColor: '#FFFBEB',
    badge: '1',
    icon: AlertTriangle,
    iconBg: 'from-amber-400 to-orange-500',
  },
  {
    level: 2,
    label: 'Notify',
    labelAr: 'إشعار',
    description: 'Admin sees it in their summary. No immediate action required.',
    descriptionAr: 'يرى المسؤول ذلك في ملخصه. لا يلزم اتخاذ أي إجراء فوري.',
    guideText: 'The principal will see this in their daily summary. They can review it when convenient. No urgent action is triggered.',
    guideTextAr: 'سيرى المدير هذا في ملخصه اليومي. يمكنه مراجعته عندما يكون مناسباً. لا يتم تفعيل أي إجراء عاجل.',
    color: '#F97316',
    bgColor: '#FFF7ED',
    badge: '2',
    icon: MessageSquare,
    iconBg: 'from-orange-400 to-red-500',
  },
  {
    level: 3,
    label: 'Decision',
    labelAr: 'قرار',
    description: 'Triggers full escalation. Timer starts immediately.',
    descriptionAr: 'يؤدي إلى تدفق التصعيد الكامل. يبدأ المؤقت على الفور.',
    guideText: 'This requires immediate principal attention. A timer starts and the principal must take action. Use for serious incidents that need urgent intervention.',
    guideTextAr: 'هذا يتطلب اهتمام المدير الفوري. يبدأ المؤقت ويجب على المدير اتخاذ إجراء. استخدم للحوادث الخطيرة التي تحتاج إلى تدخل عاجل.',
    color: '#DC2626',
    bgColor: '#FEF2F2',
    badge: '3',
    icon: Bell,
    iconBg: 'from-red-500 to-rose-600',
  },
];

const POSITIVE_SEVERITY_LEVELS: SeverityLevel[] = [
  {
    level: 1,
    label: '1 Star',
    labelAr: 'نجمة واحدة',
    description: 'Small positive action worth noting.',
    descriptionAr: 'عمل إيجابي صغير يستحق التسجيل.',
    guideText: 'A small positive behavior that deserves recognition. This adds to their positive record.',
    guideTextAr: 'سلوك إيجابي صغير يستحق التقدير. هذا يضاف إلى سجلهم الإيجابي.',
    color: '#10B981',
    bgColor: '#ECFDF5',
    badge: '⭐',
    icon: Star,
    iconBg: 'from-green-400 to-emerald-500',
  },
  {
    level: 2,
    label: '2 Stars',
    labelAr: 'نجمتان',
    description: 'Notable achievement or consistent good behavior.',
    descriptionAr: 'إنجاز ملحوظ أو سلوك جيد متسق.',
    guideText: 'A significant positive action that shows effort and dedication. Principal will see this in their summary.',
    guideTextAr: 'عمل إيجابي كبير يظهر الجهد والتفاني. سيرى المدير هذا في ملخصه.',
    color: '#059669',
    bgColor: '#D1FAE5',
    badge: '⭐⭐',
    icon: Star,
    iconBg: 'from-emerald-500 to-green-600',
  },
  {
    level: 3,
    label: '3 Stars',
    labelAr: 'ثلاث نجوم',
    description: 'Outstanding achievement worthy of special recognition.',
    descriptionAr: 'إنجاز متميز يستحق تقديراً خاصاً.',
    guideText: 'Exceptional behavior or achievement. This will be highlighted to admin and may trigger special recognition or rewards.',
    guideTextAr: 'سلوك أو إنجاز استثنائي. سيتم تسليط الضوء على هذا للإدارة وقد يؤدي إلى تقدير أو مكافآت خاصة.',
    color: '#047857',
    bgColor: '#A7F3D0',
    badge: '⭐⭐⭐',
    icon: Star,
    iconBg: 'from-green-600 to-emerald-700',
  },
];

export function BehaviorWizardStep3({ student, violation, behaviorType = 'negative', onComplete, onBack }: Props) {
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityLevel | null>(null);
  const [notes, setNotes] = useState('');
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const [expandedLevel, setExpandedLevel] = useState<number | null>(null);
  const [, setIsHovering] = useState<number | null>(null);
  
  const SEVERITY_LEVELS = behaviorType === 'positive' ? POSITIVE_SEVERITY_LEVELS : NEGATIVE_SEVERITY_LEVELS;

  const handleSeveritySelect = (severity: SeverityLevel) => {
    setSelectedSeverity(severity);
    
    // Haptic-like animation
    if (severity.level === 3) {
      // Shake animation for Level 3
      const element = document.getElementById(`severity-${severity.level}`);
      if (element) {
        element.style.animation = 'shake 0.3s';
        setTimeout(() => {
          element.style.animation = '';
        }, 300);
      }
    }
    
    // Auto-advance after a short delay for visual feedback
    setTimeout(() => {
      onComplete(severity, notes);
    }, 400);
  };

  const canProceed = selectedSeverity !== null;

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
      `}</style>

      {/* Header - Floating */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6">
        <div className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 overflow-hidden">
          <div className="px-6 py-4 flex items-center justify-between">
            <button
              onClick={onBack}
              className="w-11 h-11 rounded-2xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            >
              <X className="w-5 h-5 text-zinc-700" />
            </button>
            <div className="text-center">
              <div className="text-sm font-semibold text-zinc-900">Record Behavior</div>
              <div className="text-xs text-zinc-500 font-medium">Step 3 of 4</div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <span className="text-xs font-bold text-purple-700">70 Points</span>
            </div>
          </div>
          {/* Progress Bar */}
          <div className="h-1.5 bg-zinc-100">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%]"
              initial={{ width: '50%' }}
              animate={{ width: '75%' }}
              transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide pt-32">
        <div className="max-w-2xl mx-auto px-4 md:px-6 py-4 md:py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 md:space-y-6"
            suppressHydrationWarning
          >
            <div className="text-center mb-4">
              <h1 className="text-xl md:text-2xl font-bold text-zinc-900">
                {behaviorType === 'positive' ? 'How great was it?' : "What's the severity?"}
              </h1>
              <p className="text-sm md:text-base text-zinc-600 mt-1">
                {behaviorType === 'positive' 
                  ? 'Choose the level of achievement'
                  : 'This determines who gets notified'
                }
              </p>
            </div>

            {/* Severity Buttons - Compact 3-button layout */}
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              {SEVERITY_LEVELS.map((severity, index) => {
                const isSelected = selectedSeverity?.level === severity.level;
                const Icon = severity.icon;
                
                return (
                  <div key={severity.level} className="relative">
                    <motion.button
                      id={`severity-${severity.level}`}
                      onClick={() => handleSeveritySelect(severity)}
                      onMouseEnter={() => setIsHovering(severity.level)}
                      onMouseLeave={() => setIsHovering(null)}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
                      className={`w-full aspect-square rounded-2xl md:rounded-[24px] flex flex-col items-center justify-center gap-2 md:gap-3 transition-all relative ${
                        isSelected
                          ? 'shadow-xl'
                          : 'border-2 border-zinc-200 hover:shadow-lg'
                      }`}
                      style={{
                        backgroundColor: isSelected ? severity.bgColor : 'white',
                        borderColor: isSelected ? severity.color : undefined,
                      }}
                      whileHover={{ scale: 1.05, y: -4 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {/* Icon with gradient background - Multiple stars */}
                      <div
                        className={`w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-[20px] bg-gradient-to-br ${severity.iconBg} flex items-center justify-center shadow-lg`}
                      >
                        {behaviorType === 'positive' ? (
                          <div className="relative flex items-center justify-center" style={{ width: severity.level === 1 ? '20px' : severity.level === 2 ? '28px' : '36px', height: '20px' }}>
                            {Array.from({ length: severity.level }).map((_, i) => (
                              <Icon 
                                key={i} 
                                className="absolute w-5 h-5 md:w-6 md:h-6 text-white drop-shadow-lg" 
                                strokeWidth={2.5} 
                                fill="white"
                                style={{
                                  left: `${i * (severity.level === 2 ? 8 : 6)}px`,
                                  transform: `rotate(${i * (severity.level === 3 ? -5 : 0)}deg) scale(${1 - i * 0.05})`,
                                  zIndex: severity.level - i,
                                  filter: `brightness(${1 - i * 0.1})`
                                }}
                              />
                            ))}
                          </div>
                        ) : (
                          <Icon className="w-6 h-6 md:w-8 md:h-8 text-white" strokeWidth={2.5} />
                        )}
                      </div>
                      
                      {/* Label */}
                      <div className="text-center px-1">
                        <div 
                          className="font-bold text-sm md:text-base"
                          style={{ color: isSelected ? severity.color : '#18181B' }}
                        >
                          {severity.label}
                        </div>
                      </div>

                      {/* Selected indicator */}
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 md:-top-2 md:-right-2 w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center shadow-lg"
                          style={{ backgroundColor: severity.color }}
                        >
                          <svg className="w-3 h-3 md:w-5 md:h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </motion.div>
                      )}
                    </motion.button>
                  </div>
                );
              })}
            </div>

            {/* More Information toggle button (both mobile and desktop) */}
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowMoreInfo(!showMoreInfo)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-[16px] bg-zinc-100 hover:bg-zinc-200 transition-colors text-sm font-medium text-zinc-700"
              >
                <Info className="w-4 h-4" />
                <span>{showMoreInfo ? 'Hide Information' : 'What do these mean?'}</span>
                <motion.div
                  animate={{ rotate: showMoreInfo ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </motion.div>
              </button>
            </div>

            {/* More Information section (collapsible) */}
            <AnimatePresence>
              {showMoreInfo && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 p-4 rounded-[20px] bg-zinc-50 border border-zinc-200">
                    <div className="space-y-2">
                      {SEVERITY_LEVELS.map((severity) => {
                        const Icon = severity.icon;
                        const isExpanded = expandedLevel === severity.level;
                        
                        return (
                          <div key={severity.level}>
                            {/* Expandable header */}
                            <button
                              type="button"
                              onClick={() => setExpandedLevel(isExpanded ? null : severity.level)}
                              className="w-full flex items-center gap-3 p-3 rounded-[14px] bg-white hover:bg-zinc-50 transition-colors"
                            >
                              <div
                                className={`w-10 h-10 rounded-[12px] bg-gradient-to-br ${severity.iconBg} flex items-center justify-center flex-shrink-0`}
                              >
                                {behaviorType === 'positive' ? (
                                  <div className="relative flex items-center justify-center" style={{ width: severity.level === 1 ? '16px' : severity.level === 2 ? '22px' : '28px', height: '16px' }}>
                                    {Array.from({ length: severity.level }).map((_, i) => (
                                      <Icon 
                                        key={i} 
                                        className="absolute w-4 h-4 text-white drop-shadow-md" 
                                        strokeWidth={2.5} 
                                        fill="white"
                                        style={{
                                          left: `${i * (severity.level === 2 ? 6 : 5)}px`,
                                          transform: `rotate(${i * (severity.level === 3 ? -5 : 0)}deg) scale(${1 - i * 0.05})`,
                                          zIndex: severity.level - i,
                                          filter: `brightness(${1 - i * 0.1})`
                                        }}
                                      />
                                    ))}
                                  </div>
                                ) : (
                                  <Icon className="w-5 h-5 text-white" strokeWidth={2.5} />
                                )}
                              </div>
                              <div className="flex-1 text-left">
                                <div className="font-semibold text-sm text-zinc-900">
                                  {severity.label}
                                </div>
                              </div>
                              <motion.div
                                animate={{ rotate: isExpanded ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <svg className="w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </motion.div>
                            </button>
                            
                            {/* Expandable content */}
                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="overflow-hidden"
                                >
                                  <div className="px-3 py-3 text-xs text-zinc-600 leading-relaxed">
                                    {severity.guideText}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Notes Section */}
            <div className="space-y-3 pt-4">
              <label className="block text-sm font-semibold text-zinc-900">
                Additional notes <span className="text-zinc-500 font-normal">(optional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value.slice(0, 200))}
                placeholder="Add additional details..."
                rows={3}
                className="w-full px-4 py-3 rounded-[16px] border-2 border-zinc-200 focus:border-purple-500 focus:bg-white bg-zinc-50 transition-all outline-none resize-none"
              />
              <div className="text-right text-xs text-zinc-500">
                {notes.length} / 200
              </div>
            </div>

            {/* Context Strip */}
            <div className="p-4 rounded-[16px] bg-zinc-50 border border-zinc-200">
              <div className="text-xs font-semibold text-zinc-700 mb-3">Context (auto-filled)</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <Clock className="w-4 h-4" />
                  <span className="px-2 py-1 rounded-md bg-purple-100 text-purple-700 text-xs font-semibold">
                    Period 2
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <BookOpen className="w-4 h-4" />
                  <span className="px-2 py-1 rounded-md bg-purple-100 text-purple-700 text-xs font-semibold">
                    Arabic Language
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <Users className="w-4 h-4" />
                  <span className="px-2 py-1 rounded-md bg-purple-100 text-purple-700 text-xs font-semibold">
                    Grade 7-10
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <MapPin className="w-4 h-4" />
                  <span className="px-2 py-1 rounded-md bg-purple-100 text-purple-700 text-xs font-semibold">
                    Room 207
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="sticky bottom-0 bg-white/80 backdrop-blur-xl border-t border-zinc-200/50 p-6"
      >
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button
            onClick={onBack}
            className="px-6 py-3 rounded-[16px] bg-zinc-100 hover:bg-zinc-200 font-semibold text-zinc-700 transition-colors"
          >
            ← Back
          </button>
          
          <button
            onClick={() => selectedSeverity && onComplete(selectedSeverity, notes)}
            disabled={!canProceed}
            className={`flex-1 py-3 rounded-[16px] font-bold transition-all ${
              canProceed
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 hover:-translate-y-0.5'
                : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
            }`}
          >
            Continue →
          </button>
        </div>
      </motion.div>
    </div>
  );
}
