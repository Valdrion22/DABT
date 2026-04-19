'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Users, Star, AlertTriangle, Sparkles, Zap } from 'lucide-react';
import {
  WizardLayout,
  WizardFooter,
  WizardModeCard,
  WizardStudentCard,
  WizardSuccess,
} from '@/features/shared/wizard';

type DemoStep = 'intro' | 'modes' | 'students' | 'success';

export default function WizardDemo() {
  const [currentStep, setCurrentStep] = useState<DemoStep>('intro');
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [selectedStudents, setSelectedStudents] = useState(new Set<string>());

  const demoStudents = [
    { id: '1', nameAr: 'أحمد محمد', nameEn: 'Ahmed Mohammed', grade: 'Grade 10', section: 'A', stats: { stars: 12, faults: 2 } },
    { id: '2', nameAr: 'فاطمة علي', nameEn: 'Fatima Ali', grade: 'Grade 10', section: 'A', stats: { stars: 18, faults: 0 } },
    { id: '3', nameAr: 'محمد حسن', nameEn: 'Mohammed Hassan', grade: 'Grade 10', section: 'B', stats: { stars: 8, faults: 3 } },
    { id: '4', nameAr: 'سارة أحمد', nameEn: 'Sara Ahmed', grade: 'Grade 10', section: 'B', stats: { stars: 15, faults: 1 } },
  ];

  const stepMap: Record<DemoStep, number> = {
    intro: 0,
    modes: 1,
    students: 2,
    success: 3,
  };

  const handleModeSelect = (mode: string) => {
    setSelectedMode(mode);
    setTimeout(() => setCurrentStep('students'), 600);
  };

  const toggleStudent = (id: string) => {
    const newSet = new Set(selectedStudents);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedStudents(newSet);
  };

  const handleContinue = () => {
    if (currentStep === 'intro') {
      setCurrentStep('modes');
    } else if (currentStep === 'students') {
      setCurrentStep('success');
    }
  };

  const handleBack = () => {
    if (currentStep === 'modes') {
      setCurrentStep('intro');
    } else if (currentStep === 'students') {
      setCurrentStep('modes');
    } else if (currentStep === 'success') {
      setCurrentStep('students');
    }
  };

  const handleReset = () => {
    setCurrentStep('intro');
    setSelectedMode(null);
    setSelectedStudents(new Set());
  };

  if (currentStep === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        <WizardSuccess
          title="Demo Complete! 🎉"
          message="You've experienced the premium wizard system"
          accentColor="purple"
          points={100}
          streak={7}
          onComplete={handleReset}
          onRepeat={() => setCurrentStep('modes')}
          completeBtnText="Start Over"
          repeatBtnText="Try Again"
          showConfetti
        >
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                ✨ What You Experienced
              </h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                  Glass morphism & backdrop blur
                </li>
                <li className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-purple-500" />
                  3D tilt effects & micro-interactions
                </li>
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-purple-500" />
                  Gradient animations & shimmer effects
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                  Spring physics & smooth transitions
                </li>
              </ul>
            </div>
          </motion.div>
        </WizardSuccess>
      </div>
    );
  }

  return (
    <WizardLayout
      currentStep={stepMap[currentStep]}
      totalSteps={4}
      title="Premium Wizard Demo"
      subtitle={`Step ${stepMap[currentStep] + 1} of 4`}
      onBack={currentStep !== 'intro' ? handleBack : undefined}
      accentColor="purple"
      showSparkles
    >
      {/* Intro Step */}
      {currentStep === 'intro' && (
        <div className="space-y-8">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <motion.div
              className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-500 to-purple-700 mb-6 shadow-2xl"
              animate={{
                rotate: [0, 5, -5, 0],
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <Sparkles className="w-12 h-12 text-white" />
            </motion.div>
            
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">
              Welcome to the Future
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Experience a wizard system designed with inspiration from Apple, Google, Samsung, Notion, and Duolingo.
              Every interaction is crafted for delight.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Sparkles,
                title: 'Beautiful',
                description: 'Glass morphism, gradients, and smooth animations',
                color: 'from-purple-500 to-purple-700',
              },
              {
                icon: Zap,
                title: 'Fast',
                description: 'GPU-accelerated, 60fps, optimized performance',
                color: 'from-pink-500 to-pink-700',
              },
              {
                icon: Star,
                title: 'Delightful',
                description: 'Micro-interactions, celebrations, and feedback',
                color: 'from-indigo-500 to-indigo-700',
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="p-6 rounded-3xl bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="p-6 rounded-3xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-100 dark:border-purple-800"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-center text-purple-700 dark:text-purple-300">
              🎨 <strong>Pro Tip:</strong> Hover over cards to see 3D tilt effects. Watch for shimmer animations and glow effects.
            </p>
          </motion.div>
        </div>
      )}

      {/* Mode Selection Step */}
      {currentStep === 'modes' && (
        <div className="space-y-6">
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent">
              Choose Your Mode
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Select how you want to proceed with the wizard
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <WizardModeCard
              icon={User}
              title="Single Mode"
              description="Process one item at a time with focused attention"
              examples={[
                'Individual processing',
                'Detailed attention',
                'Step-by-step workflow',
              ]}
              gradient={{
                from: '#FF9500',
                via: '#FF6B00',
                to: '#FF3B00',
              }}
              onClick={() => handleModeSelect('single')}
              delay={0}
            />

            <WizardModeCard
              icon={Users}
              title="Group Mode"
              description="Process multiple items together efficiently"
              examples={[
                'Batch processing',
                'Time efficient',
                'Bulk operations',
              ]}
              gradient={{
                from: '#A855F7',
                via: '#9333EA',
                to: '#7E22CE',
              }}
              badge="Popular"
              onClick={() => handleModeSelect('group')}
              delay={0.1}
            />
          </div>
        </div>
      )}

      {/* Student Selection Step */}
      {currentStep === 'students' && (
        <div className="space-y-6">
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent">
              Select Students
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Choose one or more students to continue
            </p>
          </motion.div>

          <div className="grid gap-4">
            {demoStudents.map((student, index) => (
              <WizardStudentCard
                key={student.id}
                id={student.id}
                nameAr={student.nameAr}
                nameEn={student.nameEn}
                grade={student.grade}
                section={student.section}
                isSelected={selectedStudents.has(student.id)}
                onSelect={() => toggleStudent(student.id)}
                stats={student.stats}
                accentColor="purple"
                delay={index * 0.05}
              />
            ))}
          </div>

          <motion.div
            className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-100 dark:border-blue-800"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-sm text-blue-700 dark:text-blue-300 text-center">
              💡 Click on cards to select. Notice the smooth animations and selection effects.
            </p>
          </motion.div>
        </div>
      )}

      {/* Footer */}
      <WizardFooter
        onBack={currentStep !== 'intro' ? handleBack : undefined}
        onContinue={handleContinue}
        canProceed={
          currentStep === 'intro' ||
          (currentStep === 'modes' && selectedMode !== null) ||
          (currentStep === 'students' && selectedStudents.size > 0)
        }
        continueText={currentStep === 'students' ? 'Complete' : 'Continue'}
        accentColor="purple"
        showCount={currentStep === 'students'}
        count={selectedStudents.size}
        isLastStep={currentStep === 'students'}
      />
    </WizardLayout>
  );
}
