/**
 * Card Issue Result Sheet
 * Shows card issuance form for Student Affairs
 */

'use client';

import { useState } from 'react';
import { SheetContainer } from './sheet-container';
import { Student } from '@/lib/scanner/types';
import { motion } from 'framer-motion';
import { Ticket, Hospital, FileText } from 'lucide-react';

export interface CardIssueResultSheetProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  currentCardStatus?: {
    hasCard: boolean;
    cardType?: 'standard' | 'medical';
    issuedDate?: string;
    expiryDate?: string;
  };
  onIssueCard: (cardType: 'standard' | 'medical', reason: string) => void;
}

export function CardIssueResultSheet({
  isOpen,
  onClose,
  student,
  currentCardStatus,
  onIssueCard,
}: CardIssueResultSheetProps) {
  const [cardType, setCardType] = useState<'standard' | 'medical'>('standard');
  const [reason, setReason] = useState<string>('');

  const reasons = [
    { value: 'lost', label: 'بطاقة مفقودة', labelEn: 'Lost' },
    { value: 'damaged', label: 'بطاقة تالفة', labelEn: 'Damaged' },
    { value: 'renewal', label: 'تجديد', labelEn: 'Renewal' },
    { value: 'first_time', label: 'أول مرة', labelEn: 'First Time' },
  ];

  const handleIssue = () => {
    if (reason) {
      onIssueCard(cardType, reason);
      onClose();
    }
  };

  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} initialHeight="full">
      <div className="pb-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-100 to-purple-50 rounded-3xl mb-3 shadow-lg">
            <Ticket className="w-10 h-10 text-purple-600" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900 mb-1">
            إصدار بطاقة جديدة
          </h2>
          <p className="text-sm text-zinc-500">Card Issuance</p>
        </motion.div>

        {/* Student Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 bg-purple-50 border border-purple-200 rounded-xl mb-6"
        >
          <h3 className="text-lg font-bold text-purple-900 mb-1">
            {student.fullNameAr}
          </h3>
          {student.fullNameEn && (
            <p className="text-sm text-purple-600">{student.fullNameEn}</p>
          )}
          <p className="text-xs text-purple-500 mt-2">
            الصف {student.grade} {student.section} • ID: {student.id}
          </p>
        </motion.div>

        {/* Current Card Status */}
        {currentCardStatus?.hasCard && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 bg-zinc-50 rounded-xl mb-6"
          >
            <p className="text-xs text-zinc-500 mb-2">البطاقة الحالية:</p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  {currentCardStatus.cardType === 'medical' ? 'بطاقة طبية' : 'بطاقة عادية'}
                </p>
                <p className="text-xs text-zinc-500">
                  صدرت: {currentCardStatus.issuedDate}
                </p>
              </div>
              <div className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium">
                نشطة
              </div>
            </div>
          </motion.div>
        )}

        {/* Card Type Selection */}
        <div className="mb-6">
          <p className="text-sm text-zinc-600 mb-3">نوع البطاقة:</p>
          <div className="grid grid-cols-2 gap-3">
            <CardTypeButton
              type="standard"
              icon={<Ticket className="w-8 h-8 text-purple-600" />}
              label="عادية"
              labelEn="Standard"
              isSelected={cardType === 'standard'}
              onClick={() => setCardType('standard')}
            />
            <CardTypeButton
              type="medical"
              icon={<Hospital className="w-8 h-8 text-red-600" />}
              label="طبية"
              labelEn="Medical"
              isSelected={cardType === 'medical'}
              onClick={() => setCardType('medical')}
            />
          </div>
        </div>

        {/* Reason Selection */}
        <div className="mb-6">
          <p className="text-sm text-zinc-600 mb-3">السبب:</p>
          <div className="space-y-2">
            {reasons.map((r) => (
              <button
                key={r.value}
                onClick={() => setReason(r.value)}
                className={`w-full p-3 rounded-xl border-2 transition-all text-right ${
                  reason === r.value
                    ? 'bg-purple-50 border-purple-400'
                    : 'bg-white border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <p className="text-sm font-semibold text-zinc-900">{r.label}</p>
                <p className="text-xs text-zinc-500">{r.labelEn}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Issue Button */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleIssue}
          disabled={!reason}
          className={`w-full py-3.5 rounded-xl font-semibold text-white transition-all ${
            reason
              ? 'bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 shadow-lg shadow-purple-500/30'
              : 'bg-zinc-300 cursor-not-allowed'
          }`}
        >
          إصدار البطاقة
        </motion.button>

        {/* Audit Log Notice */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl"
        >
          <div className="flex items-center justify-center gap-2 text-xs text-blue-800">
            <FileText className="w-4 h-4" />
            <span>سيتم تسجيل هذا الإجراء في سجل شؤون الطلاب</span>
          </div>
        </motion.div>
      </div>
    </SheetContainer>
  );
}

interface CardTypeButtonProps {
  type: 'standard' | 'medical';
  icon: React.ReactNode;
  label: string;
  labelEn: string;
  isSelected: boolean;
  onClick: () => void;
}

function CardTypeButton({
  icon,
  label,
  labelEn,
  isSelected,
  onClick,
}: CardTypeButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`p-4 rounded-xl border-2 transition-all ${
        isSelected
          ? 'bg-purple-50 border-purple-400'
          : 'bg-white border-zinc-200 hover:border-zinc-300'
      }`}
    >
      <div className="flex justify-center mb-2">{icon}</div>
      <p className={`text-sm font-semibold ${isSelected ? 'text-purple-900' : 'text-zinc-700'}`}>
        {label}
      </p>
      <p className={`text-xs ${isSelected ? 'text-purple-600' : 'text-zinc-400'}`}>
        {labelEn}
      </p>
    </motion.button>
  );
}
