'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Droplet, 
  Heart, 
  Building2, 
  BookOpen, 
  GraduationCap,
  Clock,
  Plus,
  Minus,
  ChevronRight,
  X,
  Search,
  Dumbbell,
  Trophy,
  Trees,
  Laptop,
  FlaskConical,
  Palette,
  Music,
  MapPin,
  Info
} from 'lucide-react';

interface Student {
  id: number;
  name: string;
  grade: string;
  section: string;
}

interface Destination {
  id: string;
  name: string;
  nameAr: string;
  icon: string;
  defaultDuration: number;
  color: string;
  category: string;
  requiresScan?: boolean;
  description?: string;
}

interface Props {
  mode: 'single' | 'group';
  students: Student[];
  onComplete: (destinations: Destination[]) => void;
  onBack: () => void;
}

const DESTINATIONS: Destination[] = [
  // Basic Facilities
  { 
    id: 'bathroom', 
    name: 'Bathroom', 
    nameAr: 'دورة المياه',
    icon: 'droplet', 
    defaultDuration: 10, 
    color: 'blue',
    category: 'Basic Facilities'
  },
  { 
    id: 'nurse', 
    name: 'Nurse Office', 
    nameAr: 'عيادة المدرسة',
    icon: 'heart', 
    defaultDuration: 20, 
    color: 'red',
    category: 'Medical'
  },
  { 
    id: 'office', 
    name: 'Main Office', 
    nameAr: 'المكتب الرئيسي',
    icon: 'building', 
    defaultDuration: 15, 
    color: 'purple',
    category: 'Administration'
  },
  
  // Learning Resources
  { 
    id: 'lrc', 
    name: 'Learning Resource Center', 
    nameAr: 'مركز مصادر التعلم',
    icon: 'book', 
    defaultDuration: 30, 
    color: 'green',
    category: 'Learning'
  },
  { 
    id: 'library', 
    name: 'Library', 
    nameAr: 'المكتبة',
    icon: 'book', 
    defaultDuration: 30, 
    color: 'green',
    category: 'Learning'
  },
  
  // Sports Facilities
  { 
    id: 'sports-field', 
    name: 'Sports Field', 
    nameAr: 'الملعب الرياضي',
    icon: 'trophy', 
    defaultDuration: 45, 
    color: 'cyan',
    category: 'Sports'
  },
  { 
    id: 'football-field', 
    name: 'Football Field', 
    nameAr: 'ملعب كرة القدم',
    icon: 'dumbbell', 
    defaultDuration: 45, 
    color: 'cyan',
    category: 'Sports'
  },
  { 
    id: 'basketball-court', 
    name: 'Basketball Court', 
    nameAr: 'ملعب كرة السلة',
    icon: 'trophy', 
    defaultDuration: 45, 
    color: 'cyan',
    category: 'Sports'
  },
  { 
    id: 'schoolyard', 
    name: 'Schoolyard', 
    nameAr: 'ساحة المدرسة',
    icon: 'trees', 
    defaultDuration: 30, 
    color: 'cyan',
    category: 'Sports'
  },
  
  // Specialized Rooms
  { 
    id: 'it-room', 
    name: 'IT Lab', 
    nameAr: 'مختبر الحاسوب',
    icon: 'laptop', 
    defaultDuration: 45, 
    color: 'indigo',
    category: 'Labs'
  },
  { 
    id: 'science-lab', 
    name: 'Science Lab', 
    nameAr: 'مختبر العلوم',
    icon: 'flask', 
    defaultDuration: 45, 
    color: 'indigo',
    category: 'Labs'
  },
  { 
    id: 'art-room', 
    name: 'Art Room', 
    nameAr: 'غرفة الفنون',
    icon: 'palette', 
    defaultDuration: 45, 
    color: 'pink',
    category: 'Creative'
  },
  { 
    id: 'music-room', 
    name: 'Music Room', 
    nameAr: 'غرفة الموسيقى',
    icon: 'music', 
    defaultDuration: 45, 
    color: 'pink',
    category: 'Creative'
  },
  
  // Teacher (Special)
  { 
    id: 'teacher', 
    name: 'Teacher Location', 
    nameAr: 'موقع المعلم',
    icon: 'graduation', 
    defaultDuration: 15, 
    color: 'orange',
    category: 'Staff',
    requiresScan: true,
    description: 'Student will scan card with teacher to confirm location'
  },
];

