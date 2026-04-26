/**
 * Transfer Result Sheet
 * Shows transfer request form
 */

'use client';

import { useState, useEffect } from 'react';
import { SheetContainer } from './sheet-container';
import { Student } from '@/lib/scanner/types';
import { motion } from 'framer-motion';
import { Search, Loader2, UserCircle, Smartphone } from 'lucide-react';
import { apiService } from '@/lib/services/api.service';
import { useAuth } from '@/lib/contexts/auth-context';

export interface TransferResultSheetProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  currentTeacher: {
    id: string;
    name: string;
    class: string;
  };
  onSendTransfer: (destinationTeacherId: string, reason?: string) => void;
}

export function TransferResultSheet({
  isOpen,
  onClose,
  student,
  currentTeacher,
  onSendTransfer,
}: TransferResultSheetProps) {
  const { session } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [teachers, setTeachers] = useState<Array<{
    id: string;
    name: string;
    class: string;
  }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch teachers when sheet opens
  useEffect(() => {
    if (isOpen && session?.schoolId) {
      setIsLoading(true);
      apiService
        .getTeachers(session.schoolId)
        .then((data) => {
          const formattedTeachers = data.map((teacher: any) => ({
            id: teacher.id.toString(),
            name: teacher?.full_name_ar || teacher.full_name_en || 'Unknown',
            class: teacher.subjects?.join(', ') || teacher.role || 'Teacher',
          }));
          setTeachers(formattedTeachers);
        })
        .catch((error) => {
          console.error('Failed to fetch teachers:', error);
          // Fallback to empty array
          setTeachers([]);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [isOpen, session?.schoolId]);

  const filteredTeachers = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.class.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSend = () => {
    if (selectedTeacher) {
      onSendTransfer(selectedTeacher, reason);
      onClose();
    }
  };

  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} initialHeight="full">
      <div className="pb-6">
        {/* Student Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h2 className="text-xl font-bold text-zinc-900 mb-1">
            {student.fullNameAr}
          </h2>
          {student.fullNameEn && (
            <p className="text-sm text-zinc-500">{student.fullNameEn}</p>
          )}
        </motion.div>

        {/* Transfer Info */}
        <div className="space-y-4 mb-6">
          {/* From */}
          <div className="p-4 bg-zinc-50 rounded-xl">
            <p className="text-xs text-zinc-500 mb-1">من:</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-full flex items-center justify-center border border-blue-200">
                <UserCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1 text-right">
                <p className="text-sm font-semibold text-zinc-900">
                  {currentTeacher.name}
                </p>
                <p className="text-xs text-zinc-500">{currentTeacher.class}</p>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="text-center text-2xl text-zinc-400">⬇</div>

          {/* To */}
          <div>
            <p className="text-xs text-zinc-500 mb-2">إلى:</p>
            
            {/* Search */}
            <div className="relative mb-3">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="text"
                placeholder="ابحث عن معلم..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 pl-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Teacher List */}
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                </div>
              ) : filteredTeachers.length === 0 ? (
                <div className="text-center py-8 text-zinc-500">
                  <p className="text-sm">لا يوجد معلمون</p>
                </div>
              ) : (
                filteredTeachers.map((teacher) => (
                  <button
                    key={teacher.id}
                    onClick={() => setSelectedTeacher(teacher.id)}
                    className={`w-full p-3 rounded-xl border-2 transition-all text-right ${
                      selectedTeacher === teacher.id
                        ? 'bg-purple-50 border-purple-400'
                        : 'bg-white border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    <p className="text-sm font-semibold text-zinc-900">
                      {teacher.name}
                    </p>
                    <p className="text-xs text-zinc-500">{teacher.class}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Reason (optional) */}
        <div className="mb-6">
          <label className="text-xs text-zinc-500 mb-2 block text-right">
            السبب (اختياري):
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="مثال: لحضور درس إضافي..."
            rows={3}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-right resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        {/* Send Button */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleSend}
          disabled={!selectedTeacher}
          className={`w-full py-3.5 rounded-xl font-semibold text-white transition-all ${
            selectedTeacher
              ? 'bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 shadow-lg shadow-purple-500/30'
              : 'bg-zinc-300 cursor-not-allowed'
          }`}
        >
          إرسال طلب النقل
        </motion.button>

        {/* Notification Preview */}
        {selectedTeacher && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl"
          >
            <div className="flex items-center justify-center gap-2 text-xs text-blue-800">
              <Smartphone className="w-4 h-4" />
              <span>سيتم إرسال إشعار للمعلم المستهدف</span>
            </div>
          </motion.div>
        )}
      </div>
    </SheetContainer>
  );
}
