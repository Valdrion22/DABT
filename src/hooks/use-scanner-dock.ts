/**
 * Scanner Dock Hook
 * 
 * Manages state and interactions for the scanner dock component.
 * Handles mode switching, progress tracking, and action callbacks.
 * 
 * Features:
 * - Mode persistence across sessions
 * - Progress calculation
 * - Haptic feedback (when available)
 * - Analytics tracking
 */

import { useState, useCallback } from "react";

/**
 * Dock configuration options
 */
interface UseScannerDockOptions {
  /** Initial scanning mode */
  initialMode?: "single" | "multi";
  /** Total number of students expected */
  totalStudents: number;
  /** Callback when back is pressed */
  onBack?: () => void;
  /** Callback when student list is opened */
  onOpenStudentList?: () => void;
  /** Callback when session is completed */
  onComplete?: () => void;
  /** Callback when menu is opened */
  onOpenMenu?: () => void;
  /** Enable haptic feedback (iOS/Android) */
  enableHaptics?: boolean;
}

/**
 * Dock state and actions
 */
interface UseScannerDockReturn {
  /** Current scanning mode */
  mode: "single" | "multi";
  /** Change scanning mode */
  setMode: (mode: "single" | "multi") => void;
  /** Number of students scanned */
  scannedCount: number;
  /** Update scanned count */
  setScannedCount: (count: number) => void;
  /** Total number of students */
  totalCount: number;
  /** Whether session can be completed */
  canComplete: boolean;
  /** Completion percentage (0-100) */
  completionPercentage: number;
  /** Handle back button press */
  handleBack: () => void;
  /** Handle student list open */
  handleOpenStudentList: () => void;
  /** Handle session complete */
  handleComplete: () => void;
  /** Handle menu open */
  handleOpenMenu: () => void;
}

/**
 * Trigger haptic feedback (if supported)
 * 
 * iOS: Uses Taptic Engine
 * Android: Uses Vibration API
 * Web: Gracefully degrades
 */
function triggerHaptic(type: "light" | "medium" | "heavy" = "light") {
  // Check if running in native app context
  if (typeof window !== "undefined") {
    // iOS Haptic Feedback
    if ("webkit" in window && "messageHandlers" in (window as any).webkit) {
      try {
        (window as any).webkit.messageHandlers.haptic?.postMessage(type);
      } catch (e) {
        // Silently fail
      }
    }
    
    // Android Vibration API
    if ("vibrate" in navigator) {
      const duration = type === "light" ? 10 : type === "medium" ? 20 : 30;
      navigator.vibrate(duration);
    }
    
    // Web Vibration API (fallback)
    if ("vibrate" in navigator) {
      const pattern = type === "light" ? [5] : type === "medium" ? [10] : [15];
      navigator.vibrate(pattern);
    }
  }
}

/**
 * Save mode preference to localStorage
 */
function saveModePreference(mode: "single" | "multi") {
  try {
    localStorage.setItem("scanner-mode-preference", mode);
  } catch (e) {
    // Silently fail if localStorage unavailable
  }
}

/**
 * Load mode preference from localStorage
 */
function loadModePreference(): "single" | "multi" | null {
  try {
    const saved = localStorage.getItem("scanner-mode-preference");
    return saved === "single" || saved === "multi" ? saved : null;
  } catch (e) {
    return null;
  }
}

/**
 * Main hook for scanner dock functionality
 */
export function useScannerDock({
  initialMode = "single",
  totalStudents,
  onBack,
  onOpenStudentList,
  onComplete,
  onOpenMenu,
  enableHaptics = true
}: UseScannerDockOptions): UseScannerDockReturn {
  // Load saved mode preference or use initial
  const [mode, setModeState] = useState<"single" | "multi">(() => {
    return loadModePreference() || initialMode;
  });

  // Track number of students scanned
  const [scannedCount, setScannedCount] = useState(0);

  /**
   * Change scanning mode with haptic feedback
   */
  const setMode = useCallback((newMode: "single" | "multi") => {
    setModeState(newMode);
    saveModePreference(newMode);
    
    if (enableHaptics) {
      triggerHaptic("light");
    }

    // Track analytics
    if (typeof window !== "undefined" && "gtag" in window) {
      (window as any).gtag("event", "scanner_mode_change", {
        mode: newMode
      });
    }
  }, [enableHaptics]);

  /**
   * Calculate completion percentage
   */
  const completionPercentage = totalStudents > 0
    ? Math.round((scannedCount / totalStudents) * 100)
    : 0;

  /**
   * Determine if session can be completed
   * Requires at least one student scanned
   */
  const canComplete = scannedCount > 0;

  /**
   * Handle back button with confirmation if needed
   */
  const handleBack = useCallback(() => {
    if (enableHaptics) {
      triggerHaptic("medium");
    }

    // If session in progress, confirm before exiting
    if (scannedCount > 0) {
      const confirmed = window.confirm(
        `You have scanned ${scannedCount} student${scannedCount !== 1 ? "s" : ""}. Are you sure you want to exit?`
      );
      
      if (!confirmed) {
        return;
      }
    }

    onBack?.();
  }, [scannedCount, enableHaptics, onBack]);

  /**
   * Handle student list open
   */
  const handleOpenStudentList = useCallback(() => {
    if (enableHaptics) {
      triggerHaptic("light");
    }

    onOpenStudentList?.();

    // Track analytics
    if (typeof window !== "undefined" && "gtag" in window) {
      (window as any).gtag("event", "scanner_student_list_open", {
        scanned_count: scannedCount,
        total_count: totalStudents
      });
    }
  }, [scannedCount, totalStudents, enableHaptics, onOpenStudentList]);

  /**
   * Handle session complete
   */
  const handleComplete = useCallback(() => {
    if (!canComplete) {
      return;
    }

    if (enableHaptics) {
      triggerHaptic("heavy");
    }

    onComplete?.();

    // Track analytics
    if (typeof window !== "undefined" && "gtag" in window) {
      (window as any).gtag("event", "scanner_session_complete", {
        scanned_count: scannedCount,
        total_count: totalStudents,
        completion_percentage: completionPercentage
      });
    }
  }, [canComplete, scannedCount, totalStudents, completionPercentage, enableHaptics, onComplete]);

  /**
   * Handle menu open
   */
  const handleOpenMenu = useCallback(() => {
    if (enableHaptics) {
      triggerHaptic("light");
    }

    onOpenMenu?.();
  }, [enableHaptics, onOpenMenu]);

  return {
    mode,
    setMode,
    scannedCount,
    setScannedCount,
    totalCount: totalStudents,
    canComplete,
    completionPercentage,
    handleBack,
    handleOpenStudentList,
    handleComplete,
    handleOpenMenu
  };
}
