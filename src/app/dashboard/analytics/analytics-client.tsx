'use client';

import { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  Clock,
  Flag,
  LogOut,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

interface AnalyticsClientProps {
  schoolId: string;
  userRole: string;
  userName: string;
  userNameAr: string;
}

export function AnalyticsClient({ schoolId, userRole, userName, userNameAr }: AnalyticsClientProps) {
  const { t, language } = useTranslation();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'term'>('week');

  // Fetch analytics data
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['analytics', schoolId, selectedPeriod],
    queryFn: async () => {
      const response = await fetch(`/api/analytics?period=${selectedPeriod}`);
      if (!response.ok) throw new Error('Failed to fetch analytics');
      return response.json();
    },
  });

  const displayName = language === 'ar' ? userNameAr : userName;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Activity className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">
            {language === 'ar' ? 'جاري تحميل التحليلات...' : 'Loading analytics...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {language === 'ar' ? 'التحليلات والرؤى' : 'Analytics & Insights'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === 'ar' 
              ? 'تحليل شامل لأداء المدرسة والاتجاهات' 
              : 'Comprehensive school performance analysis and trends'}
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          {language === 'ar' ? displayName : displayName}
        </Badge>
      </div>

      {/* Period Selector */}
      <Tabs value={selectedPeriod} onValueChange={(v) => setSelectedPeriod(v as any)}>
        <TabsList>
          <TabsTrigger value="week">
            {language === 'ar' ? 'أسبوع' : 'Week'}
          </TabsTrigger>
          <TabsTrigger value="month">
            {language === 'ar' ? 'شهر' : 'Month'}
          </TabsTrigger>
          <TabsTrigger value="term">
            {language === 'ar' ? 'فصل دراسي' : 'Term'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedPeriod} className="space-y-6 mt-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Users}
              title={language === 'ar' ? 'معدل الحضور' : 'Attendance Rate'}
              value="94.2%"
              trend="+2.3%"
              trendUp={true}
              language={language}
            />
            <StatCard
              icon={Clock}
              title={language === 'ar' ? 'التأخير' : 'Late Arrivals'}
              value="127"
              trend="-8.1%"
              trendUp={true}
              language={language}
            />
            <StatCard
              icon={Flag}
              title={language === 'ar' ? 'الحوادث السلوكية' : 'Behavior Incidents'}
              value="43"
              trend="-12.5%"
              trendUp={true}
              language={language}
            />
            <StatCard
              icon={LogOut}
              title={language === 'ar' ? 'طلبات الخروج' : 'Exit Requests'}
              value="892"
              trend="+5.2%"
              trendUp={false}
              language={language}
            />
          </div>

          {/* Detailed Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Attendance Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  {language === 'ar' ? 'اتجاهات الحضور' : 'Attendance Trends'}
                </CardTitle>
                <CardDescription>
                  {language === 'ar' 
                    ? 'تحليل الحضور اليومي' 
                    : 'Daily attendance analysis'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  {language === 'ar' ? 'الرسم البياني قيد التطوير' : 'Chart under development'}
                </div>
              </CardContent>
            </Card>

            {/* Behavior Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flag className="w-5 h-5" />
                  {language === 'ar' ? 'تحليل السلوك' : 'Behavior Analysis'}
                </CardTitle>
                <CardDescription>
                  {language === 'ar' 
                    ? 'توزيع الحوادث حسب الفئة' 
                    : 'Incident distribution by category'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  {language === 'ar' ? 'الرسم البياني قيد التطوير' : 'Chart under development'}
                </div>
              </CardContent>
            </Card>

            {/* Exit Patterns */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LogOut className="w-5 h-5" />
                  {language === 'ar' ? 'أنماط الخروج' : 'Exit Patterns'}
                </CardTitle>
                <CardDescription>
                  {language === 'ar' 
                    ? 'الوجهات الأكثر استخدامًا' 
                    : 'Most used destinations'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  {language === 'ar' ? 'الرسم البياني قيد التطوير' : 'Chart under development'}
                </div>
              </CardContent>
            </Card>

            {/* Risk Indicators */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  {language === 'ar' ? 'مؤشرات المخاطر' : 'Risk Indicators'}
                </CardTitle>
                <CardDescription>
                  {language === 'ar' 
                    ? 'الطلاب الذين يحتاجون إلى اهتمام' 
                    : 'Students requiring attention'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  {language === 'ar' ? 'الرسم البياني قيد التطوير' : 'Chart under development'}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Coming Soon Notice */}
          <Card className="border-dashed">
            <CardContent className="pt-6">
              <div className="text-center text-muted-foreground">
                <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="font-medium">
                  {language === 'ar' 
                    ? 'المزيد من التحليلات قادمة قريبًا' 
                    : 'More analytics coming soon'}
                </p>
                <p className="text-sm mt-1">
                  {language === 'ar' 
                    ? 'نعمل على إضافة رؤى متقدمة وتقارير تفصيلية' 
                    : 'We are working on advanced insights and detailed reports'}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface StatCardProps {
  icon: React.ElementType;
  title: string;
  value: string;
  trend: string;
  trendUp: boolean;
  language: string;
}

function StatCard({ icon: Icon, title, value, trend, trendUp, language }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
            {trendUp ? (
              <TrendingUp className="w-3 h-3 text-green-500" />
            ) : (
              <TrendingDown className="w-3 h-3 text-red-500" />
            )}
            <span className={trendUp ? 'text-green-500' : 'text-red-500'}>
              {trend}
            </span>
            <span className={language === 'ar' ? 'mr-1' : 'ml-1'}>
              {language === 'ar' ? 'من الفترة السابقة' : 'from last period'}
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
