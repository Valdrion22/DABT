"use client";

import { useState } from "react";
import { 
  ArrowLeft, 
  Users, 
  Check, 
  MoreVertical,
  Scan,
  Grid3x3
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Scanner Dock Component
 * 
 * Premium iOS/Android-inspired bottom dock for scanner controls.
 * Features:
 * - Glassmorphic design with backdrop blur
 * - Smooth spring animations
 * - Haptic-style feedback
 * - Adaptive layout for different screen sizes
 * - Accessibility-first approach
 * 
 * Design Philosophy:
 * - Apple: Clean, minimal, focus on content
 * - Samsung: Bold, colorful, feature-rich
 * - Combined: Professional yet approachable
 */

interface ScannerDockProps {
  /** Current scanning mode */
  mode: "single" | "multi";
  /** Callback when mode changes */
  onModeChange: (mode: "single" | "multi") => void;
  /** Number of students scanned */
  scannedCount: number;
  /** Total number of students */
  totalCount: number;
  /** Whether session can be completed */
  canComplete: boolean;
  /** Callback when back button pressed */
  onBack: () => void;
  /** Callback when student list opened */
  onOpenStudentList: () => void;
  /** Callback when session completed */
  onComplete: () => void;
  /** Callback when menu opened */
  onOpenMenu: () => void;
  /** Optional className for custom styling */
  className?: string;
}

export function ScannerDock({
  mode,
  onModeChange,
  scannedCount,
  totalCount,
  canComplete,
  onBack,
  onOpenStudentList,
  onComplete,
  onOpenMenu,
  className
}: ScannerDockProps) {
  // Track if mode toggle is expanded
  const [isModeExpanded, setIsModeExpanded] = useState(false);

  /**
   * Handle mode toggle tap
   * Expands to show both options, collapses after selection
   */
  const handleModeToggle = () => {
    setIsModeExpanded(!isModeExpanded);
  };

  /**
   * Handle mode selection
   * Changes mode and collapses toggle
   */
  const handleModeSelect = (newMode: "single" | "multi") => {
    onModeChange(newMode);
    setIsModeExpanded(false);
  };

  // Calculate completion percentage for visual feedback
  const completionPercentage = totalCount > 0 
    ? Math.round((scannedCount / totalCount) * 100) 
    : 0;

  return (
    <div
      className={cn(
        // Base layout - fixed to bottom with safe area padding
        "fixed bottom-0 left-0 right-0 z-50",
        "pb-safe", // iOS safe area support
        className
      )}
    >
      {/* Glassmorphic container with backdrop blur */}
      <div
        className={cn(
          // Glass effect - iOS/Android inspired
          "mx-4 mb-4 rounded-[28px]",
          "bg-white/80 dark:bg-zinc-900/80",
          "backdrop-blur-xl backdrop-saturate-150",
          
          // Border with subtle gradient
          "border border-zinc-200/50 dark:border-zinc-700/50",
          
          // Shadow for depth (Apple-style layering)
          "shadow-[0_8px_32px_rgba(0,0,0,0.08)]",
          "dark:shadow-[0_8px_32px_rgba(0,0,0,0.32)]",
          
          // Smooth transitions
          "transition-all duration-300 ease-out"
        )}
      >
        {/* Main dock content */}
        <div className="px-4 py-3">
          {/* Top row - Primary actions */}
          <div className="flex items-center justify-between gap-3 mb-3">
            {/* Back button - Left aligned */}
            <DockButton
              icon={<ArrowLeft className="w-5 h-5" />}
              label="Back"
              onClick={onBack}
              variant="secondary"
              size="medium"
            />

            {/* Mode toggle - Center (expandable) */}
            <div className="flex-1 flex justify-center">
              <ModeToggle
                mode={mode}
                isExpanded={isModeExpanded}
                onToggle={handleModeToggle}
                onSelect={handleModeSelect}
              />
            </div>

            {/* Menu button - Right aligned */}
            <DockButton
              icon={<MoreVertical className="w-5 h-5" />}
              label="Menu"
              onClick={onOpenMenu}
              variant="secondary"
              size="medium"
            />
          </div>

          {/* Bottom row - Secondary actions */}
          <div className="flex items-center gap-2">
            {/* Student list button with progress indicator */}
            <button
              onClick={onOpenStudentList}
              className={cn(
                // Base styles
                "flex-1 flex items-center justify-center gap-2",
                "h-12 rounded-2xl",
                
                // Background with gradient (Samsung-inspired)
                "bg-gradient-to-br from-purple-500 to-purple-600",
                "dark:from-purple-600 dark:to-purple-700",
                
                // Text styling
                "text-white font-semibold text-sm",
                
                // Interactive states
                "active:scale-[0.98]",
                "transition-all duration-200 ease-out",
                
                // Shadow for depth
                "shadow-lg shadow-purple-500/25",
                
                // Accessibility
                "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
              )}
              aria-label={`View student list. ${scannedCount} of ${totalCount} scanned`}
            >
              <Users className="w-5 h-5" />
              <span>
                {scannedCount}/{totalCount}
              </span>
              {completionPercentage > 0 && (
                <span className="text-xs opacity-90">
                  ({completionPercentage}%)
                </span>
              )}
            </button>

            {/* Done button - Only enabled when students scanned */}
            <button
              onClick={onComplete}
              disabled={!canComplete}
              className={cn(
                // Base styles
                "flex-1 flex items-center justify-center gap-2",
                "h-12 rounded-2xl",
                
                // Enabled state (Apple-inspired green)
                canComplete && [
                  "bg-gradient-to-br from-green-500 to-green-600",
                  "dark:from-green-600 dark:to-green-700",
                  "text-white font-semibold text-sm",
                  "shadow-lg shadow-green-500/25",
                  "active:scale-[0.98]",
                ],
                
                // Disabled state
                !canComplete && [
                  "bg-zinc-100 dark:bg-zinc-800",
                  "text-zinc-400 dark:text-zinc-600",
                  "cursor-not-allowed",
                ],
                
                // Transitions
                "transition-all duration-200 ease-out",
                
                // Accessibility
                "focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2",
                "disabled:focus:ring-0"
              )}
              aria-label="Complete scanning session"
              aria-disabled={!canComplete}
            >
              <Check className="w-5 h-5" />
              <span>Done</span>
            </button>
          </div>
        </div>
      </div>

      {/* Home indicator (iOS-style) */}
      <div className="flex justify-center pb-2">
        <div 
          className={cn(
            "w-32 h-1 rounded-full",
            "bg-zinc-300 dark:bg-zinc-700"
          )}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

/**
 * Mode Toggle Component
 * 
 * Expandable toggle for switching between single and multi scan modes.
 * Inspired by iOS segmented controls and Android chips.
 */

interface ModeToggleProps {
  mode: "single" | "multi";
  isExpanded: boolean;
  onToggle: () => void;
  onSelect: (mode: "single" | "multi") => void;
}

function ModeToggle({ mode, isExpanded, onToggle, onSelect }: ModeToggleProps) {
  return (
    <div
      className={cn(
        // Container with smooth width transition
        "relative flex items-center gap-1",
        "h-10 rounded-full",
        
        // Background (iOS-inspired)
        "bg-zinc-100 dark:bg-zinc-800",
        
        // Padding adjusts based on expanded state
        "px-1 py-1",
        
        // Smooth expansion animation
        "transition-all duration-300 ease-out",
        
        // Width changes based on state
        isExpanded ? "w-48" : "w-28"
      )}
      role="radiogroup"
      aria-label="Scanning mode"
    >
      {!isExpanded ? (
        // Collapsed state - Show current mode only
        <button
          onClick={onToggle}
          className={cn(
            "flex-1 flex items-center justify-center gap-2",
            "h-full rounded-full",
            
            // Active state styling
            "bg-white dark:bg-zinc-700",
            "text-zinc-900 dark:text-white",
            "font-medium text-sm",
            
            // Shadow for depth
            "shadow-sm",
            
            // Interactive
            "active:scale-95",
            "transition-all duration-200 ease-out",
            
            // Accessibility
            "focus:outline-none focus:ring-2 focus:ring-purple-500"
          )}
          aria-label={`Current mode: ${mode}. Tap to change`}
        >
          {mode === "single" ? (
            <>
              <Scan className="w-4 h-4" />
              <span>Single</span>
            </>
          ) : (
            <>
              <Grid3x3 className="w-4 h-4" />
              <span>Multi</span>
            </>
          )}
        </button>
      ) : (
        // Expanded state - Show both options
        <>
          <ModeOption
            icon={<Scan className="w-4 h-4" />}
            label="Single"
            isActive={mode === "single"}
            onClick={() => onSelect('single')}
          />
          <ModeOption
            icon={<Grid3x3 className="w-4 h-4" />}
            label="Multi"
            isActive={mode === "multi"}
            onClick={() => onSelect('multi')}
          />
        </>
      )}
    </div>
  );
}

/**
 * Mode Option Component
 * 
 * Individual mode selection button within the toggle.
 */

interface ModeOptionProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

function ModeOption({ icon, label, isActive, onClick }: ModeOptionProps) {
  return (
    <button
      onClick={onClick}
      role="radio"
      aria-checked={isActive}
      className={cn(
        "flex-1 flex items-center justify-center gap-1.5",
        "h-full rounded-full",
        "font-medium text-sm",
        
        // Active state
        isActive && [
          "bg-white dark:bg-zinc-700",
          "text-zinc-900 dark:text-white",
          "shadow-sm",
        ],
        
        // Inactive state
        !isActive && [
          "text-zinc-600 dark:text-zinc-400",
        ],
        
        // Interactive
        "active:scale-95",
        "transition-all duration-200 ease-out",
        
        // Accessibility
        "focus:outline-none focus:ring-2 focus:ring-purple-500"
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

/**
 * Dock Button Component
 * 
 * Reusable button for dock actions.
 * Supports multiple variants and sizes.
 */

interface DockButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary";
  size?: "small" | "medium" | "large";
  className?: string;
}

function DockButton({
  icon,
  label,
  onClick,
  variant = "secondary",
  size = "medium",
  className
}: DockButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        // Base styles
        "flex items-center justify-center",
        "rounded-full",
        
        // Size variants
        size === "small" && "w-8 h-8",
        size === "medium" && "w-10 h-10",
        size === "large" && "w-12 h-12",
        
        // Variant styles
        variant === "primary" && [
          "bg-purple-500 dark:bg-purple-600",
          "text-white",
          "shadow-lg shadow-purple-500/25",
        ],
        variant === "secondary" && [
          "bg-zinc-100 dark:bg-zinc-800",
          "text-zinc-700 dark:text-zinc-300",
        ],
        
        // Interactive states
        "active:scale-90",
        "transition-all duration-200 ease-out",
        
        // Accessibility
        "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2",
        
        className
      )}
      aria-label={label}
    >
      {icon}
    </button>
  );
}
