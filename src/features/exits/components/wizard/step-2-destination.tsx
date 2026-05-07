'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Plus, Minus, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface DestinationWithTime {
  id: string;
  duration: number;
}

interface Step2DestinationProps {
  selectedDestinations: DestinationWithTime[];
  onToggleDestination: (id: string, duration: number) => void;
  onUpdateDuration: (id: string, duration: number) => void;
  onContinue: () => void;
  mode: 'single' | 'group';
}

interface Destination {
  id: string;
  name_ar: string;
  name_en: string;
  icon: string;
  defaultDuration: number;
  subcategory?: string;
}

const DESTINATION_CATEGORIES = [
  {
    id: 'learning',
    name_ar: 'المناطق التعليمية',
    name_en: 'Learning Areas',
    icon: '📚',
    color: 'from-blue-500 to-blue-600',
    destinations: [
      { id: 'classroom', name_ar: 'الفصل الدراسي', name_en: 'Classroom', icon: '🏫', defaultDuration: 15 },
      { id: 'science_lab', name_ar: 'مختبر العلوم', name_en: 'Science Lab', icon: '🔬', defaultDuration: 30, subcategory: 'lab' },
      { id: 'computer_lab', name_ar: 'مختبر الحاسوب', name_en: 'Computer Lab', icon: '💻', defaultDuration: 30, subcategory: 'lab' },
      { id: 'language_lab', name_ar: 'مختبر اللغات', name_en: 'Language Lab', icon: '🗣️', defaultDuration: 30, subcategory: 'lab' },
      { id: 'resource_center', name_ar: 'مركز مصادر التعلم', name_en: 'Learning Resource Center', icon: '📖', defaultDuration: 25 },
    ]
  },
  {
    id: 'creative',
    name_ar: 'الأنشطة والمساحات الإبداعية',
    name_en: 'Activities & Creative Spaces',
    icon: '🎨',
    color: 'from-purple-500 to-purple-600',
    destinations: [
      { id: 'art_room', name_ar: 'غرفة الفنون', name_en: 'Art Room', icon: '🎨', defaultDuration: 40 },
      { id: 'music_room', name_ar: 'غرفة الموسيقى', name_en: 'Music Room', icon: '🎵', defaultDuration: 40 },
      { id: 'theater', name_ar: 'المسرح المدرسي', name_en: 'School Theater', icon: '🎭', defaultDuration: 45 },
    ]
  },
  {
    id: 'sports',
    name_ar: 'المناطق الرياضية',
    name_en: 'Sports Areas',
    icon: '⚽',
    color: 'from-green-500 to-green-600',
    destinations: [
      { id: 'football_field', name_ar: 'ملعب كرة القدم', name_en: 'Football Field', icon: '⚽', defaultDuration: 45 },
      { id: 'basketball_court', name_ar: 'ملعب كرة السلة', name_en: 'Basketball Court', icon: '🏀', defaultDuration: 45 },
      { id: 'volleyball_court', name_ar: 'ملعب الكرة الطائرة', name_en: 'Volleyball Court', icon: '🏐', defaultDuration: 45 },
    ]
  },
  {
    id: 'services',
    name_ar: 'الخدمات اليومية',
    name_en: 'Daily Services',
    icon: '🏥',
    color: 'from-red-500 to-red-600',
    destinations: [
      { id: 'cafeteria', name_ar: 'الكافتيريا', name_en: 'Cafeteria', icon: '🍽️', defaultDuration: 20 },
      { id: 'restroom', name_ar: 'دورة المياه', name_en: 'Restroom', icon: '🚻', defaultDuration: 5 },
      { id: 'clinic', name_ar: 'العيادة', name_en: 'School Clinic', icon: '🏥', defaultDuration: 15 },
    ]
  },
  {
    id: 'administrative',
    name_ar: 'المناطق الإدارية',
    name_en: 'Administrative Areas',
    icon: '🏢',
    color: 'from-gray-500 to-gray-600',
    destinations: [
      { id: 'principal_office', name_ar: 'مكتب المدير', name_en: 'Principal Office', icon: '👔', defaultDuration: 15 },
      { id: 'vice_principal_office', name_ar: 'مكتب الوكيل', name_en: 'Vice Principal Office', icon: '📋', defaultDuration: 15 },
      { id: 'teachers_room', name_ar: 'غرفة المعلمين', name_en: 'Teachers Room', icon: '👨‍🏫', defaultDuration: 10 },
      { id: 'student_affairs', name_ar: 'شؤون الطلاب', name_en: 'Student Affairs Office', icon: '📝', defaultDuration: 15 },
    ]
  },
  {
    id: 'special',
    name_ar: 'حالات خاصة',
    name_en: 'Special Cases',
    icon: '👨‍🏫',
    color: 'from-amber-500 to-amber-600',
    destinations: [
      { id: 'going_to_teacher', name_ar: 'الذهاب إلى معلم', name_en: 'Going to a Teacher', icon: '👨‍🏫', defaultDuration: 10 },
      { id: 'home', name_ar: 'المنزل', name_en: 'Going Home', icon: '🏠', defaultDuration: 0 },
    ]
  },
];

