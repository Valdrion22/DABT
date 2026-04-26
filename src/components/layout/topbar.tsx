'use client';

import { useRef, useState, useEffect } from 'react';
import { Search, Menu, Bell, Settings, Command, X, Clock, BookOpen, Coffee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useKeyboardShortcut } from '@/hooks/use-keyboard-shortcut';
import { useUser } from '@/lib/contexts/user-context';
import { createClient } from '@/lib/supabase/client';
import { LanguageChooser } from '@/components/language-chooser';
import { useTranslation } from '@/lib/i18n';
import { useLanguageContext } from '@/contexts/language-context';

// Type definition
type Student = {
  id: number;
  full_name_en: string;
  full_name_ar: string;
  grade: string;
  section: string;
};
interface TopbarProps {
  /** Callback when mobile menu button is clicked */
  onMenuClick?: () => void;
  /** Number of unread notifications (optional, for badge display) */
  notificationCount?: number;
}

type SearchMode = 'student' | 'exit' | 'attendance' | null;
type FilterType = 'grade' | 'class' | null;

interface SearchFilter {
  type: FilterType;
  value: string;
}

/**
 * Premium Topbar - Apple/Samsung Level Design
 * 
 * Features:
 * - Smart status badge (Free, In Lesson, Break time)
 * - Intelligent search with mode detection (exit, attendance)
 * - Quick filters (grade, class)
 * - Keyboard shortcuts (1-4 for quick actions)
 * - Real-time status updates
 * - Glassmorphism design
 */
