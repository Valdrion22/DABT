'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Droplet, 
  Heart, 
  Building2, 
  BookOpen, 
  GraduationCap,
  ChevronRight,
  X,
  GripVertical,
  Users
} from 'lucide-react';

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
  destinations: Destination[];
  onComplete: (assignments: StudentAssignment[]) => void;
  onBack: () => void;
}

const ICON_MAP: Record<string, any> = {
  droplet: Droplet,
  heart: Heart,
  building: Building2,
  book: BookOpen,
  graduation: GraduationCap,
};

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; gradient: string; light: string }> = {
  blue: {
    bg: 'bg-blue-50',
    border: 'border-blue-500',
    text: 'text-blue-600',
    gradient: 'from-blue-500 to-blue-600',
    light: 'bg-blue-100',
  },
  red: {
    bg: 'bg-red-50',
    border: 'border-red-500',
    text: 'text-red-600',
    gradient: 'from-red-500 to-red-600',
    light: 'bg-red-100',
  },
  purple: {
    bg: 'bg-purple-50',
    border: 'border-purple-500',
    text: 'text-purple-600',
    gradient: 'from-purple-500 to-purple-600',
    light: 'bg-purple-100',
  },
  green: {
    bg: 'bg-green-50',
    border: 'border-green-500',
    text: 'text-green-600',
    gradient: 'from-green-500 to-green-600',
    light: 'bg-green-100',
  },
  orange: {
    bg: 'bg-orange-50',
    border: 'border-orange-500',
    text: 'text-orange-600',
    gradient: 'from-orange-500 to-orange-600',
    light: 'bg-orange-100',
  },
};