const ICON_MAP: Record<string, any> = {
  droplet: Droplet,
  heart: Heart,
  building: Building2,
  book: BookOpen,
  graduation: GraduationCap,
  dumbbell: Dumbbell,
  trophy: Trophy,
  trees: Trees,
  laptop: Laptop,
  flask: FlaskConical,
  palette: Palette,
  music: Music,
  mappin: MapPin
};

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; gradient: string }> = {
  blue: {
    bg: 'bg-blue-50',
    border: 'border-blue-500',
    text: 'text-blue-600',
    gradient: 'from-blue-500 to-blue-600'
  },
  red: {
    bg: 'bg-red-50',
    border: 'border-red-500',
    text: 'text-red-600',
    gradient: 'from-red-500 to-red-600'
  },
  purple: {
    bg: 'bg-purple-50',
    border: 'border-purple-500',
    text: 'text-purple-600',
    gradient: 'from-purple-500 to-purple-600'
  },
  green: {
    bg: 'bg-green-50',
    border: 'border-green-500',
    text: 'text-green-600',
    gradient: 'from-green-500 to-green-600'
  },
  orange: {
    bg: 'bg-orange-50',
    border: 'border-orange-500',
    text: 'text-orange-600',
    gradient: 'from-orange-500 to-orange-600'
  },
  cyan: {
    bg: 'bg-cyan-50',
    border: 'border-cyan-500',
    text: 'text-cyan-600',
    gradient: 'from-cyan-500 to-cyan-600'
  },
  indigo: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-500',
    text: 'text-indigo-600',
    gradient: 'from-indigo-500 to-indigo-600'
  },
  pink: {
    bg: 'bg-pink-50',
    border: 'border-pink-500',
    text: 'text-pink-600',
    gradient: 'from-pink-500 to-pink-600'
  }
};

