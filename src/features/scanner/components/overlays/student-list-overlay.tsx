"use client";

import { AnimatePresence, motion, MotionConfig, PanInfo, useAnimation } from "framer-motion";
import { Search, X, Lightbulb, AlertTriangle } from "lucide-react";
import { useState, useMemo, useEffect, useRef, useCallback, memo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { QRCodeSVG } from "qrcode.react";
import type { Student as DbStudent } from "@/lib/services/api.service";
import { generateStudentQrData } from "@/lib/qr/student-qr";

interface StudentListOverlayProps {
  students: DbStudent[];
  onClose: () => void;
  onMarkPresent: (student: DbStudent) => void;
  onMarkAbsent: (student: DbStudent, verificationStudents: DbStudent[]) => void;
}

type AttendanceFilter = "all" | "present" | "absent";

type AttendanceAction = {
  type: "present" | "absent";
  student: DbStudent;
  verificationStudents?: DbStudent[];
  verificationMethod?: "student_card" | "peer_verification";
  hasPresentStudents?: boolean;
};

const smoothSpring = {
  type: "spring" as const,
  bounce: 0,
  duration: 0.35,
};

const sheetSpring = {
  type: "spring" as const,
  damping: 30,
  stiffness: 500,
  mass: 0.5,
};

// Performance optimization: Reduce motion for low-end devices
const _reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function StudentListOverlay({
  students,
  onClose,
  onMarkPresent,
  onMarkAbsent,
}: StudentListOverlayProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<AttendanceFilter>("present");
  const [pendingAction, setPendingAction] = useState<AttendanceAction | null>(null);
  
  const controls = useAnimation();
  const sheetRef = useRef<HTMLDivElement>(null);

  // Animate sheet in on mount
  useEffect(() => {
    controls.start({
      y: 0,
      opacity: 1,
      transition: sheetSpring,
    });
  }, [controls]);

  // Handle drag to dismiss with useCallback for performance
  const handleDragEnd = useCallback((_: any, info: PanInfo) => {
    const threshold = window.innerHeight * 0.25;
    
    if (info.offset.y > threshold) {
      // Close the sheet
      controls.start({
        y: '100%',
        opacity: 0,
        transition: sheetSpring,
      }).then(() => {
        onClose();
      });
    } else {
      // Snap back
      controls.start({
        y: 0,
        transition: sheetSpring,
      });
    }
  }, [controls, onClose]);

  // Filter students based on search and attendance filter
  const filteredStudents = useMemo(() => {
    let filtered = students;

    // Apply attendance filter
    if (activeFilter === "present") {
      filtered = filtered.filter((s) => s.attendance_status === "present");
    } else if (activeFilter === "absent") {
      filtered = filtered.filter((s) => s.attendance_status === "absent" || !s.attendance_status);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s?.full_name_ar.includes(searchQuery) ||
          (s.full_name_en ?? "").toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [students, searchQuery, activeFilter]);

  // Calculate stats
  const stats = useMemo(() => {
    const present = students.filter((s) => s.attendance_status === "present").length;
    const absent = students.filter((s) => s.attendance_status === "absent").length;
    return {
      total: students.length,
      present,
      absent,
    };
  }, [students]);

  // Smart verification logic: 1 verifier for low absence, 2 for high absence
  const selectVerificationStudents = useCallback((student: DbStudent): DbStudent[] => {
    // Only select from present students
    const candidates = students
      .filter((s) => s.id !== student.id && s.attendance_status === "present")
      .sort((a, b) => (Number(a.risk_score ?? 0) || 0) - (Number(b.risk_score ?? 0) || 0));

    // High absence (risk_score > 0.15) requires 2 verifiers
    // Low absence requires 1 verifier
    const requiresTwoVerifiers = (Number(student.risk_score ?? 0) || 0) > 0.15;
    const count = requiresTwoVerifiers ? 2 : 1;

    return candidates.slice(0, count);
  }, [students]);

  // Check if peer verification is available
  const hasPresentStudents = useCallback((student: DbStudent): boolean => {
    return students.some((s) => s.id !== student.id && s.attendance_status === "present");
  }, [students]);

  const handleMarkAbsent = useCallback((student: DbStudent) => {
    // Mark as absent - need verification scans
    const verificationStudents = selectVerificationStudents(student);
    setPendingAction({
      type: "absent",
      student,
      verificationStudents,
    });
  }, [selectVerificationStudents]);

  const handleMarkPresent = useCallback((student: DbStudent) => {
    // Mark as present - show choice: scan student card OR peer verification
    setPendingAction({
      type: "present",
      student,
      // Pass whether peer verification is available
      hasPresentStudents: hasPresentStudents(student),
    });
  }, [hasPresentStudents]);

  // If there's a pending action, show appropriate screen within the overlay
  if (pendingAction) {
    // For marking present, show choice screen first (unless method already selected)
    if (pendingAction.type === "present" && !pendingAction.verificationMethod) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={smoothSpring}
            className="absolute inset-4 md:inset-8 lg:inset-16 bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <VerificationChoice
              student={pendingAction.student}
              hasPresentStudents={pendingAction.hasPresentStudents || false}
              onSelectStudentCard={() => {
                setPendingAction({
                  ...pendingAction,
                  verificationMethod: "student_card",
                });
              }}
              onSelectPeerVerification={() => {
                const verificationStudents = selectVerificationStudents(pendingAction.student);
                setPendingAction({
                  ...pendingAction,
                  verificationMethod: "peer_verification",
                  verificationStudents,
                });
              }}
              onCancel={() => setPendingAction(null)}
            />
          </motion.div>
        </motion.div>
      );
    }

    // Show scanner for all other cases
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={smoothSpring}
          className="absolute inset-4 md:inset-8 lg:inset-16 bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <ScannerView
            action={pendingAction}
            onComplete={() => {
              if (pendingAction.type === "present") {
                onMarkPresent(pendingAction.student);
              } else if (pendingAction.verificationStudents) {
                onMarkAbsent(pendingAction.student, pendingAction.verificationStudents);
              }
              setPendingAction(null);
            }}
            onCancel={() => {
              setPendingAction(null);
            }}
          />
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        ref={sheetRef}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.15 }}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        animate={controls}
        initial={{ y: '100%', opacity: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl backdrop-saturate-150 rounded-t-[32px] shadow-[0_8px_48px_-8px_rgba(0,0,0,0.2),0_16px_96px_-16px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col border-t border-white/60 will-change-transform"
        style={{
          height: '90vh',
          maxHeight: '90vh',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-4 pb-2 cursor-grab active:cursor-grabbing">
          <div className="w-10 h-1 bg-zinc-300 rounded-full" />
        </div>
        
        {/* Noise texture overlay */}
        <div 
          className="absolute inset-0 rounded-t-[32px] opacity-[0.015] pointer-events-none mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          }}
        />
        
        {/* Top gradient accent */}
        <div className="absolute top-0 left-0 right-0 h-[4px] overflow-hidden rounded-t-[32px]" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 via-violet-500/20 to-transparent" 
            style={{ animation: 'gradient-shift 8s ease infinite', backgroundSize: '200% 100%' }}
          />
        </div>

        {/* Header - Premium iOS 17 Style */}
        <div className="relative flex items-center justify-between px-6 py-4 border-b border-zinc-200/60 z-10">
          <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Students</h2>
          <button
            onClick={onClose}
            className="group relative flex items-center justify-center w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 transition-all duration-300 hover:scale-110 active:scale-95"
          >
            {/* Glow on hover */}
            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-zinc-200 to-zinc-300 blur-lg" />
            <X className="relative h-5 w-5 text-zinc-600 transition-transform duration-300 group-hover:rotate-90" />
          </button>
        </div>

        {/* Search - Premium iOS 17 Style */}
        <div className="relative p-6 border-b border-zinc-200/60 z-10">
          <div className="group relative">
            <div className="absolute inset-0 rounded-[18px] bg-gradient-to-br from-zinc-100 to-zinc-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 transition-colors duration-300 group-focus-within:text-purple-500 z-10" />
            <input
              type="text"
              placeholder="Search Students...."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="relative w-full h-14 pl-12 pr-4 bg-zinc-100 rounded-[18px] text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:bg-white transition-all duration-300 shadow-sm"
            />
          </div>
        </div>

        {/* Stats - Premium iOS 17 Style */}
        <div className="relative flex gap-3 px-6 py-4 border-b border-zinc-200/60 z-10">
          <StatPill 
            label="All" 
            count={stats.total} 
            active={activeFilter === "all"}
            onClick={() => setActiveFilter("all")}
          />
          <StatPill 
            label="Present" 
            count={stats.present}
            active={activeFilter === "present"}
            onClick={() => setActiveFilter("present")}
          />
          <StatPill 
            label="Absent" 
            count={stats.absent}
            active={activeFilter === "absent"}
            onClick={() => setActiveFilter("absent")}
          />
        </div>

        {/* Student List - Optimized scrolling */}
        <div 
          className="relative flex-1 overflow-y-auto p-6 z-10 overscroll-contain scrollbar-hide"
          style={{
            WebkitOverflowScrolling: 'touch',
            scrollBehavior: 'smooth',
          }}
        >
          <MotionConfig transition={smoothSpring}>
            <div className="space-y-3">
              {filteredStudents.map((student) => (
                <StudentCard
                  key={student.id}
                  student={student}
                  activeFilter={activeFilter}
                  onMarkAbsent={handleMarkAbsent}
                  onMarkPresent={handleMarkPresent}
                />
              ))}
            </div>
          </MotionConfig>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatPill({
  label,
  count,
  active = false,
  onClick,
}: {
  label: string;
  count: number;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      aria-label={`${label} students: ${count}`}
      className={cn(
        "flex-1 relative px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200",
        active
          ? "bg-white text-zinc-900 shadow-lg shadow-zinc-900/5"
          : "bg-transparent text-zinc-600 hover:bg-white/50"
      )}
    >
      <span>{label}</span>
      <span className={cn("ml-1 sm:ml-1.5 text-xs", active ? "text-zinc-500" : "text-zinc-400")}>
        {count}
      </span>
    </button>
  );
}

interface StudentCardProps {
  student: DbStudent;
  activeFilter: AttendanceFilter;
  onMarkAbsent: (student: DbStudent) => void;
  onMarkPresent: (student: DbStudent) => void;
}

const StudentCard = memo(function StudentCard({
  student,
  activeFilter,
  onMarkAbsent,
  onMarkPresent,
}: StudentCardProps) {
  const isPresent = student.attendance_status === "present";
  const isAbsent = student.attendance_status === "absent" || !student.attendance_status;

  // Calculate attendance percentage (inverse of risk score)
  const attendanceRate = useMemo(() => Math.round((1 - (Number(student.risk_score ?? 0) || 0)) * 100), [Number(student.risk_score ?? 0)]);

  const [isExpanded, setIsExpanded] = useState(false);

  // Show expandable card in all cases:
  // - "All" filter: always expandable
  // - "Present" filter: only if student is present
  // - "Absent" filter: only if student is absent
  const showExpandableCard = 
    activeFilter === "all" ||
    (activeFilter === "present" && isPresent) || 
    (activeFilter === "absent" && isAbsent);

  const handleAction = useCallback(() => {
    if (isAbsent) {
      onMarkPresent(student);
    } else {
      onMarkAbsent(student);
    }
    setIsExpanded(false);
  }, [isAbsent, onMarkPresent, onMarkAbsent, student]);

  const handleExpand = useCallback(() => {
    if (!isExpanded) setIsExpanded(true);
  }, [isExpanded]);

  const handleCollapse = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(false);
  }, []);

  return (
    <motion.div layout className="relative">
      {showExpandableCard ? (
        <motion.div 
          layout
          className={cn(
            "bg-white/80 backdrop-blur-xl border rounded-2xl overflow-hidden shadow-sm transition-all duration-200",
            isExpanded 
              ? "border-purple-300/50 shadow-lg" 
              : "border-zinc-200/50 hover:shadow-lg hover:border-zinc-300/50"
          )}
        >
          <motion.div 
            layout
            className="p-3 sm:p-4 cursor-pointer"
            onClick={handleExpand}
          >
            <div className="flex items-start gap-2.5 sm:gap-3">
              {/* Status Indicator */}
              <motion.div layout className={cn(
                "w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full mt-1.5 flex-shrink-0 shadow-sm",
                isAbsent ? "bg-red-500" : "bg-green-500"
              )} />
              
              {/* Name */}
              <motion.div layout className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-semibold text-zinc-900 truncate">
                  {student.full_name_en ?? student?.full_name_ar}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5 font-medium">
                  Grade {student.grade} • Section {student.section}
                </p>
              </motion.div>

              {/* Attendance Rate */}
              <motion.div layout className="flex-shrink-0">
                <div className="px-2 sm:px-2.5 py-1 sm:py-1.5 bg-gradient-to-br from-zinc-100 to-zinc-50 rounded-xl shadow-sm border border-zinc-200/50">
                  <p className="text-xs font-bold text-zinc-700">{attendanceRate}%</p>
                </div>
              </motion.div>
            </div>

            {/* Action buttons (when expanded) */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="flex gap-2 mt-3 pt-3 border-t border-zinc-200/50">
                    <button
                      onClick={handleAction}
                      className={cn(
                        "flex-1 h-10 backdrop-blur-xl text-white text-sm font-semibold rounded-xl shadow-lg active:scale-95 transition-all duration-200",
                        isAbsent
                          ? "bg-gradient-to-br from-green-500/90 to-green-600/90 hover:from-green-600 hover:to-green-700"
                          : "bg-gradient-to-br from-red-500/90 to-red-600/90 hover:from-red-600 hover:to-red-700"
                      )}
                    >
                      {isAbsent ? "Present" : "Absent"}
                    </button>
                    <button
                      onClick={handleCollapse}
                      className="h-10 w-10 flex items-center justify-center rounded-xl border-2 border-zinc-300 hover:bg-zinc-100 active:scale-95 transition-all duration-200"
                    >
                      <X className="h-5 w-5 text-zinc-600" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      ) : (
        /* Regular card for All filter or non-matching status */
        <motion.div
          layout
          className="bg-white/80 backdrop-blur-xl border border-zinc-200/50 rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-lg hover:border-zinc-300/50 transition-all duration-200"
        >
          <div className="flex items-start gap-2.5 sm:gap-3">
            {/* Status Indicator */}
            <div className={cn(
              "w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full mt-1.5 flex-shrink-0 shadow-sm",
              isAbsent ? "bg-red-500" : "bg-green-500"
            )} />
            
            {/* Name */}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm sm:text-base font-semibold text-zinc-900 truncate">
                {student.full_name_en ?? student?.full_name_ar}
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5 font-medium">
                Grade {student.grade} • Section {student.section}
              </p>
            </div>

            {/* Attendance Rate */}
            <div className="flex-shrink-0">
              <div className="px-2 sm:px-2.5 py-1 sm:py-1.5 bg-gradient-to-br from-zinc-100 to-zinc-50 rounded-xl shadow-sm border border-zinc-200/50">
                <p className="text-xs font-bold text-zinc-700">{attendanceRate}%</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
});

interface VerificationChoiceProps {
  student: DbStudent;
  hasPresentStudents: boolean;
  onSelectStudentCard: () => void;
  onSelectPeerVerification: () => void;
  onCancel: () => void;
}

function VerificationChoice({
  student,
  hasPresentStudents,
  onSelectStudentCard,
  onSelectPeerVerification,
  onCancel,
}: VerificationChoiceProps) {
  const displayName = student.full_name_en || student?.full_name_ar;
  const firstInitial = (String(displayName).split(" ")[0] || "?").charAt(0);

  return (
    <div className="relative w-full h-full flex flex-col bg-gradient-to-br from-zinc-50 to-white">
      {/* Header */}
      <div className="relative p-6 border-b border-zinc-200">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-zinc-900 mb-1">
              Mark as Present
            </h3>
            <p className="text-sm text-zinc-600">
              Choose verification method for {displayName}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-900"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Student Info */}
      <div className="p-6 border-b border-zinc-200">
        <div className="flex items-center gap-4 bg-red-50 rounded-2xl p-4 border border-red-200">
          <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center flex-shrink-0">
            <span className="text-white text-2xl font-bold">
              {firstInitial}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-zinc-900 font-semibold text-lg truncate">
              {displayName}
            </p>
            <p className="text-zinc-600 text-sm">
              Grade {student.grade} • Section {student.section}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-red-600 text-xs font-medium">Currently Absent</span>
            </div>
          </div>
        </div>
      </div>

      {/* Choice Cards */}
      <div className="flex-1 p-6 overflow-y-auto scrollbar-hide">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Option 1: Student Card */}
          <motion.button
            onClick={onSelectStudentCard}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full text-left"
          >
            <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-3xl p-6 border border-purple-400/20 shadow-xl">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className="text-white text-lg font-bold mb-2">
                    Scan Student&apos;s Card
                  </h4>
                  <p className="text-white/90 text-sm leading-relaxed mb-3">
                    Scan {String(displayName).split(" ")[0] || displayName}&apos;s personal QR card to verify their presence directly.
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="px-3 py-1 bg-white/20 backdrop-blur-xl rounded-lg">
                      <span className="text-white text-xs font-semibold">1 Scan Required</span>
                    </div>
                    <div className="px-3 py-1 bg-green-500/30 backdrop-blur-xl rounded-lg border border-green-400/40">
                      <span className="text-green-100 text-xs font-semibold">Recommended</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.button>

          {/* Option 2: Peer Verification */}
          <motion.button
            onClick={hasPresentStudents ? onSelectPeerVerification : undefined}
            whileHover={hasPresentStudents ? { scale: 1.02 } : undefined}
            whileTap={hasPresentStudents ? { scale: 0.98 } : undefined}
            disabled={!hasPresentStudents}
            className="w-full text-left"
          >
            <div className={cn(
              "rounded-3xl p-6 border shadow-xl transition-all duration-200",
              hasPresentStudents
                ? "bg-gradient-to-br from-zinc-100 to-zinc-200 border-zinc-300 cursor-pointer"
                : "bg-gradient-to-br from-zinc-50 to-zinc-100 border-zinc-200 opacity-60 cursor-not-allowed"
            )}>
              <div className="flex items-start gap-4">
                <div className={cn(
                  "w-14 h-14 backdrop-blur-xl rounded-2xl flex items-center justify-center flex-shrink-0",
                  hasPresentStudents ? "bg-white/60" : "bg-white/40"
                )}>
                  <svg className={cn(
                    "w-8 h-8",
                    hasPresentStudents ? "text-zinc-700" : "text-zinc-400"
                  )} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className={cn(
                    "text-lg font-bold mb-2",
                    hasPresentStudents ? "text-zinc-900" : "text-zinc-500"
                  )}>
                    Use Peer Verification
                  </h4>
                  <p className={cn(
                    "text-sm leading-relaxed mb-3",
                    hasPresentStudents ? "text-zinc-700" : "text-zinc-500"
                  )}>
                    {hasPresentStudents
                      ? `Other students verify ${(String(displayName).split(" ")[0] || displayName)}'s presence. Useful when student forgot their card.`
                      : "No present students available. Mark some students as present first, or use the student card option above."
                    }
                  </p>
                  <div className="flex items-center gap-2">
                    {hasPresentStudents ? (
                      <>
                        <div className="px-3 py-1 bg-white/60 backdrop-blur-xl rounded-lg border border-zinc-300">
                          <span className="text-zinc-700 text-xs font-semibold">
                            {(Number(student.risk_score ?? 0) || 0) > 0.15 ? "2" : "1"} Verifiers Required
                          </span>
                        </div>
                        <div className="px-3 py-1 bg-orange-100 backdrop-blur-xl rounded-lg border border-orange-300">
                          <span className="text-orange-700 text-xs font-semibold">Temporary Card</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-red-100 backdrop-blur-xl rounded-lg border border-red-300">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-700" />
                        <span className="text-red-700 text-xs font-semibold">Unavailable</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.button>
        </div>

        {/* Helper Text */}
        <div className="max-w-2xl mx-auto mt-6">
          <div className="bg-blue-50 rounded-2xl p-4 border border-blue-200">
            <div className="flex items-start gap-2 text-blue-800 text-xs leading-relaxed">
              <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-500" />
              <p>If the student has their card, use option 1 for faster verification. 
              Use option 2 only when the student forgot their card or it&apos;s damaged.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ScannerViewProps {
  action: AttendanceAction;
  onComplete: () => void;
  onCancel: () => void;
}

function ScannerView({ action, onComplete, onCancel }: ScannerViewProps) {
  const [scannedCount, setScannedCount] = useState(0);
  
  // Determine total scans needed
  const totalScans = action.type === "absent" 
    ? (action.verificationStudents?.length || 0)
    : action.verificationMethod === "student_card"
    ? 1
    : (action.verificationStudents?.length || 0);

  const handleScan = () => {
    if (scannedCount + 1 >= totalScans) {
      // All scans complete
      onComplete();
    } else {
      // Move to next verification student
      setScannedCount(scannedCount + 1);
    }
  };

  // Get current student to scan
  const currentStudent = 
    action.type === "absent"
      ? action.verificationStudents?.[scannedCount]
      : action.verificationMethod === "student_card"
      ? action.student
      : action.verificationStudents?.[scannedCount];

  const currentDisplayName = currentStudent?.full_name_en || currentStudent?.full_name_ar || '';
  const currentInitial = (String(currentDisplayName).split(" ")[0] || "?").charAt(0);

  const qrData = currentStudent
    ? generateStudentQrData({
        person_id: currentStudent.person_id,
        id: currentStudent.id,
        school_id: currentStudent.school_id,
        card_type: currentStudent.card_type,
      })
    : "";

  // Message based on action type and method
  const getInstructionText = () => {
    if (action.type === "absent") {
      const verifiers = action.verificationStudents || [];
      if (verifiers.length === 2) {
        return `Scan ${verifiers[0].full_name_en ?? verifiers[0].full_name_ar} and ${verifiers[1].full_name_en ?? verifiers[1].full_name_ar} to verify ${action.student.full_name_en ?? action.student?.full_name_ar} is absent`;
      } else if (verifiers.length === 1) {
        return `Scan ${verifiers[0].full_name_en ?? verifiers[0].full_name_ar} to verify ${action.student.full_name_en ?? action.student?.full_name_ar} is absent`;
      }
      return `Verification required for ${action.student.full_name_en ?? action.student?.full_name_ar}`;
    } else {
      // Present
      if (action.verificationMethod === "student_card") {
        return `Scan ${(action.student.full_name_en ?? action.student?.full_name_ar)}'s QR card`;
      } else {
        const verifiers = action.verificationStudents || [];
        if (verifiers.length === 2) {
          return `Scan ${verifiers[0].full_name_en ?? verifiers[0].full_name_ar} and ${verifiers[1].full_name_en ?? verifiers[1].full_name_ar} to verify ${action.student.full_name_en ?? action.student?.full_name_ar} is present`;
        } else if (verifiers.length === 1) {
          return `Scan ${verifiers[0].full_name_en ?? verifiers[0].full_name_ar} to verify ${action.student.full_name_en ?? action.student?.full_name_ar} is present`;
        }
        return `Peer verification for ${action.student.full_name_en ?? action.student?.full_name_ar}`;
      }
    }
  };

  // Get title based on action
  const getTitle = () => {
    if (action.type === "absent") {
      return "Verification Required";
    } else {
      return action.verificationMethod === "student_card" 
        ? "Scan Student Card" 
        : "Peer Verification";
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-gradient-to-br from-zinc-50 to-white">
      {/* Header with instruction */}
      <div className="relative p-6 border-b border-zinc-200">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-zinc-900 mb-1">
              {getTitle()}
            </h3>
            <p className="text-sm text-zinc-600">
              {getInstructionText()}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-900"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main viewport with QR code */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          key={`qr-${scannedCount}`}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.1, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative w-full max-w-sm"
        >
          {/* Camera viewport frame */}
          <div className="relative aspect-square bg-zinc-100 rounded-3xl overflow-hidden border-4 border-zinc-300">
            {/* Corner brackets */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-4 left-4 w-12 h-12 border-t-4 border-l-4 border-purple-500 rounded-tl-2xl" />
              <div className="absolute top-4 right-4 w-12 h-12 border-t-4 border-r-4 border-purple-500 rounded-tr-2xl" />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-b-4 border-l-4 border-purple-500 rounded-bl-2xl" />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-b-4 border-r-4 border-purple-500 rounded-br-2xl" />
            </div>

            {/* Scanning line animation */}
            <motion.div
              className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-purple-500 to-transparent shadow-[0_0_20px_rgba(168,85,247,0.5)]"
              animate={{
                top: ["10%", "90%"],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            {/* QR Code in viewport */}
            {currentStudent && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="absolute inset-0 flex items-center justify-center p-12"
              >
                <div className="bg-white rounded-2xl p-4 shadow-2xl">
                  <QRCodeSVG
                    value={qrData}
                    size={200}
                    level="H"
                  />
                </div>
              </motion.div>
            )}
          </div>

          {/* Student info below viewport */}
          {currentStudent && (
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-6 text-center"
            >
              <div className="inline-flex items-center gap-3 px-6 py-3 bg-white rounded-2xl border border-zinc-200 shadow-lg">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white text-sm font-bold">
                    {currentInitial}
                  </span>
                </div>
                <div className="text-left">
                  <p className="text-zinc-900 font-semibold text-sm">
                    {action.type === "absent" 
                      ? `Verifier ${scannedCount + 1}`
                      : action.verificationMethod === "student_card"
                      ? "Student Card"
                      : `Verifier ${scannedCount + 1}`
                    }
                  </p>
                  <p className="text-zinc-600 text-xs">
                    {currentDisplayName}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Bottom section with progress and action */}
      <div className="relative p-6 border-t border-zinc-200">
        {/* Progress indicators */}
        {totalScans > 1 && (
          <div className="flex gap-2 justify-center mb-6">
            {Array.from({ length: totalScans }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  i < scannedCount 
                    ? "w-8 bg-green-500" 
                    : i === scannedCount
                    ? "w-12 bg-purple-500"
                    : "w-8 bg-zinc-300"
                )}
              />
            ))}
          </div>
        )}

        {/* Scan button */}
        <Button
          onClick={handleScan}
          className="w-full h-14 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-2xl shadow-lg text-base"
        >
          {scannedCount + 1 >= totalScans ? "Complete" : "Scan"}
        </Button>

        {/* Helper text */}
        <p className="text-center text-zinc-500 text-xs mt-3">
          {totalScans > 1 
            ? `${scannedCount + 1} of ${totalScans} verifications`
            : action.verificationMethod === "student_card"
            ? "Scan the student's personal QR card"
            : "Tap scan when ready"}
        </p>
      </div>
    </div>
  );
}
