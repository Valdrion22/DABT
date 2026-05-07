'use client';

import { Construction } from "lucide-react";
import { useTranslation } from '@/lib/i18n';

export default function ReportsPage() {
  const { t, language } = useTranslation();
  
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
      <Construction className="w-16 h-16 text-muted-foreground mb-4" />
      <h1 className="text-3xl font-bold mb-2">{t.reports.underDevelopment}</h1>
      <p className="text-muted-foreground text-center max-w-md">
        {t.reports.checkBackSoon}
      </p>
    </div>
  );
}
