"use client";

import { Button } from "./button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Check, X, LucideIcon } from "lucide-react";
import { useState, ReactNode } from "react";

export interface NativeActionProps {
  /**
   * Callback when action button is first clicked (shows confirmation)
   */
  onConfirm: () => void;

  /**
   * Callback when action is confirmed
   */
  onAction: () => void;

  /**
   * Text to show on the action button
   * Default: "Action"
   */
  buttonText?: string;

  /**
   * Text to show on the confirm button
   * Default: "Confirm"
   */
  confirmText?: string;

  /**
   * Icon to show on the action button
   */
  ActionIcon?: LucideIcon;

  /**
   * Icon to show on the confirm button
   * Default: Check
   */
  ConfirmIcon?: LucideIcon;

  /**
   * Button variant
   * Default: "default"
   */
  variant?: "default" | "outline" | "ghost" | "link";

  /**
   * Size variant
   * Default: "md"
   */
  size?: "sm" | "md" | "lg";

  /**
   * Show icon in button
   * Default: true
   */
  showIcon?: boolean;

  /**
   * Additional class names for the container
   */
  className?: string;

  /**
   * Additional class names for the action button
   */
  buttonClassName?: string;

  /**
   * Disable the button
   */
  disabled?: boolean;

  /**
   * Custom content to render instead of button text
   */
  children?: ReactNode;
}

const sizeVariants = {
  sm: "h-8 text-xs px-3",
  md: "h-10 text-sm px-4",
  lg: "h-12 text-base px-6",
};

const iconSizeVariants = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

const cancelButtonSizes = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

// Smooth spring preset for natural feel
const smoothSpring = {
  type: "spring" as const,
  bounce: 0,
  duration: 0.35,
};

export function NativeAction({
  onConfirm,
  onAction,
  buttonText = "Action",
  confirmText = "Confirm",
  ActionIcon,
  ConfirmIcon = Check,
  variant = "default",
  size = "md",
  showIcon = true,
  className,
  buttonClassName,
  disabled = false,
  children,
}: NativeActionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleActionClick = () => {
    if (!disabled) {
      setIsExpanded(true);
      onConfirm();
    }
  };

  const handleConfirm = () => {
    onAction();
    setIsExpanded(false);
  };

  const handleCancel = () => {
    setIsExpanded(false);
  };

  return (
    <MotionConfig transition={smoothSpring}>
      <motion.div
        layout
        className={cn("relative inline-flex items-center gap-2", className)}
      >
        {/* Main Action/Confirm button */}
        <motion.div
          layout
          whileHover={!disabled ? { scale: 1.02 } : undefined}
          whileTap={!disabled ? { scale: 0.98 } : undefined}
        >
          <Button
            variant={variant}
            size="default"
            className={cn(
              sizeVariants[size],
              "cursor-pointer transition-shadow",
              disabled && "opacity-50 cursor-not-allowed",
              buttonClassName
            )}
            onClick={isExpanded ? handleConfirm : handleActionClick}
            disabled={disabled}
            aria-label={isExpanded ? confirmText : buttonText}
          >
            {children ? (
              children
            ) : (
              <>
                <AnimatePresence mode="wait" initial={false}>
                  {showIcon && (
                    <motion.span
                      key={isExpanded ? "confirm-icon" : "action-icon"}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.15 }}
                      className="mr-2 flex items-center"
                    >
                      {isExpanded ? (
                        <ConfirmIcon className={iconSizeVariants[size]} />
                      ) : ActionIcon ? (
                        <ActionIcon className={iconSizeVariants[size]} />
                      ) : null}
                    </motion.span>
                  )}
                </AnimatePresence>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={isExpanded ? "confirm" : "action"}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                  >
                    {isExpanded ? confirmText : buttonText}
                  </motion.span>
                </AnimatePresence>
              </>
            )}
          </Button>
        </motion.div>

        {/* Cancel button */}
        <AnimatePresence mode="popLayout">
          {isExpanded && (
            <motion.div
              key="cancel-button"
              layout
              initial={{ opacity: 0, scale: 0.8, x: -8 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: -8 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant="outline"
                size="icon"
                className={cn(
                  cancelButtonSizes[size],
                  "cursor-pointer transition-shadow"
                )}
                onClick={handleCancel}
                aria-label="Cancel action"
              >
                <X className={iconSizeVariants[size]} />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
}
