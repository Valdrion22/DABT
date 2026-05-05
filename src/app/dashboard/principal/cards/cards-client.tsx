'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import {
  ArrowLeft,
  Shield,
  Clock,
  AlertTriangle,
  Calendar,
  Plus,
  Search,
  Filter,
  Eye,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface CardsClientProps {
  schoolId: string;
}

export function CardsClient({ schoolId }: CardsClientProps) {
  const router = useRouter();
  const { t, language } = useTranslation();
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'expiring' | 'expired'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: summary, isLoading: summaryLoading } = useQuery({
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

  const filteredCards = stats.cards
    .filter((card: any) => {
      if (filterStatus === 'all') return true;
      if (filterStatus === 'active') return card.is_active && (!card.expires_at || card.days_until_expiry > 7);
      if (filterStatus === 'expiring') return card.is_active && card.days_until_expiry !== null && card.days_until_expiry <= 30;
      if (filterStatus === 'expired') return !card.is_active || (card.days_until_expiry !== null && card.days_until_expiry < 0);
      return true;
    })
    .filter((card: any) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        card.student_name_ar?.toLowerCase().includes(query) ||
        card.student_name_en?.toLowerCase().includes(query) ||
        card.grade?.toLowerCase().includes(query) ||
        card.section?.toLowerCase().includes(query)
      );
    });

  const getCardStatusColor = (card: any) => {
    if (!card.is_active || (card.days_until_expiry !== null && card.days_until_expiry < 0)) {
      return 'bg-red-100 text-red-700 border-red-300';
    }
    if (card.days_until_expiry !== null && card.days_until_expiry <= 7) {
      return 'bg-red-100 text-red-700 border-red-300';
    }
    if (card.days_until_expiry !== null && card.days_until_expiry <= 30) {
      return 'bg-orange-100 text-orange-700 border-orange-300';
    }
    return 'bg-green-100 text-green-700 border-green-300';
  };

  const getCardStatusText = (card: any) => {
    if (!card.is_active) {
      return language === 'ar' ? 'غير نشط' : 'Inactive';
    }
    if (card.days_until_expiry === null) {
      return language === 'ar' ? 'دائم' : 'Permanent';
    }
    if (card.days_until_expiry < 0) {
      return language === 'ar' ? 'منتهي' : 'Expired';
    }
    if (card.days_until_expiry <= 7) {
      return language === 'ar' ? `ينتهي خلال ${card.days_until_expiry} أيام` : `Expires in ${card.days_until_expiry}d`;
    }
    if (card.days_until_expiry <= 30) {
      return language === 'ar' ? `ينتهي خلال ${card.days_until_expiry} يوم` : `Expires in ${card.days_until_expiry}d`;
    }
    return language === 'ar' ? 'نشط' : 'Active';
  };

  const getConditionLabel = (type: string) => {
    const labels: any = {
      diabetes: { ar: 'سكري', en: 'Diabetes' },
      asthma: { ar: 'ربو', en: 'Asthma' },
      stomach_issues: { ar: 'مشاكل معدة', en: 'Stomach Issues' },
      nausea: { ar: 'غثيان', en: 'Nausea' },
      diarrhea: { ar: 'إسهال', en: 'Diarrhea' },
      bathroom_permission: { ar: 'تصريح دورة المياه', en: 'Bathroom Permission' },
      other: { ar: 'أخرى', en: 'Other' },
    };
    return language === 'ar' ? labels[type]?.ar : labels[type]?.en;
  };

  const getCardTypeLabel = (card: any) => {
    if (card.days_until_expiry === null) return language === 'ar' ? 'دائم' : 'Permanent';
    if (card.days_until_expiry <= 7) return language === 'ar' ? 'مؤقت' : 'Temporary';
    return language === 'ar' ? 'سنوي' : 'Yearly';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>{language === 'ar' ? 'رجوع' : 'Back'}</span>
            </button>
            <h1 className="text-3xl font-bold text-slate-900">
              {language === 'ar' ? 'بطاقات الطلاب' : 'Student Cards'}
            </h1>
          </div>

          <button
            onClick={() => router.push('/dashboard/find-student')}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>{language === 'ar' ? 'بطاقة جديدة' : 'New Card'}</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-sm border-2 border-green-200"
          >
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-6 h-6 text-green-600" />
              <span className="text-sm font-semibold text-slate-600">
                {language === 'ar' ? 'بطاقات نشطة' : 'Active Cards'}
              </span>
            </div>
            <p className="text-3xl font-bold text-green-600">{stats.activeHealthCards}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-sm border-2 border-orange-200"
          >
            <div className="flex items-center gap-3 mb-3">
              <Clock className="w-6 h-6 text-orange-600" />
              <span className="text-sm font-semibold text-slate-600">
                {language === 'ar' ? 'تنتهي خلال 7 أيام' : 'Expiring (7d)'}
              </span>
            </div>
            <p className="text-3xl font-bold text-orange-600">{stats.expiringWithin7Days}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-sm border-2 border-yellow-200"
          >
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="w-6 h-6 text-yellow-600" />
              <span className="text-sm font-semibold text-slate-600">
                {language === 'ar' ? 'تنتهي خلال 30 يوم' : 'Expiring (30d)'}
              </span>
            </div>
            <p className="text-3xl font-bold text-yellow-600">{stats.expiringWithin30Days}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-sm border-2 border-red-200"
          >
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <span className="text-sm font-semibold text-slate-600">
                {language === 'ar' ? 'منتهية' : 'Expired'}
              </span>
            </div>
            <p className="text-3xl font-bold text-red-600">{stats.expiredCards}</p>
          </motion.div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 border-2 border-slate-200">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'ar' ? 'ابحث عن طالب...' : 'Search student...'}
                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  filterStatus === 'all'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'ar' ? 'الكل' : 'All'} ({stats.cards.length})
              </button>
              <button
                onClick={() => setFilterStatus('active')}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  filterStatus === 'active'
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'ar' ? 'نشط' : 'Active'}
              </button>
              <button
                onClick={() => setFilterStatus('expiring')}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  filterStatus === 'expiring'
                    ? 'bg-orange-600 text-white shadow-lg'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'ar' ? 'قارب على الانتهاء' : 'Expiring'}
              </button>
              <button
                onClick={() => setFilterStatus('expired')}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  filterStatus === 'expired'
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'ar' ? 'منتهي' : 'Expired'}
              </button>
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full mx-auto"></div>
            <p className="text-slate-600 mt-4">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border-2 border-slate-200">
            <Shield className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 text-lg">
              {language === 'ar' ? 'لا توجد بطاقات' : 'No cards found'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCards.map((card: any, index: number) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl p-6 shadow-sm border-2 border-slate-200 hover:shadow-lg hover:border-purple-300 transition-all"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 text-lg mb-1">
                      {language === 'ar' ? card.student_name_ar : card.student_name_en}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {card.grade}{card.section}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${getCardStatusColor(card)}`}>
                    {getCardStatusText(card)}
                  </div>
                </div>

                {/* Condition */}
                <div className="flex items-center gap-2 mb-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border-2 border-purple-200">
                  <Shield className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="text-xs text-slate-600">{language === 'ar' ? 'الحالة' : 'Condition'}</div>
                    <div className="font-bold text-slate-800">{getConditionLabel(card.condition_type)}</div>
                  </div>
                </div>

                {/* Privileges */}
                <div className="space-y-2 mb-4">
                  {card.extra_time_minutes > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-orange-600" />
                      <span className="text-slate-700">
                        +{card.extra_time_minutes} {language === 'ar' ? 'دقيقة إضافية' : 'min extra'}
                      </span>
                    </div>
                  )}

                  {card.expires_at && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-700">
                        {new Date(card.expires_at).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                {/* Privilege Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {card.allow_early_dismissal && (
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-lg border border-blue-200 font-semibold">
                      ✅ {language === 'ar' ? 'انصراف مبكر' : 'Early Dismissal'}
                    </span>
                  )}
                  {card.allow_assembly_entry && (
                    <span className="px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded-lg border border-purple-200 font-semibold">
                      🚶 {language === 'ar' ? 'دخول الطابور' : 'Assembly Entry'}
                    </span>
                  )}
                  {card.allow_recess_entry && (
                    <span className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-lg border border-green-200 font-semibold">
                      🏃 {language === 'ar' ? 'دخول الفسحة' : 'Recess Entry'}
                    </span>
                  )}
                </div>

                {/* Action Button */}
                <button
                  onClick={() => router.push(`/dashboard/find-student?id=${card.student_id}`)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-slate-100 to-slate-200 text-slate-700 rounded-xl hover:from-slate-200 hover:to-slate-300 transition-all text-sm font-bold flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  {language === 'ar' ? 'الملف الشخصي' : 'View Profile'}
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