export function ExitWizardStep3({ students, destinations, onComplete, onBack }: Props) {
  const [assignments, setAssignments] = useState<Map<number, string>>(new Map());
  const [selectedStudents, setSelectedStudents] = useState<Set<number>>(new Set());
  const [draggedStudents, setDraggedStudents] = useState<number[]>([]);

  const handleStudentClick = (studentId: number, event: React.MouseEvent) => {
    if (event.detail === 2) {
      // Double click - toggle selection
      setSelectedStudents(prev => {
        const newSet = new Set(prev);
        if (newSet.has(studentId)) {
          newSet.delete(studentId);
        } else {
          newSet.add(studentId);
        }
        return newSet;
      });
    }
  };

  const handleSelectAll = (assigned: boolean) => {
    const studentsToSelect = students
      .filter(s => assigned ? assignments.has(s.id) : !assignments.has(s.id))
      .map(s => s.id);
    setSelectedStudents(new Set(studentsToSelect));
  };

  const handleDragStart = (studentId: number) => {
    if (selectedStudents.has(studentId)) {
      setDraggedStudents(Array.from(selectedStudents));
    } else {
      setDraggedStudents([studentId]);
    }
  };

  const handleDrop = (destinationId: string, event?: React.DragEvent | React.TouchEvent) => {
    if (event) {
      event.preventDefault();
    }
    setAssignments(prev => {
      const newMap = new Map(prev);
      draggedStudents.forEach(id => {
        newMap.set(id, destinationId);
      });
      return newMap;
    });
    setSelectedStudents(new Set());
    setDraggedStudents([]);
  };

  const handleTouchStart = (studentId: number) => {
    if (selectedStudents.has(studentId)) {
      setDraggedStudents(Array.from(selectedStudents));
    } else {
      setDraggedStudents([studentId]);
    }
  };

  const handleTouchEnd = (destinationId: string, event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    const dropZone = element?.closest('[data-drop-zone]');
    
    if (dropZone) {
      const destId = dropZone.getAttribute('data-destination-id');
      if (destId) {
        handleDrop(destId);
      }
    } else {
      // Reset if not dropped on a valid zone
      setDraggedStudents([]);
    }
  };

  const handleRemoveAssignment = (studentId: number) => {
    setAssignments(prev => {
      const newMap = new Map(prev);
      newMap.delete(studentId);
      return newMap;
    });
  };

  const handleContinue = () => {
    const finalAssignments: StudentAssignment[] = Array.from(assignments.entries()).map(
      ([studentId, destinationId]) => {
        const dest = destinations.find(d => d.id === destinationId)!;
        return {
          studentId,
          destinationId,
          duration: dest.defaultDuration,
        };
      }
    );
    onComplete(finalAssignments);
  };

  const unassignedStudents = students.filter(s => !assignments.has(s.id));
  const canProceed = assignments.size === students.length;

  return (
    <div className="h-screen bg-gradient-to-br from-zinc-50 via-white to-purple-50/30 overflow-hidden">
      {/* Floating Header */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-6xl px-6">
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
              <div className="text-sm font-semibold text-zinc-900">Assign Destinations</div>
              <div className="text-xs text-zinc-500 font-medium">Step 3 of 3</div>
            </div>
            
            <div className="w-11" />
          </div>
          
          {/* Progress Bar */}
          <div className="h-1.5 bg-zinc-100">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%]"
              initial={{ width: '66.66%' }}
              animate={{ 
                width: '100%',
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
      <div className="pt-32 pb-32 px-6 max-w-6xl mx-auto overflow-y-auto scrollbar-hide" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-zinc-900">Assign Students</h1>
              <p className="text-zinc-600">
                Drag students to destinations • Double-click to select multiple • {assignments.size}/{students.length} assigned
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Destinations Column */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-zinc-900">Destinations</h2>
                  <div className="text-sm text-zinc-500">{destinations.length} locations</div>
                </div>

                {destinations.map((dest, index) => {
                  const Icon = ICON_MAP[dest.icon];
                  const colors = COLOR_MAP[dest.color];
                  const assignedToThis = students.filter(s => assignments.get(s.id) === dest.id);

                  return (
                    <motion.div
                      key={dest.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      data-drop-zone="true"
                      data-destination-id={dest.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(dest.id, e)}
                      onTouchEnd={(e) => handleTouchEnd(dest.id, e)}
                      className={`rounded-3xl ${colors.bg} border-2 ${colors.border} p-6 space-y-4 transition-all hover:shadow-lg touch-none`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center shadow-lg`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className={`text-lg font-semibold ${colors.text}`}>{dest.name}</div>
                          <div className="text-sm text-zinc-500">{dest.defaultDuration} minutes</div>
                        </div>
                        <div className={`px-3 py-1 rounded-full ${colors.light} ${colors.text} text-sm font-semibold`}>
                          {assignedToThis.length}
                        </div>
                      </div>

                      {/* Assigned Students */}
                      {assignedToThis.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-zinc-200/50">
                          {assignedToThis.map(student => (
                            <motion.div
                              key={student.id}
                              layout
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              className="flex items-center gap-3 p-3 bg-white rounded-xl"
                            >
                              <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${colors.gradient} flex items-center justify-center text-white text-sm font-semibold`}>
                                {student.name.charAt(0)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-zinc-900 truncate">{student.name}</div>
                                <div className="text-xs text-zinc-500">Grade {student.grade}</div>
                              </div>
                              <button
                                onClick={() => handleRemoveAssignment(student.id)}
                                className="w-7 h-7 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-colors"
                              >
                                <X className="w-4 h-4 text-zinc-600" />
                              </button>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      {/* Drop Zone Hint */}
                      {assignedToThis.length === 0 && (
                        <div className="text-center py-6 border-2 border-dashed border-zinc-300 rounded-xl">
                          <Users className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                          <div className="text-sm text-zinc-500">Drag students here</div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* Unassigned Students Column */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-zinc-900">Unassigned Students</h2>
                  <button
                    onClick={() => handleSelectAll(false)}
                    className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                  >
                    Select All
                  </button>
                </div>

                <div className="space-y-2">
                  {unassignedStudents.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="rounded-3xl bg-green-50 border-2 border-green-500 p-12 text-center"
                    >
                      <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div className="text-xl font-semibold text-green-900 mb-2">All Set!</div>
                      <div className="text-green-700">All students have been assigned</div>
                    </motion.div>
                  ) : (
                    unassignedStudents.map((student, index) => {
                      const isSelected = selectedStudents.has(student.id);
                      
                      return (
                        <motion.div
                          key={student.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ delay: index * 0.03 }}
                          draggable
                          onDragStart={() => handleDragStart(student.id)}
                          onTouchStart={() => handleTouchStart(student.id)}
                          onClick={(e) => handleStudentClick(student.id, e)}
                          className={`flex items-center gap-3 p-4 rounded-2xl cursor-move transition-all touch-none select-none ${
                            isSelected
                              ? 'bg-purple-50 border-2 border-purple-500 shadow-lg'
                              : 'bg-white border-2 border-zinc-200 hover:border-zinc-300 hover:shadow-md'
                          }`}
                        >
                          <GripVertical className={`w-5 h-5 ${isSelected ? 'text-purple-500' : 'text-zinc-400'}`} />
                          
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                            isSelected
                              ? 'bg-purple-500 text-white'
                              : 'bg-zinc-100 text-zinc-600'
                          }`}>
                            {student.name.charAt(0)}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-zinc-900 truncate">{student.name}</div>
                            <div className="text-sm text-zinc-500">Grade {student.grade} - Section {student.section}</div>
                          </div>
                          
                          {isSelected && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center"
                            >
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </motion.div>
                          )}
                        </motion.div>
                      );
                    })
                  )}
                </div>

                {selectedStudents.size > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="sticky bottom-4 p-4 bg-purple-50 border-2 border-purple-500 rounded-2xl"
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-purple-900">
                        {selectedStudents.size} student{selectedStudents.size > 1 ? 's' : ''} selected
                      </div>
                      <button
                        onClick={() => setSelectedStudents(new Set())}
                        className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                      >
                        Clear
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
      </div>

      {/* Floating Footer */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-6xl px-6">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 p-4"
        >
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="px-6 py-3.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 font-semibold text-zinc-700 transition-all hover:scale-105 active:scale-95"
            >
              Back
            </button>
            
            <button
              onClick={handleContinue}
              disabled={!canProceed}
              className={`flex-1 py-3.5 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                canProceed
                  ? 'bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%] text-white shadow-xl shadow-purple-500/40 hover:shadow-2xl hover:shadow-purple-500/50 hover:scale-[1.02] active:scale-[0.98]'
                  : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
              }`}
              style={canProceed ? { animation: 'gradient-shift 3s ease infinite' } : {}}
            >
              Complete Assignment
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
