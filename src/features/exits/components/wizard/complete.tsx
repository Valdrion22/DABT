'use client';

import { motion } from 'framer-motion';
import { Check, Droplet, Heart, Building2, BookOpen, GraduationCap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

interface Student {
  id: number;
  name: string;
  grade: string;
  section: string;
}

interface Destination {
  id: string;
  name: string;
  icon: string;
  defaultDuration: number;
  color: string;
}

interface StudentAssignment {
  studentId: number;
  destinationId: string;
  duration: number;
}

interface Props {
  students: Student[];
  assignments: StudentAssignment[];
  destinations: Destination[];
  onDone: () => void;
}

const ICON_MAP: Record<string, any> = {
  droplet: Droplet,
  heart: Heart,
  building: Building2,
  book: BookOpen,
  graduation: GraduationCap,
};

const COLOR_MAP: Record<string, { gradient: string; light: string }> = {
  blue: { gradient: 'from-blue-500 to-blue-600', light: 'bg-blue-50' },
  red: { gradient: 'from-red-500 to-red-600', light: 'bg-red-50' },
  purple: { gradient: 'from-purple-500 to-purple-600', light: 'bg-purple-50' },
  green: { gradient: 'from-green-500 to-green-600', light: 'bg-green-50' },
  orange: { gradient: 'from-orange-500 to-orange-600', light: 'bg-orange-50' },
};

export function ExitWizardComplete({ students, assignments, destinations, onDone }: Props) {
  useEffect(() => {
    // Trigger confetti animation
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ['#8B5CF6', '#A78BFA', '#C4B5FD'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ['#8B5CF6', '#A78BFA', '#C4B5FD'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  const groupedAssignments = destinations.map(dest => ({
    destination: dest,
    students: assignments
      .filter(a => a.destinationId === dest.id)
      .map(a => students.find(s => s.id === a.studentId)!)
      .filter(Boolean),
  })).filter(group => group.students.length > 0);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gradient-to-br from-purple-50 via-white to-purple-50">
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="max-w-2xl w-full space-y-8"
        >
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
            className="flex justify-center"
          >
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-2xl shadow-green-500/50">
                <Check className="w-16 h-16 text-white" strokeWidth={3} />
              </div>
              <motion.div
                className="absolute inset-0 rounded-full bg-green-500"
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            </div>
          </motion.div>

          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center space-y-3"
          >
            <h1 className="text-4xl font-bold text-zinc-900">Exit Approved!</h1>
            <p className="text-lg text-zinc-600">
              {students.length} student{students.length > 1 ? 's' : ''} can now proceed to their destination{students.length > 1 ? 's' : ''}
            </p>
          </motion.div>

          {/* Summary Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            {groupedAssignments.map((group, index) => {
              const Icon = ICON_MAP[group.destination.icon];
              const colors = COLOR_MAP[group.destination.color];

              return (
                <motion.div
                  key={group.destination.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className={`rounded-3xl ${colors.light} border-2 border-zinc-200 p-6 space-y-4`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center shadow-lg`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xl font-semibold text-zinc-900">{group.destination.name}</div>
                      <div className="text-sm text-zinc-600">
                        {group.students.length} student{group.students.length > 1 ? 's' : ''} • {group.destination.defaultDuration} minutes
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {group.students.map(student => (
                      <div
                        key={student.id}
                        className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-zinc-200"
                      >
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${colors.gradient} flex items-center justify-center text-white text-sm font-semibold`}>
                          {student.name.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-zinc-900">{student.name}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Action Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <button
              onClick={onDone}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold text-lg shadow-xl shadow-purple-500/30 hover:shadow-2xl hover:shadow-purple-500/40 transition-all"
            >
              Done
            </button>
          </motion.div>

          {/* Additional Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center text-sm text-zinc-500"
          >
            Students will be notified and tracked during their exit
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
