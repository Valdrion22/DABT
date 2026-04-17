'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  X, 
  MessageSquare, 
  Volume2, 
  Smartphone, 
  BookOpen, 
  AlertCircle, 
  FileText, 
  DoorOpen, 
  Swords, 
  Frown, 
  Ban, 
  Hammer, 
  Cigarette,
  HandHeart,
  Handshake,
  FileCheck,
  Crown,
  Palette,
  Heart,
  Clock,
  Users,
  TrendingUp,
  Lightbulb,
  HeartHandshake,
  CheckCircle2
} from 'lucide-react';
import type { Student, Violation } from './types';

interface Props {
  student: Student;
  behaviorType?: 'positive' | 'negative';
  onComplete: (violation: Violation) => void;
  onBack: () => void;
}

const POSITIVE_BEHAVIORS: Violation[] = [
  { id: 'excellent_participation', label: 'Excellent Participation', labelAr: 'مشاركة ممتازة', icon: HandHeart, iconColor: 'text-blue-600', category: 'classroom' },
  { id: 'helped_classmate', label: 'Helped Classmate', labelAr: 'ساعد زميله', icon: Handshake, iconColor: 'text-purple-600', category: 'classroom' },
  { id: 'perfect_homework', label: 'Perfect Homework', labelAr: 'واجب مثالي', icon: FileCheck, iconColor: 'text-green-600', category: 'classroom' },
  { id: 'leadership', label: 'Leadership', labelAr: 'قيادة', icon: Crown, iconColor: 'text-amber-600', category: 'general' },
  { id: 'creativity', label: 'Creativity', labelAr: 'إبداع', icon: Palette, iconColor: 'text-pink-600', category: 'general' },
  { id: 'respect', label: 'Respectful Behavior', labelAr: 'سلوك محترم', icon: Heart, iconColor: 'text-red-500', category: 'general' },
  { id: 'punctuality', label: 'Perfect Attendance', labelAr: 'حضور مثالي', icon: Clock, iconColor: 'text-blue-600', category: 'general' },
  { id: 'teamwork', label: 'Excellent Teamwork', labelAr: 'عمل جماعي ممتاز', icon: Users, iconColor: 'text-indigo-600', category: 'general' },
  { id: 'improvement', label: 'Great Improvement', labelAr: 'تحسن كبير', icon: TrendingUp, iconColor: 'text-green-600', category: 'general' },
  { id: 'initiative', label: 'Initiative', labelAr: 'مبادرة', icon: Lightbulb, iconColor: 'text-amber-500', category: 'general' },
  { id: 'kindness', label: 'Kindness', labelAr: 'لطف', icon: HeartHandshake, iconColor: 'text-green-500', category: 'general' },
  { id: 'responsibility', label: 'Responsibility', labelAr: 'مسؤولية', icon: CheckCircle2, iconColor: 'text-blue-600', category: 'general' },
];

const NEGATIVE_VIOLATIONS: Violation[] = [
  { id: 'talking', label: 'Talking During Class', labelAr: 'التحدث أثناء الشرح', icon: MessageSquare, iconColor: 'text-orange-600', category: 'classroom' },
  { id: 'disruption', label: 'Disrupting Classmates', labelAr: 'إزعاج الزملاء', icon: Volume2, iconColor: 'text-red-600', category: 'classroom' },
  { id: 'phone', label: 'Using Phone', labelAr: 'استخدام الهاتف', icon: Smartphone, iconColor: 'text-purple-600', category: 'classroom' },
  { id: 'no_materials', label: 'No Materials', labelAr: 'عدم إحضار المواد', icon: BookOpen, iconColor: 'text-blue-600', category: 'classroom' },
  { id: 'inappropriate_response', label: 'Inappropriate Response', labelAr: 'رد غير لائق', icon: AlertCircle, iconColor: 'text-amber-600', category: 'general' },
  { id: 'cheating', label: 'Cheating', labelAr: 'الغش', icon: FileText, iconColor: 'text-red-600', category: 'serious' },
  { id: 'leaving', label: 'Leaving Without Permission', labelAr: 'مغادرة بدون إذن', icon: DoorOpen, iconColor: 'text-orange-600', category: 'general' },
  { id: 'fighting', label: 'Fighting', labelAr: 'الشجار', icon: Swords, iconColor: 'text-red-700', category: 'serious' },
  { id: 'bullying', label: 'Bullying', labelAr: 'التنمر', icon: Frown, iconColor: 'text-red-600', category: 'serious' },
  { id: 'disrespect', label: 'Disrespecting Teacher', labelAr: 'عدم احترام المعلم', icon: Ban, iconColor: 'text-red-700', category: 'serious' },
  { id: 'vandalism', label: 'Vandalism', labelAr: 'التخريب', icon: Hammer, iconColor: 'text-orange-700', category: 'serious' },
  { id: 'smoking', label: 'Smoking', labelAr: 'التدخين', icon: Cigarette, iconColor: 'text-gray-700', category: 'serious' },
];

