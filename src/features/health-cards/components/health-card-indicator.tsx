'use client';

import { useEffect, useState } from 'react';
import { Heart, Clock, Shield } from 'lucide-react';
import { getActiveHealthCard } from '@/lib/health-cards/client';
import { HealthCard } from '@/lib/health-cards/types';
import { getHealthCardTemplate } from '@/lib/health-cards/templates';

interface HealthCardIndicatorProps {
  studentId: number;
  isRTL?: boolean;
  compact?: boolean;
}

export function HealthCardIndicator({ studentId, isRTL = true, compact = false }: HealthCardIndicatorProps) {
  const [healthCard, setHealthCard] = useState<HealthCard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHealthCard() {
      try {
        const card = await getActiveHealthCard(studentId);
        setHealthCard(card);
      } catch (error) {

        console.error('Error fetching health card:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchHealthCard();
  }, [studentId]);

  if (loading) {
    return null;
  }

  if (!healthCard) {
    return null;
  }

  const template = getHealthCardTemplate(healthCard.condition_type);

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-pink-50 border border-pink-200">
        <Heart className="w-4 h-4 text-pink-600" />
        <span className="text-xs font-bold text-pink-700">
          {isRTL ? 'بطاقة صحية نشطة' : 'Health Card Active'}
        </span>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-200">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center flex-shrink-0">
          <Heart className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-bold text-slate-800">
              {isRTL ? 'بطاقة صحية نشطة' : 'Active Health Card'}
            </h4>
            {template && (
              <span className="text-lg">{template.icon}</span>
            )}
          </div>
          
          <div className="space-y-1 text-sm">
            {template && (
              <div className="font-semibold text-slate-700">
                {isRTL ? template.name_ar : template.name_en}
              </div>
            )}
            
            {healthCard.extra_time_minutes > 0 && (
              <div className="flex items-center gap-2 text-slate-600">
                <Clock className="w-4 h-4" />
                <span>
                  {isRTL ? 'وقت إضافي:' : 'Extra Time:'} +{healthCard.extra_time_minutes} {isRTL ? 'دقيقة' : 'min'}
                </span>
              </div>
            )}
            
            {healthCard.min_exit_duration_minutes && (
              <div className="flex items-center gap-2 text-slate-600">
                <Clock className="w-4 h-4" />
                <span>
                  {isRTL ? 'الحد الأدنى:' : 'Min Duration:'} {healthCard.min_exit_duration_minutes} {isRTL ? 'دقيقة' : 'min'}
                </span>
              </div>
            )}
            
            {!healthCard.requires_scan_return && (
              <div className="flex items-center gap-2 text-slate-600">
                <Shield className="w-4 h-4" />
                <span>
                  {isRTL ? 'مسح QR اختياري' : 'QR Scan Optional'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
