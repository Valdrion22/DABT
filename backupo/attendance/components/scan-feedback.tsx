'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react';

interface ScanFeedbackProps {
  status: 'present' | 'late' | 'critical_late' | 'error';
  message: string;
  studentName?: string;
  onDismiss?: () => void;
}

export function ScanFeedback({
  status,
  message,
  studentName,
  onDismiss,
}: ScanFeedbackProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    
    // Auto-dismiss after 3 seconds
    const timer = setTimeout(() => {
      setVisible(false);
      onDismiss?.();
    }, 3000);

    return () => clearTimeout(timer);
  }, [status, message, onDismiss]);

  if (!visible) return null;

  const config = {
    present: {
      icon: CheckCircle,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-500',
      textColor: 'text-green-900',
      iconColor: 'text-green-600',
    },
    late: {
      icon: AlertCircle,
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-500',
      textColor: 'text-yellow-900',
      iconColor: 'text-yellow-600',
    },
    critical_late: {
      icon: AlertCircle,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-500',
      textColor: 'text-red-900',
      iconColor: 'text-red-600',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-500',
      textColor: 'text-red-900',
      iconColor: 'text-red-600',
    },
  };

  const { icon: Icon, bgColor, borderColor, textColor, iconColor } =
    config[status];

  return (
    <div
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 
        ${bgColor} ${borderColor} border-2 rounded-lg p-4 shadow-lg
        animate-in slide-in-from-top duration-300`}
      style={{ minWidth: '300px', maxWidth: '500px' }}
    >
      <div className="flex items-center gap-3">
        <Icon className={`w-8 h-8 ${iconColor}`} />
        <div className="flex-1">
          {studentName && (
            <div className={`font-semibold ${textColor}`}>{studentName}</div>
          )}
          <div className={`text-sm ${textColor}`}>{message}</div>
        </div>
      </div>
    </div>
  );
}