export function BehaviorWizardStep2({ student, behaviorType = 'negative', onComplete, onBack }: Props) {
  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(null);

  const VIOLATIONS = behaviorType === 'positive' ? POSITIVE_BEHAVIORS : NEGATIVE_VIOLATIONS;

  const handleViolationSelect = (violation: Violation) => {
    setSelectedViolation(violation);
    // Auto-advance after a short delay for visual feedback
    setTimeout(() => {
      onComplete(violation);
    }, 300);
  };

  const _canProceed = selectedViolation !== null;

  return (
    <div className="h-screen bg-gradient-to-br from-zinc-50 via-white to-purple-50/30 overflow-hidden">
      {/* Floating Header */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6">
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 overflow-hidden"
        >
          <div className="px-6 py-4 flex items-center justify-between">
            <button
              onClick={onBack}
              className="w-11 h-11 rounded-2xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            >
              <X className="w-5 h-5 text-zinc-700" />
            </button>
            
            <div className="text-center">
              <div className="text-sm font-semibold text-zinc-900">
                {behaviorType === 'positive' ? '⭐ Positive' : '⚠️ Negative'} Behavior
              </div>
              <div className="text-xs text-zinc-500 font-medium">Step 2 of 4</div>
            </div>
            
            <div className="w-11" />
          </div>
          
          {/* Progress Bar */}
          <div className="h-1.5 bg-zinc-100">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%]"
              initial={{ width: '25%', backgroundPosition: '0% 50%' }}
              animate={{ 
                width: '50%',
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
              }}
              transition={{ 
                width: { duration: 0.5, ease: 'easeOut' },
                backgroundPosition: { duration: 3, repeat: Infinity, ease: 'linear' }
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Scrollable Content */}
      <div className="pt-32 pb-32 px-6 max-w-2xl mx-auto overflow-y-auto scrollbar-hide" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
        <div className="max-w-2xl mx-auto px-4 py-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
            suppressHydrationWarning
          >
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-zinc-900">
                {behaviorType === 'positive' ? 'What did they do well?' : 'What happened?'}
              </h1>
              <p className="text-zinc-600">
                {behaviorType === 'positive' 
                  ? 'Pick the positive behavior to recognize'
                  : 'Select the behavior that needs attention'
                }
              </p>
            </div>

            {/* Selected Student Info */}
            <div className="p-4 rounded-2xl bg-white border-2 border-zinc-200 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  behaviorType === 'positive'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {student.nameAr.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-zinc-900 truncate" dir="rtl">{student.nameAr}</div>
                  <div className="text-sm text-zinc-500">Grade {student.grade}-{student.section}</div>
                </div>
              </div>
            </div>

            {/* Violation Grid - Responsive for all screen sizes */}
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2 md:gap-3">
              {VIOLATIONS.map((violation, index) => {
                const isSelected = selectedViolation?.id === violation.id;
                
                return (
                  <motion.button
                    key={violation.id}
                    onClick={() => handleViolationSelect(violation)}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className={`relative p-3 md:p-4 rounded-2xl flex flex-col items-center gap-1.5 md:gap-2 transition-all ${
                      isSelected
                        ? behaviorType === 'positive'
                          ? 'bg-green-50 border-2 border-green-500 shadow-lg shadow-green-500/20'
                          : 'bg-red-50 border-2 border-red-500 shadow-lg shadow-red-500/20'
                        : 'bg-white border-2 border-zinc-200 hover:border-zinc-300'
                    }`}
                    whileTap={{ scale: 0.95 }}
                  >
                    {/* Icon */}
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
                      isSelected 
                        ? behaviorType === 'positive' 
                          ? 'bg-green-100' 
                          : 'bg-red-100'
                        : 'bg-zinc-50'
                    }`}>
                      <violation.icon className={`w-7 h-7 ${violation.iconColor}`} />
                    </div>
                    
                    {/* Label */}
                    <div className="text-xs font-semibold text-zinc-900 text-center leading-tight line-clamp-2">
                      {violation.label}
                    </div>
                    
                    {/* Checkmark */}
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center ${
                          behaviorType === 'positive' ? 'bg-green-500' : 'bg-red-500'
                        }`}
                      >
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
    </div>
  );
}