export function Topbar({ onMenuClick, notificationCount = 0 }: TopbarProps) {
  const { language  } = useLanguageContext();
  const { t } = useTranslation();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>(null);
  const [activeFilter, setActiveFilter] = useState<SearchFilter | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  
  // Smart status detection (placeholder until timetable integration lands)
  const [status] = useState<'free' | 'lesson' | 'break'>('lesson');
  
  // User avatar sign-out state
  const [isSignOutMode, setIsSignOutMode] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const signOutTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Get user context for logout functionality and user info
  const { user, logout } = useUser();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Get current user's school_id from the users table
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          if (!cancelled) setAllStudents([]);
          return;
        }

        // Get user's school_id
        const { data: userData } = await supabase
          .from('users')
          .select('school_id')
          .eq('id', user.id)
          .single<{ school_id: string }>();

        if (!userData?.school_id) {
          if (!cancelled) setAllStudents([]);
          return;
        }

        // Get students for this school
        const { data: students } = await supabase
          .from('students')
          .select('*')
          .eq('school_id', userData.school_id)
          .eq('is_active', true)
          .order('full_name_ar');

        if (!cancelled) setAllStudents(students || []);
      } catch (e) {
        console.error('Failed to load students for topbar search', e);
        if (!cancelled) setAllStudents([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  
  // Detect search mode and auto-convert
  useEffect(() => {
    const query = searchQuery.toLowerCase().trim();
    
    // Auto-convert "exit" to "exit "
    if (query === 'exit' && !searchQuery.endsWith(' ')) {
      setSearchQuery('exit ');
      setSearchMode('exit');
      setShowFilters(true);
      setShowResults(true);
      setFilteredStudents(allStudents);
      return;
    }
    
    // Auto-convert "attendance" to "attendance "
    if (query === 'attendance' && !searchQuery.endsWith(' ')) {
      setSearchQuery('attendance ');
      setSearchMode('attendance');
      setShowFilters(true);
      setShowResults(true);
      setFilteredStudents(allStudents);
      return;
    }
    
    // Handle exit mode with filtering
    if (query.startsWith('exit ')) {
      setSearchMode('exit');
      setShowFilters(true);
      const searchTerm = query.substring(5).trim().toLowerCase();
      
      let filtered = allStudents;
      
      // Apply active filter first
      if (activeFilter?.type === 'grade' && activeFilter.value) {
        filtered = filtered.filter(s => s.grade === parseInt(activeFilter.value));
      } else if (activeFilter?.type === 'class' && activeFilter.value) {
        const [grade, section] = activeFilter.String(value).split('-');
        filtered = filtered.filter(s => s.grade === parseInt(grade) && s.section === section);
      }
      
      // Then apply search term
      if (searchTerm) {
        filtered = filtered.filter(student =>
          student?.full_name_ar.toLowerCase().includes(searchTerm) ||
          (student.full_name_en || '').toLowerCase().includes(searchTerm)
        );
        
        // Sort: matches at start first (check both Arabic and English)
        filtered.sort((a, b) => {
          const aArStarts = a?.full_name_ar.toLowerCase().startsWith(searchTerm);
          const aEnStarts = (a.full_name_en || '').toLowerCase().startsWith(searchTerm);
          const bArStarts = b?.full_name_ar.toLowerCase().startsWith(searchTerm);
          const bEnStarts = (b.full_name_en || '').toLowerCase().startsWith(searchTerm);
          
          const aStarts = aArStarts || aEnStarts;
          const bStarts = bArStarts || bEnStarts;
          
          if (aStarts && !bStarts) return -1;
          if (!aStarts && bStarts) return 1;
          return 0;
        });
      }
      
      setFilteredStudents(filtered);
      setShowResults(true);
    } else if (query.startsWith('attendance ')) {
      setSearchMode('attendance');
      setShowFilters(true);
      const searchTerm = query.substring(11).trim().toLowerCase();
      
      let filtered = allStudents;
      
      // Apply active filter first
      if (activeFilter?.type === 'grade' && activeFilter.value) {
        filtered = filtered.filter(s => s.grade === parseInt(activeFilter.value));
      } else if (activeFilter?.type === 'class' && activeFilter.value) {
        const [grade, section] = activeFilter.String(value).split('-');
        filtered = filtered.filter(s => s.grade === parseInt(grade) && s.section === section);
      }
      
      // Then apply search term
      if (searchTerm) {
        filtered = filtered.filter(student =>
          student?.full_name_ar.toLowerCase().includes(searchTerm) ||
          (student.full_name_en || '').toLowerCase().includes(searchTerm)
        );
        
        // Sort: matches at start first (check both Arabic and English)
        filtered.sort((a, b) => {
          const aArStarts = a?.full_name_ar.toLowerCase().startsWith(searchTerm);
          const aEnStarts = (a.full_name_en || '').toLowerCase().startsWith(searchTerm);
          const bArStarts = b?.full_name_ar.toLowerCase().startsWith(searchTerm);
          const bEnStarts = (b.full_name_en || '').toLowerCase().startsWith(searchTerm);
          
          const aStarts = aArStarts || aEnStarts;
          const bStarts = bArStarts || bEnStarts;
          
          if (aStarts && !bStarts) return -1;
          if (!aStarts && bStarts) return 1;
          return 0;
        });
      }
      
      setFilteredStudents(filtered);
      setShowResults(true);
    } else if (query.length > 0) {
      setSearchMode('student');
      setShowFilters(false);
      setShowResults(false);
    } else {
      setSearchMode(null);
      setShowFilters(false);
      setShowResults(false);
      setFilteredStudents([]);
    }
  }, [searchQuery, activeFilter, allStudents]);
  
  // Keyboard shortcuts
  // Cmd/Ctrl+K to focus search
  useKeyboardShortcut(
    { key: 'k', metaKey: true },
    () => searchInputRef.current?.focus()
  );
  
  useKeyboardShortcut(
    { key: 'k', ctrlKey: true },
    () => searchInputRef.current?.focus()
  );
  
  // Quick action shortcuts (1-4)
  useKeyboardShortcut({ key: '1' }, () => handleQuickAction('attendance'));
  useKeyboardShortcut({ key: '2' }, () => handleQuickAction('exit'));
  useKeyboardShortcut({ key: '3' }, () => handleQuickAction('grade'));
  useKeyboardShortcut({ key: '4' }, () => handleQuickAction('class'));
  
  const handleQuickAction = (action: string) => {
    if (document.activeElement === searchInputRef.current) {
      // Only trigger if search is focused
      if (action === 'attendance') {
        setSearchQuery('attendance ');
      } else if (action === 'exit') {
        setSearchQuery('exit ');
      } else if (action === 'grade') {
        setActiveFilter({ type: 'grade', value: '' });
      } else if (action === 'class') {
        setActiveFilter({ type: 'class', value: '' });
      }
    }
  };
  
  const clearSearch = () => {
    setSearchQuery('');
    setSearchMode(null);
    setActiveFilter(null);
    setShowFilters(false);
    setShowResults(false);
    setFilteredStudents([]);
  };
  
  const getStatusConfig = () => {
    switch (status) {
      case 'free':
        return {
          label: t('status.youAreFree'),
          icon: Coffee,
          bg: 'from-emerald-500 to-teal-500',
          textColor: 'text-white',
          pulse: false,
        };
      case 'lesson':
        return {
          label: t('status.inLesson'),
          icon: BookOpen,
          bg: 'from-purple-600 to-purple-500',
          textColor: 'text-white',
          pulse: true,
        };
      case 'break':
        return {
          label: t('status.breakTime'),
          icon: Clock,
          bg: 'from-amber-500 to-orange-500',
          textColor: 'text-white',
          pulse: false,
        };
    }
  };
  
  const statusConfig = getStatusConfig();
  
  // Handle user avatar click
  const handleUserAvatarClick = async () => {
    if (isSignOutMode) {
      // If already in sign-out mode, perform actual sign out
      setIsSigningOut(true);
      
      try {
        await logout();
        // Navigation to login page is handled by UserContext
      } catch (error) {
        console.error('Sign out failed:', error);
        // Reset state on error
        setIsSigningOut(false);
        setIsSignOutMode(false);
      } finally {
        // Clear timer if it exists
        if (signOutTimerRef.current) {
          clearTimeout(signOutTimerRef.current);
          signOutTimerRef.current = null;
        }
      }
    } else {
      // Transform to sign-out button
      setIsSignOutMode(true);
      
      // Reset after 3 seconds
      signOutTimerRef.current = setTimeout(() => {
        setIsSignOutMode(false);
        signOutTimerRef.current = null;
      }, 3000);
    }
  };
  
  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (signOutTimerRef.current) {
        clearTimeout(signOutTimerRef.current);
      }
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-2xl backdrop-saturate-150 border-b border-zinc-200/60 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)]">
      <div className="flex items-center justify-between gap-3 px-4 lg:px-6 h-16" suppressHydrationWarning>
        {/* Left Section */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Mobile menu button - Only visible on mobile (< 768px) */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 w-10 h-10 rounded-full transition-all duration-200"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" strokeWidth={2} />
          </Button>

          {/* Smart Status Badge */}
          <div className="hidden md:flex items-center">
            <div 
              className={`relative flex items-center gap-2 px-3.5 h-10 rounded-full bg-gradient-to-r ${statusConfig.bg} shadow-lg shadow-purple-500/20 overflow-hidden group`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              
              {statusConfig.pulse && (
                <div className="absolute inset-0 rounded-full animate-pulse bg-white/10" />
              )}
              
              <statusConfig.icon className={`w-4 h-4 ${statusConfig.textColor} relative z-10 flex-shrink-0`} strokeWidth={2.5} />
              <span className={`text-[13px] font-semibold ${statusConfig.textColor} relative z-10 leading-none whitespace-nowrap`}>
                {statusConfig.label}
              </span>
            </div>
          </div>
        </div>

        {/* Center Section - Search Bar */}
        <div className="flex-1 max-w-2xl mx-auto relative">
          <div className="relative group">
            {/* Search icon or mode indicator */}
            <div className="absolute start-3.5 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none z-10">
              {searchMode === 'exit' && (
                <span className="px-2 py-0.5 text-[11px] font-bold bg-orange-100 text-orange-700 rounded-full leading-none">
                  EXIT
                </span>
              )}
              {searchMode === 'attendance' && (
                <span className="px-2 py-0.5 text-[11px] font-bold bg-purple-100 text-purple-700 rounded-full leading-none">
                  ATTEND
                </span>
              )}
              {!searchMode && (
                <Search 
                  className="w-4 h-4 text-zinc-400 group-focus-within:text-purple-600 transition-colors" 
                  strokeWidth={2}
                  aria-hidden="true" 
                />
              )}
            </div>
            
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('topbar.searchPlaceholder')}
              className="w-full h-10 ps-11 pe-28 text-[13px] bg-zinc-50/80 border border-zinc-200/80 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-400 focus:bg-white transition-all duration-200 placeholder:text-zinc-400"
              aria-label={t('common.search')}
            />
            
            {/* Right side controls */}
            <div className="absolute end-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {/* Clear button - Only show when there's text */}
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="w-6 h-6 flex items-center justify-center hover:bg-zinc-100 rounded-full transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5 text-zinc-400" strokeWidth={2} />
                </button>
              )}
              
              {/* Keyboard shortcut hint - Desktop only */}
              {!searchQuery && (
                <div className="hidden xl:flex items-center gap-0.5 pointer-events-none">
                  <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-zinc-200/80 rounded text-zinc-500 shadow-sm flex items-center">
                    <Command className="w-2.5 h-2.5" strokeWidth={2.5} />
                  </kbd>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-zinc-200/80 rounded text-zinc-500 shadow-sm">
                    K
                  </kbd>
                </div>
              )}
            </div>
          </div>
          
          {/* Apple-Quality Filter Bar - Positioned directly under search */}
          {showFilters && searchMode && (
            <div className="absolute top-[calc(100%+6px)] left-0 right-0 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="bg-white/95 backdrop-blur-xl backdrop-saturate-150 border border-zinc-200/60 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.08),0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-4 py-2.5 flex items-center gap-2">
                  {/* Filter label */}
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.08em] select-none">
                    {t('topbar.quickFilters')}
                  </span>
                  
                  {/* Divider */}
                  <div className="w-px h-4 bg-zinc-200" />
                  
                  {/* Filter buttons */}
                  <div className="flex items-center gap-1.5 flex-1">
                    <button
                      onClick={() => setActiveFilter(
                        activeFilter?.type === 'grade' ? null : { type: 'grade', value: '7' }
                      )}
                      className={`group relative h-7 px-3 text-[12px] font-semibold rounded-full transition-all duration-200 ${
                        activeFilter?.type === 'grade'
                          ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-md shadow-purple-500/30'
                          : 'bg-zinc-100/80 text-zinc-700 hover:bg-zinc-200/80 hover:scale-105'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {t('topbar.grade')} 7
                        <kbd className={`text-[10px] ${activeFilter?.type === 'grade' ? 'opacity-70' : 'opacity-50'}`}>
                          1
                        </kbd>
                      </span>
                    </button>
                    
                    <button
                      onClick={() => setActiveFilter(
                        activeFilter?.type === 'class' ? null : { type: 'class', value: '7-أ' }
                      )}
                      className={`group relative h-7 px-3 text-[12px] font-semibold rounded-full transition-all duration-200 ${
                        activeFilter?.type === 'class'
                          ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-md shadow-purple-500/30'
                          : 'bg-zinc-100/80 text-zinc-700 hover:bg-zinc-200/80 hover:scale-105'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {t('topbar.class')} 7-أ
                        <kbd className={`text-[10px] ${activeFilter?.type === 'class' ? 'opacity-70' : 'opacity-50'}`}>
                          2
                        </kbd>
                      </span>
                    </button>
                  </div>
                  
                  {/* Clear filter button */}
                  {activeFilter && (
                    <>
                      <div className="w-px h-4 bg-zinc-200" />
                      <button
                        onClick={() => setActiveFilter(null)}
                        className="h-7 px-3 text-[12px] font-semibold bg-red-50/80 text-red-600 rounded-full hover:bg-red-100/80 hover:scale-105 transition-all duration-200"
                      >
                        {t('topbar.clear')}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Student Results Dropdown - Apple Quality */}
          {showResults && filteredStudents.length > 0 && (
            <div className="absolute top-[calc(100%+52px)] left-0 right-0 z-40 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="bg-white/95 backdrop-blur-xl backdrop-saturate-150 border border-zinc-200/60 rounded-2xl shadow-[0_12px_48px_rgba(0,0,0,0.12),0_4px_16px_rgba(0,0,0,0.08)] overflow-hidden max-h-[400px]">
                {/* Header */}
                <div className="px-4 py-3 border-b border-zinc-200/60 bg-zinc-50/50">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-[0.08em]">
                      {filteredStudents.length} {t('topbar.studentsFound')}
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      {searchMode === 'exit' ? t('topbar.selectForExit') : t('topbar.selectForAttendance')}
                    </span>
                  </div>
                </div>
                
                {/* Student List */}
                <div className="overflow-y-auto max-h-[340px]">
                  {filteredStudents.map((student) => (
                    <button
                      key={student.id}
                      className="w-full px-4 py-3 flex items-center gap-3 hover:bg-purple-50/80 transition-colors duration-150 border-b border-zinc-100/60 last:border-0 group"
                      onClick={() => {
                        // Handle student selection
                      }}
                    >
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                        {student?.String(full_name_ar).split(' ')[0][0]}{student?.String(full_name_ar).split(' ')[1]?.[0] || ''}
                      </div>
                      
                      {/* Student Info */}
                      <div className="flex-1 text-left">
                        <p className="text-[13px] font-semibold text-zinc-900 group-hover:text-purple-700 transition-colors">
                          {student?.full_name_ar}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {student.full_name_en}
                        </p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          {t('student.grade')} {student.grade} • {t('topbar.class')} {student.grade}-{student.section}
                        </p>
                      </div>
                      
                      {/* Arrow */}
                      <div className="w-6 h-6 rounded-full bg-zinc-100 group-hover:bg-purple-100 flex items-center justify-center transition-colors duration-200">
                        <svg className="w-3 h-3 text-zinc-400 group-hover:text-purple-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Section - Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Language Chooser - Icon only on mobile, compact on desktop */}
          <div className="md:hidden">
            <LanguageChooser variant="icon-only" />
          </div>
          <div className="hidden md:block">
            <LanguageChooser variant="compact" showIcon={false} />
          </div>

          {/* Notifications Button - Circular, 40px */}
          <Button
            variant="ghost"
            size="icon"
            className="relative w-10 h-10 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 transition-all duration-200 rounded-full"
            aria-label={`${t('topbar.viewNotifications')}${notificationCount > 0 ? ` (${notificationCount} ${t('topbar.unreadNotifications')})` : ''}`}
          >
            <Bell className="w-5 h-5" strokeWidth={2} />
            {notificationCount > 0 && (
              <span 
                className="absolute top-0.5 end-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold bg-gradient-to-br from-red-500 to-red-600 text-white rounded-full ring-2 ring-white shadow-lg animate-pulse"
                aria-hidden="true"
              >
                {notificationCount > 9 ? '9+' : notificationCount}
              </span>
            )}
          </Button>

          {/* Settings Button - Circular, 40px, Hidden on mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="hidden md:flex w-10 h-10 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 transition-all duration-200 rounded-full"
            aria-label={t('topbar.openSettings')}
          >
            <Settings className="w-5 h-5" strokeWidth={2} />
          </Button>

          {/* User Profile / Sign Out Button - Shows user name and role */}
          <button
            onClick={handleUserAvatarClick}
            disabled={isSigningOut}
            className={`relative flex items-center gap-2 rounded-full transition-all duration-300 ${
              isSignOutMode 
                ? 'h-10 px-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg ring-2 ring-red-100/50' 
                : 'h-10 px-3 hover:bg-zinc-100/80'
            } ${isSigningOut ? 'opacity-50 cursor-not-allowed' : ''}`}
            aria-label={isSignOutMode ? t('topbar.signOut') : t('topbar.openUserMenu')}
          >
            {isSignOutMode ? (
              // Sign Out Mode
              <span className="text-sm font-semibold text-white whitespace-nowrap flex items-center gap-2">
                {isSigningOut ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t('topbar.signingOut')}
                  </>
                ) : (
                  t('topbar.signOut')
                )}
              </span>
            ) : (
              // Normal Avatar Mode with User Info
              <>
                <div className="relative w-8 h-8 flex-shrink-0">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-600 via-purple-500 to-purple-400 shadow-lg ring-2 ring-purple-100/50 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {user?.name ? user.String(name).split(' ')[0][0] + (user.String(name).split(' ')[1]?.[0] || '') : 'U'}
                    </span>
                  </div>
                  <div className="absolute bottom-0 end-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white shadow-md" />
                </div>
                <div className="hidden lg:flex flex-col items-start">
                  <span className="text-xs font-semibold text-zinc-900 leading-tight">
                    {user?.name || 'User'}
                  </span>
                  <span className="text-[10px] text-zinc-500 leading-tight">
                    {user?.role || 'Teacher'}
                  </span>
                </div>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
