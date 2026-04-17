"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CategoryNav } from "./_components/CategoryNav";
import { ProfileSection } from "./_components/sections/ProfileSection";
import { AppPreferencesSection } from "./_components/sections/AppPreferencesSection";
import { AccountSection } from "./_components/sections/AccountSection";

export type SettingsCategory = "profile" | "preferences" | "security";

export default function SettingsPage() {
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>("profile");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(true);

  const renderSection = () => {
    switch (activeCategory) {
      case "profile":
        return <ProfileSection />;
      case "preferences":
        return <AppPreferencesSection />;
      case "security":
        return <AccountSection />;
      default:
        return <ProfileSection />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#f5f5f7] dark:bg-zinc-950" dir="rtl">
      {/* Mobile header */}
      <div className="md:hidden sticky top-0 z-20 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-b border-black/5 dark:border-white/10">
        <div className="flex items-center justify-between px-4 h-14">
          <h1 className="text-lg font-semibold text-[#1d1d1f] dark:text-zinc-50">
            الإعدادات
          </h1>
          {!isMobileMenuOpen && (
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="text-sm text-[#0071e3] dark:text-purple-400 font-medium"
            >
              القائمة
            </button>
          )}
        </div>
      </div>

      {/* Desktop header */}
      <div className="hidden md:block sticky top-0 z-20 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-b border-black/5 dark:border-white/10">
        <div className="px-8 h-16 flex items-center">
          <h1 className="text-xl font-semibold text-[#1d1d1f] dark:text-zinc-50">
            الإعدادات
          </h1>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop sidebar */}
        <div className="hidden md:block w-64 border-l border-black/5 dark:border-white/10 bg-white/50 dark:bg-zinc-900 backdrop-blur-xl overflow-y-auto">
          <CategoryNav
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        </div>

        {/* Mobile category list */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="md:hidden fixed inset-0 z-30 bg-[#f5f5f7] dark:bg-zinc-900 pt-14"
            >
              <CategoryNav
                activeCategory={activeCategory}
                onCategoryChange={(category) => {
                  setActiveCategory(category);
                  setIsMobileMenuOpen(false);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content panel */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="max-w-4xl mx-auto p-4 md:p-8"
            >
              {renderSection()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
