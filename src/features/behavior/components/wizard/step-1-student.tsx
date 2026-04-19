'use client';

import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useState } from 'react';
import { QrCode, Users, Search, Zap } from 'lucide-react';
import { useStudents } from '@/lib/data/students';

interface Step1StudentProps {
  selectedStudentId: number | null;
  onSelectStudent: (studentId: number) => void;
  onContinue: () => void;
  onSwitchToScanner: () => void;
}

export function Step1Student({
  selectedStudentId,
  onSelectStudent,
  onContinue,
  onSwitchToScanner
}: Step1StudentProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const { data: students = [], isLoading } = useStudents();

  const filteredStudents = students.filter(student => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      student.full_name_ar?.toLowerCase().includes(query) ||
      student.full_name_en?.toLowerCase().includes(query) ||
      student.student_number?.toString().includes(query)
    );
  }).slice(0, 20);

  const handleStudentSelect = (studentId: number) => {
    onSelectStudent(studentId);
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
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 mb-4 shadow-lg"
        >
          <Users className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Who?</h2>
        <p className="text-lg text-gray-600">Select the student or scan their card</p>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onSwitchToScanner}
          className="p-6 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg"
        >
          <QrCode className="w-10 h-10 mx-auto mb-3" />
          <p className="text-base font-bold">Scan Card</p>
          <p className="text-xs opacity-90 mt-1">Quick & Easy</p>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="p-6 rounded-2xl bg-white border-2 border-gray-200 shadow-lg"
        >
          <Users className="w-10 h-10 mx-auto mb-3 text-gray-700" />
          <p className="text-base font-bold text-gray-900">Browse List</p>
          <p className="text-xs text-gray-600 mt-1">Search manually</p>
        </motion.button>
      </div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="relative"
      >
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name or number..."
          className="w-full pl-12 pr-4 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:outline-none transition-all"
        />
      </motion.div>

      {/* Student List */}
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No students found</p>
          </div>
        ) : (
          <>
            {!searchQuery && (
              <p className="text-sm font-semibold text-gray-500 mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Recent Students
              </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {filteredStudents.map((student, index) => (
                <StudentCard
                  key={student.id}
                  student={student}
                  isSelected={selectedStudentId === student.id}
                  onSelect={() => handleStudentSelect(student.id)}
                  delay={index * 0.02}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Premium Student Card Component
interface StudentCardProps {
  student: any;
  isSelected: boolean;
  onSelect: () => void;
  delay: number;
}

function StudentCard({ student, isSelected, onSelect, delay }: StudentCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-50, 50], [5, -5]);
  const rotateY = useTransform(x, [-50, 50], [-5, 5]);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((event.clientX - centerX) / 10);
    y.set((event.clientY - centerY) / 10);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  }

  const colors = { main: '#3B82F6', light: '#DBEAFE', glow: 'rgba(59, 130, 246, 0.3)' };

  return (
    <motion.div
      className="relative group cursor-pointer"
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', damping: 20, stiffness: 200, delay }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1000, rotateX, rotateY }}
    >
      {/* Selection Glow */}
      {isSelected && (
        <motion.div
          className="absolute -inset-1 rounded-3xl"
          style={{
            background: `linear-gradient(135deg, ${colors.main}, ${colors.main}80)`,
            filter: 'blur(15px)',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 0.3 }}
        />
      )}

      {/* Card Container */}
      <div
        className={`relative overflow-hidden rounded-3xl border-2 transition-all duration-300 ${
          isSelected
            ? 'border-transparent shadow-2xl'
            : 'border-gray-200 hover:border-gray-300 shadow-lg'
        }`}
        style={{
          background: isSelected
            ? `linear-gradient(135deg, ${colors.light}, white)`
            : 'white',
        }}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, ${colors.main} 1px, transparent 0)`,
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        {/* Shimmer Effect */}
        {(isHovered || isSelected) && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          />
        )}

        {/* Content */}
        <div className="relative p-5">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <motion.div
              className="relative"
              animate={{ scale: isSelected ? [1, 1.1, 1] : 1 }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              <div
                className={`w-16 h-16 rounded-2xl overflow-hidden transition-all duration-300 ${
                  isSelected ? 'ring-2' : 'ring-0'
                }`}
                style={{
                  '--tw-ring-color': isSelected ? colors.main : 'transparent',
                } as React.CSSProperties}
              >
                <div
                  className="w-full h-full flex items-center justify-center text-2xl font-bold text-white"
                  style={{
                    background: `linear-gradient(135deg, ${colors.main}, ${colors.main}CC)`,
                  }}
                >
                  {student.full_name_ar?.charAt(0) || '?'}
                </div>
              </div>

              {/* Selection Checkmark */}
              <motion.div
                className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-lg"
                style={{ background: isSelected ? colors.main : '#E5E7EB' }}
                initial={false}
                animate={{
                  scale: isSelected ? [0, 1.2, 1] : 1,
                  rotate: isSelected ? [0, 180, 360] : 0,
                }}
                transition={{ type: 'spring', damping: 15, stiffness: 300 }}
              >
                <svg
                  className={`w-4 h-4 transition-colors duration-300 ${
                    isSelected ? 'text-white' : 'text-gray-400'
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            </motion.div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <motion.h4
                className="text-lg font-bold text-gray-900 mb-1 truncate"
                animate={{ x: isSelected ? [0, 2, 0] : 0 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
                dir="rtl"
              >
                {student.full_name_ar}
              </motion.h4>
              <p className="text-sm text-gray-500 mb-2 truncate">
                {student.full_name_en || `Grade ${student.grade_level}`}
              </p>
              
              <div className="flex items-center gap-2">
                <span
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                  style={{
                    background: isSelected ? colors.main : '#F3F4F6',
                    color: isSelected ? 'white' : '#6B7280',
                  }}
                >
                  Grade {student.grade_level}
                </span>
                <span
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                  style={{
                    background: isSelected ? colors.main : '#F3F4F6',
                    color: isSelected ? 'white' : '#6B7280',
                  }}
                >
                  #{student.student_number}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Accent Line */}
        {isSelected && (
          <motion.div
            className="h-1"
            style={{
              background: `linear-gradient(90deg, ${colors.main}, ${colors.main}80, ${colors.main})`,
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        )}
      </div>
    </motion.div>
  );
}
