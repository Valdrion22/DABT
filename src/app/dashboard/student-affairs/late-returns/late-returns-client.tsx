'use client';

import { LateReturnAlerts } from '@/features/student-affairs/components/late-return-alerts';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

interface LateReturnsClientProps {
  schoolId: string;
  userId: string;
}

export function LateReturnsClient({ schoolId, userId }: LateReturnsClientProps) {
  const router = useRouter();
  const { language } = useTranslation();

  useUnifiedRealtime({ schoolId, userId, role: 'student_affairs' });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {language === 'ar' ? 'تنبيهات التأخر في العودة' : 'Late Return Alerts'}
            </h1>
            <p className="text-slate-600 mt-1">
              {language === 'ar' 
                ? 'مراقبة الطلاب المتأخرين في العودة'
                : 'Monitor students with late returns'}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/dashboard/student-affairs')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'عودة' : 'Back'}
          </Button>
        </div>

        <LateReturnAlerts schoolId={schoolId} isRTL={language === 'ar'} />
      </div>
    </div>
  );
}