export function Step2Destination({ 
  selectedDestinations, 
  onToggleDestination, 
  onUpdateDuration, 
  onContinue,
  mode = 'single'
}: Step2DestinationProps) {
  const { t, language } = useTranslation();
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['learning']);
  const [selectedForTimeAdjust, setSelectedForTimeAdjust] = useState<string | null>(null);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const isSelected = (id: string) => selectedDestinations.some(d => d.id === id);
  
  const getSelectedDestination = (id: string) => selectedDestinations.find(d => d.id === id);

  const handleDestinationClick = (dest: Destination) => {
    const selected = getSelectedDestination(dest.id);
    
    // Always show time adjustment for selected destinations
    if (!selected) {
      onToggleDestination(dest.id, dest.defaultDuration);
      setSelectedForTimeAdjust(dest.id);
    } else {
      // Toggle time adjustment panel
      setSelectedForTimeAdjust(selectedForTimeAdjust === dest.id ? null : dest.id);
    }
  };

  const adjustTime = (destId: string, change: number) => {
    const dest = getSelectedDestination(destId);
    if (dest) {
      const newDuration = Math.max(0, dest.duration + change);
      onUpdateDuration(destId, newDuration);
    }
  };

  const handleContinue = () => {
    setSelectedForTimeAdjust(null);
    onContinue();
  };

  return (
    <div className="space-y-6 flex-1 flex flex-col">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center flex-shrink-0"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 mb-4 shadow-lg"
        >
          <span className="text-3xl">📍</span>
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">{t.exits.whereTo}</h2>
        <p className="text-lg text-gray-600">
          {mode === 'single' 
            ? t.exits.selectDestination 
            : `${t.exits.chooseDestinations} • ${selectedDestinations.length} ${t.exits.selected}`
          }
        </p>
      </motion.div>

      {/* Categories */}
      <div 
        className="space-y-3 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-28"
      >        {DESTINATION_CATEGORIES.map((category, catIndex) => {
          const isExpanded = expandedCategories.includes(category.id);
          
          return (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: catIndex * 0.05 }}
              className="bg-white rounded-2xl shadow-[0_4px_0_0_#E5E5E5] overflow-hidden"
            >
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category.id)}
                className="w-full p-5 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center text-2xl`}>
                    {category.icon}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-gray-900" dir="rtl">{category.name_ar}</p>
                    <p className="text-sm text-gray-600">{category.name_en}</p>
                  </div>
                </div>
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                </motion.div>
              </button>

              {/* Destinations */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-gray-100"
                  >
                    <div className="p-3 grid grid-cols-2 gap-2">
                      {category.destinations.map((dest, destIndex) => {
                        const selected = isSelected(dest.id);
                        const selectedDest = getSelectedDestination(dest.id);
                        const showTimeAdjust = selected && selectedForTimeAdjust === dest.id;

                        return (
                          <motion.div
                            key={dest.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: destIndex * 0.03 }}
                          >
                            <button
                              onClick={() => handleDestinationClick(dest)}
                              className={`w-full rounded-xl p-4 transition-all ${
                                selected
                                  ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg'
                                  : 'bg-gray-50 hover:bg-gray-100'
                              }`}
                            >
                              <div className="text-center">
                                <div className="text-3xl mb-2">{dest.icon}</div>
                                <p className={`font-bold text-sm mb-1 ${selected ? 'text-white' : 'text-gray-900'}`} dir="rtl">
                                  {dest.name_ar}
                                </p>
                                <p className={`text-xs ${selected ? 'text-white/80' : 'text-gray-600'}`}>
                                  {dest.name_en}
                                </p>
                                {selected && selectedDest && (
                                  <div className="mt-2 text-xs font-bold text-white">
                                    {selectedDest.duration} min
                                  </div>
                                )}
                              </div>
                            </button>

                            {/* Time Adjustment Panel */}
                            <AnimatePresence>
                              {showTimeAdjust && selectedDest && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="mt-2 bg-purple-50 rounded-xl p-3"
                                >
                                  <p className="text-xs text-purple-900 font-semibold mb-2 text-center">
                                    Adjust Duration
                                  </p>
                                  <div className="flex items-center justify-center gap-3">
                                    <motion.button
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => adjustTime(dest.id, -5)}
                                      disabled={selectedDest.duration <= 0}
                                      className="w-10 h-10 rounded-lg bg-white shadow-md flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                                    >
                                      <Minus className="w-4 h-4 text-purple-600" />
                                    </motion.button>
                                    <div className="text-center min-w-[60px]">
                                      <div className="text-2xl font-bold text-purple-900">
                                        {selectedDest.duration}
                                      </div>
                                      <div className="text-xs text-purple-600">minutes</div>
                                    </div>
                                    <motion.button
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => adjustTime(dest.id, 5)}
                                      className="w-10 h-10 rounded-lg bg-white shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors"
                                    >
                                      <Plus className="w-4 h-4 text-purple-600" />
                                    </motion.button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Fixed Continue Button */}
      <AnimatePresence>
        {selectedDestinations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-0 left-0 right-0 px-4 z-50 pb-safe bg-gradient-to-t from-white via-white to-transparent pt-4"
            style={{
              paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)',
            }}
          >
            <div className="max-w-3xl mx-auto">
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleContinue}
                className="w-full py-5 rounded-2xl font-bold text-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-[0_6px_0_0_#7E22CE] hover:shadow-[0_8px_0_0_#7E22CE] hover:-translate-y-0.5 active:shadow-[0_3px_0_0_#7E22CE] active:translate-y-0.5 transition-all"
              >
                Continue with {selectedDestinations.length} destination{selectedDestinations.length > 1 ? 's' : ''}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
