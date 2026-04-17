'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Search, Sparkles } from 'lucide-react'
import { SearchInput } from './SearchInput'
import { StudentResultList } from './StudentResultList'
import { StudentResultCard } from './StudentResultCard'
import { EmptyState } from './EmptyState'
import { StudentPanel } from './panel/StudentPanel'
import { useStudentSearch } from '../_hooks/useStudentSearch'
import { useBreakpoint } from '../_hooks/useBreakpoint'
import type { StudentSearchResult } from '../_types'

export function FindStudentPage() {
  const prefersReduced = useReducedMotion()
  const [query, setQuery] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)

  const { data: students, isLoading } = useStudentSearch(query)
  const studentList: StudentSearchResult[] = students ?? []

  const breakpoint = useBreakpoint()
  const isMobile = breakpoint === 'mobile'
  const isTablet = breakpoint === 'tablet'
  const isDesktop = breakpoint === 'desktop'

  const selectedStudent = studentList.find((s) => s.id === selectedStudentId) ?? null

  // ─── Keyboard navigation (desktop) ───
  const [focusedIndex, setFocusedIndex] = useState(-1)

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!studentList.length) return

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setFocusedIndex((prev) =>
          prev < studentList.length - 1 ? prev + 1 : prev
        )
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setFocusedIndex((prev) => (prev > 0 ? prev - 1 : prev))
      } else if (e.key === 'Enter' && focusedIndex >= 0) {
        e.preventDefault()
        setSelectedStudentId(studentList[focusedIndex].id)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        if (selectedStudentId) {
          setSelectedStudentId(null)
        } else {
          setQuery('')
        }
      }
    },
    [studentList, focusedIndex, selectedStudentId]
  )

  // Reset focused index when results change
  useEffect(() => {
    setFocusedIndex(-1)
  }, [studentList])

  const handleSelectStudent = useCallback((id: string) => {
    setSelectedStudentId(id)
    // Haptic feedback on mobile
    if ('vibrate' in navigator) {
      navigator.vibrate(10)
    }
  }, [])

  const handleClosePanel = useCallback(() => {
    setSelectedStudentId(null)
  }, [])

  // ─── Search results content (shared between layouts) ───
  const resultsContent = (
    <>
      {!query.trim() && <EmptyState type="initial" />}

      {query.trim() && isLoading && (
        <div className="py-12 text-center">
          <div className="inline-block w-5 h-5 border-2 border-zinc-300 border-t-zinc-600 rounded-full animate-spin" />
          <p className="text-xs text-zinc-500 mt-3">جارٍ البحث...</p>
        </div>
      )}

      {query.trim() && !isLoading && studentList.length === 0 && (
        <EmptyState type="no-results" query={query} />
      )}
    </>
  )

  // ═══════════════════════════════════════
  // MOBILE — < 640px
  // ═══════════════════════════════════════
  if (isMobile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-50">
        {/* Premium Header with Gradient */}
        <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 px-4 pt-safe">
          <div className="py-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center">
                <Search className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-lg font-semibold text-white">
                البحث عن طالب
              </h1>
            </div>
            <p className="text-sm text-white/80">
              ابحث واطلب الطلاب في حصتك
            </p>
          </div>
          
          {/* Decorative gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/5 pointer-events-none" />
        </div>

        {/* Search with floating effect */}
        <div className="px-4 -mt-6 relative z-10">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="ابحث عن طالب بالاسم..."
            />
          </motion.div>
        </div>

        {/* Results with smooth animations */}
        <div className="px-4 pb-4 mt-4">
          {resultsContent}
          {studentList.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <StudentResultList
                students={studentList}
                selectedStudentId={selectedStudentId}
                onSelectStudent={handleSelectStudent}
              />
            </motion.div>
          )}
        </div>

        {/* Premium Bottom Sheet with Blur */}
        <AnimatePresence>
          {selectedStudent && (
            <>
              {/* Premium Backdrop with Blur */}
              <motion.div
                initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                animate={{ opacity: 1, backdropFilter: 'blur(8px)' }}
                exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                transition={{ duration: 0.2 }}
                onClick={handleClosePanel}
                className="fixed inset-0 z-40 bg-black/30"
                aria-hidden="true"
              />

              {/* Premium Sheet with Spring Animation */}
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { y: '100%' }}
                animate={prefersReduced ? { opacity: 1 } : { y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { y: '100%' }}
                transition={{ 
                  type: 'spring', 
                  stiffness: 400, 
                  damping: 35,
                  mass: 0.8
                }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.5 }}
                onDragEnd={(e, { offset, velocity }) => {
                  if (offset.y > 100 || velocity.y > 500) {
                    handleClosePanel()
                  }
                }}
                className="
                  fixed bottom-0 left-0 right-0 z-50
                  bg-white rounded-t-[28px]
                  max-h-[85vh] overflow-y-auto
                  overscroll-contain
                  shadow-2xl shadow-black/20
                "
                onClick={(e) => e.stopPropagation()}
              >
                {/* Premium Drag Handle */}
                <div className="flex justify-center pt-3 pb-2 sticky top-0 bg-white/95 backdrop-blur-xl rounded-t-[28px] z-10 border-b border-zinc-100/50">
                  <motion.div 
                    className="w-10 h-1 rounded-full bg-zinc-300"
                    whileTap={{ scale: 1.2 }}
                  />
                </div>

                <div className="px-1 pb-safe pb-6">
                  <StudentPanel
                    student={selectedStudent}
                    onClose={handleClosePanel}
                    isMobile
                  />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    )
  }

  // ═══════════════════════════════════════
  // TABLET — 640px – 1023px
  // ═══════════════════════════════════════
  if (isTablet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-blue-50/30 p-6">
        {/* Premium Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Search className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-zinc-900">
                البحث عن طالب
              </h1>
              <p className="text-sm text-zinc-500">
                ابحث واطلب الطلاب في حصتك
              </p>
            </div>
          </div>
        </motion.div>

        {/* Premium Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="ابحث عن طالب بالاسم..."
          />
        </motion.div>

        {/* Results — Premium 2-column grid */}
        <div className="mb-6">
          {resultsContent}
          {studentList.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {studentList.map((student, index) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, y: 12, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <StudentResultCard
                    student={student}
                    onClick={() => handleSelectStudent(student.id)}
                    isSelected={selectedStudentId === student.id}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Premium Detail Card */}
        <AnimatePresence mode="wait">
          {selectedStudent && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <StudentPanel
                student={selectedStudent}
                onClose={handleClosePanel}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  // ═══════════════════════════════════════
  // DESKTOP — ≥ 1024px
  // ═══════════════════════════════════════
  return (
    <div className="min-h-screen bg-zinc-50" onKeyDown={handleKeyDown}>
      <div className="flex h-screen">
        {/* Left panel — search */}
        <div className="w-[300px] bg-white border-e-[0.5px] border-zinc-200 flex flex-col">
          <div className="p-3 border-b-[0.5px] border-zinc-100">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="ابحث..."
            />
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {resultsContent}
            {studentList.length > 0 && (
              <div className="space-y-1.5" role="listbox" aria-label="نتائج البحث">
                {studentList.map((student, index) => (
                  <motion.div
                    key={student.id}
                    role="option"
                    aria-selected={selectedStudentId === student.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.15,
                      delay: index * 0.03,
                    }}
                    className={
                      focusedIndex === index
                        ? 'ring-2 ring-blue-400 rounded-xl'
                        : ''
                    }
                  >
                    <StudentResultCard
                      student={student}
                      onClick={() => handleSelectStudent(student.id)}
                      isSelected={selectedStudentId === student.id}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right panel — detail */}
        <div className="flex-1 overflow-y-auto p-6">
          {!selectedStudent && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-sm text-zinc-500 mb-1">
                  اختر طالبًا لعرض التفاصيل
                </p>
                <p className="text-xs text-zinc-400">
                  ابحث عن طالب واختره من القائمة
                </p>
              </div>
            </div>
          )}

          <AnimatePresence>
            {selectedStudent && (
              <div className="max-w-2xl">
                <StudentPanel
                  student={selectedStudent}
                  onClose={handleClosePanel}
                />
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
