"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, Sparkles, Rocket, Info, Zap, Calendar } from "lucide-react";
import { useBetaFeatures } from "@/hooks/use-beta-features";
import { useLanguageContext } from "@/contexts/language-context";
import type { UserRole } from "@/lib/config/beta-features";

interface FeaturesClientProps {
  role: UserRole;
  userName: string;
}

export function FeaturesClient({ role, userName }: FeaturesClientProps) {
  const { language  } = useLanguageContext();
  const isRTL = language === "ar";
  const {
    isEnabled,
    phase,
    availableFeatures,
    comingSoonFeatures
  } = useBetaFeatures({ role });

  if (!isEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background via-background to-primary/5">
        <Card className="max-w-2xl w-full shadow-xl border-2">
          <CardHeader className="text-center space-y-6 pb-8">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <Clock className="w-10 h-10 text-primary animate-pulse" />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl">
                {isRTL ? "قريباً" : "Coming Soon"}
              </CardTitle>
              <CardDescription className="text-lg">
                {isRTL
                  ? `حسابك سيكون متاحاً في المرحلة ${phase} من النسخة التجريبية`
                  : `Your account will be available in Phase ${phase} of the beta launch`}
              </CardDescription>
            </div>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto p-6 space-y-8 max-w-7xl">
        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-primary/80 p-8 text-primary-foreground shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full translate-y-32 -translate-x-32 blur-3xl" />
          
          <div className="relative space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Rocket className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">
                  {isRTL ? "المزايا المتاحة" : "Available Features"}
                </h1>
                <p className="text-primary-foreground/80 text-sm">
                  {isRTL
                    ? `مرحباً ${userName}`
                    : `Welcome ${userName}`}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 flex-wrap">
              <Badge variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0 px-4 py-1.5">
                <Zap className="w-3 h-3 mr-1" />
                {isRTL ? `المرحلة ${phase}` : `Phase ${phase}`}
              </Badge>
              <Badge variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0 px-4 py-1.5">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {availableFeatures.length} {isRTL ? "ميزة متاحة" : "Features Available"}
              </Badge>
              {comingSoonFeatures.length > 0 && (
                <Badge variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0 px-4 py-1.5">
                  <Clock className="w-3 h-3 mr-1" />
                  {comingSoonFeatures.length} {isRTL ? "قريباً" : "Coming Soon"}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Available Features Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">
                {isRTL ? "المزايا المتاحة الآن" : "Available Now"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {isRTL ? "جاهزة للاستخدام" : "Ready to use"}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availableFeatures.map((feature) => (
              <Card 
                key={feature.id} 
                className="group hover:shadow-lg transition-all duration-300 border-2 border-green-200 dark:border-green-900/50 hover:border-green-300 dark:hover:border-green-800 bg-gradient-to-br from-green-50/50 to-background dark:from-green-950/20 dark:to-background"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2 flex-1">
                      <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                      <CardTitle className="text-base leading-tight">
                        {isRTL ? feature.nameAr : feature.nameEn}
                      </CardTitle>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>

        {/* Coming Soon Features Section */}
        {comingSoonFeatures.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {isRTL ? "قريباً" : "Coming Soon"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {isRTL ? "تحت التطوير" : "Under development"}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {comingSoonFeatures.map((feature) => (
                <Card 
                  key={feature.id} 
                  className="group hover:shadow-md transition-all duration-300 border-2 border-dashed hover:border-solid hover:border-primary/30"
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-2 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                          <Clock className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                        <CardTitle className="text-base text-muted-foreground group-hover:text-foreground transition-colors leading-tight">
                          {isRTL ? feature.nameAr : feature.nameEn}
                        </CardTitle>
                        {feature.estimatedDate && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            <span>{feature.estimatedDate}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Beta Notice */}
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background shadow-lg">
          <CardHeader className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Info className="w-5 h-5 text-primary" />
              </div>
              <div className="space-y-2 flex-1">
                <CardTitle className="text-lg flex items-center gap-2">
                  {isRTL ? "ملاحظة النسخة التجريبية" : "Beta Notice"}
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  {isRTL
                    ? "هذه نسخة تجريبية من التطبيق. بعض المزايا قيد التطوير وستكون متاحة قريباً. نقدر ملاحظاتك لتحسين التطبيق."
                    : "This is a beta version of the application. Some features are under development and will be available soon. We appreciate your feedback to improve the app."}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
