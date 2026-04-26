"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Award, Sparkles, ExternalLink, Mail, Globe } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import Image from "next/image";

interface Sponsor {
  id: string;
  nameAr: string;
  nameEn: string;
  tier: "gold" | "silver" | "bronze" | "community";
  logoUrl?: string;
  websiteUrl?: string;
  descriptionAr?: string;
  descriptionEn?: string;
}

interface SponsorsClientProps {
  sponsors: Sponsor[];
}

const TIER_CONFIG = {
  gold: {
    nameAr: "الراعي الذهبي",
    nameEn: "Gold Sponsor",
    color: "from-yellow-500 to-yellow-600",
    bgColor: "bg-yellow-50 dark:bg-yellow-950/20",
    borderColor: "border-yellow-200 dark:border-yellow-900",
    icon: "🥇"
  },
  silver: {
    nameAr: "الراعي الفضي",
    nameEn: "Silver Sponsor",
    color: "from-gray-400 to-gray-500",
    bgColor: "bg-gray-50 dark:bg-gray-950/20",
    borderColor: "border-gray-200 dark:border-gray-900",
    icon: "🥈"
  },
  bronze: {
    nameAr: "الراعي البرونزي",
    nameEn: "Bronze Sponsor",
    color: "from-orange-600 to-orange-700",
    bgColor: "bg-orange-50 dark:bg-orange-950/20",
    borderColor: "border-orange-200 dark:border-orange-900",
    icon: "🥉"
  },
  community: {
    nameAr: "راعي المجتمع",
    nameEn: "Community Sponsor",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-950/20",
    borderColor: "border-blue-200 dark:border-blue-900",
    icon: "💙"
  }
};

export function SponsorsClient({ sponsors }: SponsorsClientProps) {
  const { language  } = useLanguageContext();
  const isRTL = language === "ar";

  // Group sponsors by tier
  const sponsorsByTier = {
    gold: sponsors.filter(s => s.tier === "gold"),
    silver: sponsors.filter(s => s.tier === "silver"),
    bronze: sponsors.filter(s => s.tier === "bronze"),
    community: sponsors.filter(s => s.tier === "community")
  };

  const hasSponsors = sponsors.length > 0;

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
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">
                  {isRTL ? "شركاؤنا وداعمونا" : "Our Partners & Sponsors"}
                </h1>
                <p className="text-primary-foreground/80 text-sm">
                  {isRTL
                    ? "نشكر شركاءنا على دعمهم المستمر"
                    : "We thank our partners for their continuous support"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {!hasSponsors ? (
          // No sponsors yet
          <Card className="border-2 border-dashed">
            <CardHeader className="text-center space-y-4 py-12">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-2">
                <CardTitle className="text-2xl">
                  {isRTL ? "كن شريكاً معنا" : "Become a Partner"}
                </CardTitle>
                <CardDescription className="text-base max-w-md mx-auto">
                  {isRTL
                    ? "نبحث عن شركاء لدعم التعليم في المدارس الحكومية. انضم إلينا في هذه المبادرة المجتمعية."
                    : "We are looking for partners to support education in public schools. Join us in this community initiative."}
                </CardDescription>
              </div>
              <div className="flex items-center justify-center gap-4 pt-4">
                <a
                  href="mailto:partnerships@example.com"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  {isRTL ? "تواصل معنا" : "Contact Us"}
                </a>
              </div>
            </CardHeader>
          </Card>
        ) : (
          // Display sponsors by tier
          <div className="space-y-12">
            {(Object.keys(sponsorsByTier) as Array<keyof typeof sponsorsByTier>).map((tier) => {
              const tierSponsors = sponsorsByTier[tier];
              if (tierSponsors.length === 0) return null;

              const config = TIER_CONFIG[tier];

              return (
                <div key={tier} className="space-y-6">
                  {/* Tier Header */}
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl ${config.bgColor} flex items-center justify-center text-2xl`}>
                      {config.icon}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">
                        {isRTL ? config.nameAr : config.nameEn}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {tierSponsors.length} {isRTL ? "شريك" : "partner"}
                        {tierSponsors.length > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  {/* Sponsors Grid */}
                  <div className={`grid gap-6 ${tier === "gold" ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
                    {tierSponsors.map((sponsor) => (
                      <Card
                        key={sponsor.id}
                        className={`group hover:shadow-xl transition-all duration-300 ${config.borderColor} border-2 ${config.bgColor}`}
                      >
                        <CardHeader className="space-y-4">
                          {/* Logo */}
                          {sponsor.logoUrl ? (
                            <div className="w-full h-32 relative rounded-lg bg-white dark:bg-gray-900 flex items-center justify-center overflow-hidden">
                              <Image
                                src={sponsor.logoUrl}
                                alt={isRTL ? sponsor.nameAr : sponsor.nameEn}
                                fill
                                className="object-contain p-4"
                              />
                            </div>
                          ) : (
                            <div className="w-full h-32 rounded-lg bg-white dark:bg-gray-900 flex items-center justify-center">
                              <Award className="w-12 h-12 text-muted-foreground" />
                            </div>
                          )}

                          {/* Name */}
                          <div className="space-y-2">
                            <CardTitle className="text-xl">
                              {isRTL ? sponsor.nameAr : sponsor.nameEn}
                            </CardTitle>
                            {(sponsor.descriptionAr || sponsor.descriptionEn) && (
                              <CardDescription className="line-clamp-2">
                                {isRTL ? sponsor.descriptionAr : sponsor.descriptionEn}
                              </CardDescription>
                            )}
                          </div>

                          {/* Website Link */}
                          {sponsor.websiteUrl && (
                            <a
                              href={sponsor.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <Globe className="w-4 h-4" />
                              {isRTL ? "زيارة الموقع" : "Visit Website"}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Thank You Card */}
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Heart className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-xl">
                {isRTL ? "شكراً لدعمكم" : "Thank You for Your Support"}
              </CardTitle>
              <CardDescription className="text-base max-w-2xl mx-auto">
                {isRTL
                  ? "بفضل دعم شركائنا، نستطيع تقديم هذا النظام للمدارس الحكومية بأسعار رمزية، مما يساهم في تحسين جودة التعليم وخدمة المجتمع."
                  : "Thanks to our partners' support, we can provide this system to public schools at minimal cost, contributing to improving education quality and serving the community."}
              </CardDescription>
            </div>
          </CardHeader>
        </Card>

        {/* Become a Partner CTA */}
        <Card className="border-2 bg-gradient-to-br from-primary/10 to-background">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-xl">
                {isRTL ? "هل تريد أن تكون شريكاً؟" : "Want to Become a Partner?"}
              </CardTitle>
              <CardDescription className="text-base max-w-2xl mx-auto">
                {isRTL
                  ? "انضم إلينا في دعم التعليم وخدمة المجتمع. تواصل معنا لمعرفة المزيد عن فرص الشراكة."
                  : "Join us in supporting education and serving the community. Contact us to learn more about partnership opportunities."}
              </CardDescription>
            </div>
            <div className="flex items-center justify-center gap-4 pt-2">
              <a
                href="mailto:partnerships@example.com"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Mail className="w-4 h-4" />
                {isRTL ? "تواصل معنا" : "Contact Us"}
              </a>
            </div>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
