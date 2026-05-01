'use client';

import { AdministrativeReferrals } from '@/features/student-affairs/components/administrative-referrals';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface ReferralsClientProps {
  schoolId: string;
  userId: string;
}

export function ReferralsClient({ schoolId }: ReferralsClientProps) {
  const router = useRouter();
  const { language } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {language === 'ar' ? 'الإحالات الإدارية' : 'Administrative Referrals'}
            </h1>
            <p className="text-slate-600 mt-1">
              {language === 'ar' 
                ? 'تتبع وصول الطلاب المحالين'
                : 'Track referred student arrivals'}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/dashboard/student-affairs')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'عودة' : 'Back'}
          </Button>
        </div>

        <AdministrativeReferrals schoolId={schoolId} />
      </div>
    </div>
  );
}