export function ExitWizardStep2({ mode, students, onComplete, onBack }: Props) {
  const [selectedDestinations, setSelectedDestinations] = useState<Map<string, number>>(new Map());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Get unique categories
  const categories = ['all', ...Array.from(new Set(DESTINATIONS.map(d => d.category)))];

  // Filter destinations
  const filteredDestinations = DESTINATIONS.filter(dest => {
    const matchesSearch = 
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.nameAr.includes(searchQuery) ||
      dest.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || dest.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDestinationToggle = (dest: Destination) => {
    setSelectedDestinations(prev => {
      const newMap = new Map(prev);
      if (newMap.has(dest.id)) {
        newMap.delete(dest.id);
      } else {
        newMap.set(dest.id, dest.defaultDuration);
      }
      return newMap;
    });
  };

  const handleDurationChange = (destId: string, delta: number) => {
    setSelectedDestinations(prev => {
      const newMap = new Map(prev);
      const current = newMap.get(destId) || 0;
      const newValue = Math.max(5, Math.min(120, current + delta));
      newMap.set(destId, newValue);
      return newMap;
    });
  };

  const handleContinue = () => {
    const destinations = DESTINATIONS
      .filter(d => selectedDestinations.has(d.id))
      .map(d => ({
        ...d,
        defaultDuration: selectedDestinations.get(d.id)!
      }));
    onComplete(destinations);
  };

  const canProceed = selectedDestinations.size > 0;
  const isSingleMode = mode === 'single';
  const maxSelections = isSingleMode ? 1 : 999;

  return (
    <div className="h-screen bg-gradient-to-br from-zinc-50 via-white to-purple-50/30 overflow-hidden">
      {/* Floating Header */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6">
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 overflow-hidden"
        >
          <div className="px-6 py-4 flex items-center justify-between">
            <button
              onClick={onBack}
              className="w-11 h-11 rounded-2xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            >
              <X className="w-5 h-5 text-zinc-700" />
            </button>
            
            <div className="text-center">
              <div className="text-sm font-semibold text-zinc-900">Select Destination</div>
              <div className="text-xs text-zinc-500 font-medium">Step 2 of 3</div>
            </div>
            
            <div className="w-11" />
          </div>
          
          {/* Progress Bar */}
          <div className="h-1.5 bg-zinc-100">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%]"
              initial={{ width: '33.33%' }}
              animate={{ 
                width: '66.66%',
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
              }}
              transition={{ 
                width: { duration: 0.5, ease: 'easeOut' },
                backgroundPosition: { duration: 3, repeat: Infinity, ease: 'linear' }
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Scrollable Content */}
      <div className="pt-32 pb-32 px-6 max-w-2xl mx-auto overflow-y-auto scrollbar-hide" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-zinc-900">
                {isSingleMode ? 'Where is the student going?' : 'Select destinations'}
              </h1>
              <p className="text-zinc-600">
                {isSingleMode 
                  ? 'Choose one destination and set the duration'
                  : `${students.length} students selected • Choose multiple destinations`
                }
              </p>
            </div>

            {/* Selected Students Preview */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {students.slice(0, 5).map((student, index) => (
                <div
                  key={student.id}
                  className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-lg"
                  style={{ marginLeft: index > 0 ? '-8px' : '0' }}
                >
                  {student.name.charAt(0)}
                </div>
              ))}
              {students.length > 5 && (
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-600 font-semibold text-xs">
                  +{students.length - 5}
                </div>
              )}
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search destinations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white border-2 border-zinc-200 focus:border-purple-500 focus:outline-none transition-colors text-zinc-900 placeholder:text-zinc-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-zinc-200 hover:bg-zinc-300 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4 text-zinc-600" />
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-xl font-medium text-sm whitespace-nowrap transition-all flex-shrink-0 ${
                    selectedCategory === category
                      ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                      : 'bg-white border-2 border-zinc-200 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  {category === 'all' ? 'All Locations' : category}
                </button>
              ))}
            </div>

            {/* Destinations Grid */}
            <div className="grid gap-4 mt-4">
              {filteredDestinations.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                  <p className="text-zinc-500">No destinations found</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                filteredDestinations.map((dest, index) => {
                const isSelected = selectedDestinations.has(dest.id);
                const duration = selectedDestinations.get(dest.id) || dest.defaultDuration;
                const Icon = ICON_MAP[dest.icon];
                const colors = COLOR_MAP[dest.color];
                const isDisabled = !isSelected && selectedDestinations.size >= maxSelections;

                return (
                  <motion.div
                    key={dest.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`rounded-3xl transition-all ${
                      isSelected
                        ? `${colors.bg} border-2 ${colors.border} shadow-xl`
                        : isDisabled
                        ? 'bg-zinc-50 border-2 border-zinc-200 opacity-50'
                        : 'bg-white border-2 border-zinc-200 hover:border-zinc-300 hover:shadow-lg'
                    }`}
                  >
                    <button
                      onClick={() => !isDisabled && handleDestinationToggle(dest)}
                      disabled={isDisabled}
                      className="w-full p-6 text-left"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                          isSelected
                            ? `bg-gradient-to-br ${colors.gradient} shadow-lg`
                            : 'bg-zinc-100'
                        }`}>
                          <Icon className={`w-7 h-7 ${isSelected ? 'text-white' : 'text-zinc-400'}`} />
                        </div>
                        
                        <div className="flex-1">
                          <div className={`text-xl font-semibold ${isSelected ? colors.text : 'text-zinc-900'}`}>
                            {dest.name}
                          </div>
                          <div className="text-sm text-zinc-500">
                            {dest.nameAr} • {dest.category}
                          </div>
                        </div>
                        
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className={`w-8 h-8 rounded-full bg-gradient-to-br ${colors.gradient} flex items-center justify-center shadow-lg`}
                          >
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </motion.div>
                        )}
                      </div>

                      {/* Special Notice for Teacher */}
                      {dest.requiresScan && (
                        <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-2">
                          <Info className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                          <div className="text-sm text-orange-900">
                            <span className="font-semibold">Requires scan: </span>
                            {dest.description}
                          </div>
                        </div>
                      )}
                    </button>

                    {/* Duration Controls */}
                    {isSelected && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-6 pb-6"
                      >
                        <div className="pt-4 border-t border-zinc-200/50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-zinc-600">
                              <Clock className="w-4 h-4" />
                              <span className="text-sm font-medium">Duration</span>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDurationChange(dest.id, -5);
                                }}
                                className="w-10 h-10 rounded-xl bg-white border-2 border-zinc-200 hover:border-zinc-300 flex items-center justify-center transition-colors"
                              >
                                <Minus className="w-4 h-4 text-zinc-600" />
                              </button>
                              
                              <div className={`min-w-[80px] text-center px-4 py-2 rounded-xl ${colors.bg} border-2 ${colors.border}`}>
                                <div className={`text-2xl font-bold ${colors.text}`}>{duration}</div>
                                <div className="text-xs text-zinc-500">minutes</div>
                              </div>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDurationChange(dest.id, 5);
                                }}
                                className="w-10 h-10 rounded-xl bg-white border-2 border-zinc-200 hover:border-zinc-300 flex items-center justify-center transition-colors"
                              >
                                <Plus className="w-4 h-4 text-zinc-600" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })
              )}
            </div>
          </motion.div>
      </div>

      {/* Floating Footer */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 p-4"
        >
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="px-6 py-3.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 font-semibold text-zinc-700 transition-all hover:scale-105 active:scale-95"
            >
              Back
            </button>
            
            <button
              onClick={handleContinue}
              disabled={!canProceed}
              className={`flex-1 py-3.5 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                canProceed
                  ? 'bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%] text-white shadow-xl shadow-purple-500/40 hover:shadow-2xl hover:shadow-purple-500/50 hover:scale-[1.02] active:scale-[0.98]'
                  : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
              }`}
              style={canProceed ? { animation: 'gradient-shift 3s ease infinite' } : {}}
            >
              Continue
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
