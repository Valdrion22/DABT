/**
 * Gradient Action Card Component
 * Large, vibrant cards with glassmorphism effects for primary actions
 */

import { memo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface GradientActionCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  buttonText: string;
  gradient: string;
  shadowColor: string;
  buttonTextColor: string;
  buttonHoverColor: string;
  onClick?: () => void;
  className?: string;
}

export const GradientActionCard = memo(function GradientActionCard({
  icon: Icon,
  title,
  description,
  buttonText,
  gradient,
  shadowColor,
  buttonTextColor,
  buttonHoverColor,
  onClick,
  className,
}: GradientActionCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-3xl p-8 text-white',
        'hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group',
        'border border-white/20',
        className
      )}
      style={{
        background: `linear-gradient(135deg, ${gradient})`,
        boxShadow: `0 20px 60px -15px ${shadowColor}, 0 10px 30px -10px ${shadowColor}`,
      }}
    >
      {/* Animated gradient overlay for depth */}
      <div 
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          background: 'linear-gradient(-45deg, rgba(255,255,255,0.2) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)',
          backgroundSize: '400% 400%',
          animation: 'gradient-shift 15s ease infinite',
        }}
      />
      
      {/* Premium noise texture */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
      
      {/* Decorative gradient orbs */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/15 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 bg-white/10 rounded-full blur-3xl" />
      
      {/* Shimmer effect */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
          transform: 'translateX(-100%)',
          animation: 'shimmer 3s ease-in-out infinite',
        }}
      />
      
      <div className="relative z-10">
        <div className="inline-flex p-4 squircle-lg bg-white/30 backdrop-blur-md mb-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-2xl border border-white/40">
          <Icon className="w-8 h-8 drop-shadow-lg" strokeWidth={2.5} />
        </div>
        <h3 className="text-2xl font-bold mb-3 drop-shadow-lg">{title}</h3>
        <p className="text-white/95 mb-6 text-sm font-medium leading-relaxed drop-shadow">{description}</p>
        <Button
          onClick={onClick}
          className={cn(
            'font-bold px-7 py-3 squircle-lg shadow-2xl border-2 border-white/30',
            'hover:shadow-[0_20px_60px_-10px_rgba(255,255,255,0.5)] hover:scale-105 hover:border-white/50',
            'transition-all duration-300 backdrop-blur-sm',
            buttonTextColor,
            buttonHoverColor
          )}
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
          }}
        >
          {buttonText}
          <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
});
