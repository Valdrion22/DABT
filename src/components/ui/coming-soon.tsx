"use client";

import { Construction, Clock, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";

interface ComingSoonProps {
  title?: string;
  description?: string;
  estimatedDate?: string;
  variant?: "default" | "compact" | "full-page";
}

export function ComingSoon({
  title,
  description,
  estimatedDate,
  variant = "default"
}: ComingSoonProps) {
  const { language  } = useLanguageContext();
  const isRTL = language === "ar";

  const defaultTitle = isRTL ? "قريباً" : "Coming Soon";
  const defaultDescription = isRTL
    ? "هذه الميزة قيد التطوير حالياً وستكون متاحة قريباً"
    : "This feature is currently under development and will be available soon";

  if (variant === "full-page") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Construction className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">{title || defaultTitle}</CardTitle>
            <CardDescription className="text-base">
              {description || defaultDescription}
            </CardDescription>
          </CardHeader>
          {estimatedDate && (
            <CardContent className="text-center">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>
                  {isRTL ? "متوقع:" : "Expected:"} {estimatedDate}
                </span>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-dashed">
        <Sparkles className="w-4 h-4 text-primary" />
        <span className="text-sm text-muted-foreground">
          {title || defaultTitle}
        </span>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Construction className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">{title || defaultTitle}</CardTitle>
            <CardDescription>{description || defaultDescription}</CardDescription>
          </div>
        </div>
      </CardHeader>
      {estimatedDate && (
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>
              {isRTL ? "متوقع:" : "Expected:"} {estimatedDate}
            </span>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
