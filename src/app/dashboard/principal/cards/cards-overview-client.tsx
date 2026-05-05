'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Shield,
  Clock,
  AlertCircle,
  CheckCircle2,
  Calendar,
} from 'lucide-react';

interface CardsOverviewClientProps {
  schoolId: string;
  userId: string;
  userRole: string;
}

export function CardsOverviewClient({
  const { t, language } = useLanguage();
  schoolId,
  userId,
  userRole,
}: CardsOverviewClientProps) {
  const router = useRouter();
  const { t, language } = useTranslation();

  const { data: summary, isLoading } = useQuery({
    queryKey: ['cards-summary', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/leadership/cards');
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    },
  });

  const stats = summary || {
    activeHealthCards: 0,
    temporaryCards: 0,
    yearlyCards: 0,
    permanentCards: 0,
    expiringWithin7Days: 0,
    expiringWithin30Days: 0,
    expiredCards: 0,
    cards: [],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {language === 'ar' ? 'البطاقات والأذونات' : 'Cards & Permissions'}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                {language === 'ar'
                  ? 'البطاقات الصحية وأذونات الخروج'
                  : 'Health cards and exit permissions'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-5 h-5 text-blue-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'بطاقات نشطة' : 'Active Cards'}
              </p>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.activeHealthCards}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-purple-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'مؤقتة' : 'Temporary'}
              </p>
            </div>
            <p className="text-3xl font-bold text-purple-900">{stats.temporaryCards}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="w-5 h-5 text-green-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'سنوية' : 'Yearly'}
              </p>
            </div>
            <p className="text-3xl font-bold text-green-900">{stats.yearlyCards}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-5 h-5 text-cyan-600" />
              <p className="text-sm font-medium text-slate-600">
                {language === 'ar' ? 'دائمة' : 'Permanent'}
              </p>
            </div>
            <p className="text-3xl font-bold text-cyan-900">{stats.permanentCards}</p>
          </div>
        </div>

        {/* Expiring Soon Alert */}
        {stats.expiringWithin7Days > 0 && (
          <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-6 border border-orange-200 mb-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-orange-900 mb-1">
                  {language === 'ar' ? 'بطاقات قاربت على الانتهاء' : 'Cards Expiring Soon'}
                </h3>
                <p className="text-sm text-orange-800">
                  {stats.expiringWithin7Days}{' '}
                  {language === 'ar'
                    ? 'بطاقة ستنتهي خلال 7 أيام'
                    : 'cards will expire within 7 days'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Cards List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            {language === 'ar' ? 'جميع البطاقات' : 'All Cards'}
          </h2>

          {isLoading ? (
            <div className="text-center py-12 text-slate-500">
              {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
            </div>
          ) : stats.cards.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              {language === 'ar' ? 'لا توجد بطاقات' : 'No cards found'}
            </div>
          ) : (
            <div className="space-y-3">
              {stats.cards.map((card: any) => {
                const isExpiringSoon = card.days_until_expiry !== null && card.days_until_expiry <= 7;
                const isExpired = card.days_until_expiry !== null && card.days_until_expiry < 0;

                return (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-center gap-4 p-4 rounded-xl transition-colors ${
                      isExpired
                        ? 'bg-red-50 border border-red-200'
                        : isExpiringSoon
                        ? 'bg-orange-50 border border-orange-200'
                        : 'bg-slate-50'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Shield className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {language === 'ar' ? card.student_name_ar : card.student_name_en}
                      </p>
                      <div className="flex items-center gap-3 text-sm text-slate-600 mt-1">
                        <span>
                          {card.grade}
                          {card.section}
                        </span>
                        <span className="capitalize">{card.condition_type}</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {card.expires_at ? (
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              isExpired
                                ? 'text-red-600'
                                : isExpiringSoon
                                ? 'text-orange-600'
                                : 'text-slate-600'
                            }`}
                          >
                            {isExpired
                              ? language === 'ar'
                                ? 'منتهية'
                                : 'Expired'
                              : `${card.days_until_expiry} ${language === 'ar' ? 'يوم' : 'days'}`}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {new Date(card.expires_at).toLocaleDateString(
                              language === 'ar' ? 'ar-SA' : 'en-US'
                            )}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm font-semibold text-green-600">
                          {language === 'ar' ? 'دائمة' : 'Permanent'}
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
