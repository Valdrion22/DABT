'use client';

import { motion } from 'framer-motion';

// ============================================================================
// Attendance Empty State
// ============================================================================
export function AttendanceEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background Circle */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#F1F5F9"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      />

      {/* Clock Face */}
      <motion.circle
        cx="100"
        cy="100"
        r="60"
        stroke="#CBD5E1"
        strokeWidth="4"
        fill="white"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
      />

      {/* Clock Marks */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, i) => (
        <motion.line
          key={angle}
          x1={100 + 50 * Math.cos((angle * Math.PI) / 180)}
          y1={100 + 50 * Math.sin((angle * Math.PI) / 180)}
          x2={100 + 55 * Math.cos((angle * Math.PI) / 180)}
          y2={100 + 55 * Math.sin((angle * Math.PI) / 180)}
          stroke="#94A3B8"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 + i * 0.03, duration: 0.3 }}
        />
      ))}

      {/* Hour Hand */}
      <motion.line
        x1="100"
        y1="100"
        x2="100"
        y2="70"
        stroke="#64748B"
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ rotate: 0, originX: '100px', originY: '100px' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      />

      {/* Minute Hand */}
      <motion.line
        x1="100"
        y1="100"
        x2="100"
        y2="55"
        stroke="#3B82F6"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ rotate: 0, originX: '100px', originY: '100px' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      />

      {/* Center Dot */}
      <motion.circle
        cx="100"
        cy="100"
        r="5"
        fill="#3B82F6"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.8, duration: 0.3 }}
      />
    </svg>
  );
}

// ============================================================================
// Behavior Empty State
// ============================================================================
export function BehaviorEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#FEF3C7"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Star */}
      <motion.path
        d="M100 40 L110 70 L142 75 L121 96 L126 128 L100 113 L74 128 L79 96 L58 75 L90 70 Z"
        fill="#FCD34D"
        stroke="#F59E0B"
        strokeWidth="3"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
      />

      {/* Sparkles */}
      {[
        { x: 50, y: 50, delay: 0.5 },
        { x: 150, y: 50, delay: 0.7 },
        { x: 50, y: 150, delay: 0.9 },
        { x: 150, y: 150, delay: 1.1 },
      ].map((sparkle, i) => (
        <motion.g key={i}>
          <motion.line
            x1={sparkle.x}
            y1={sparkle.y - 8}
            x2={sparkle.x}
            y2={sparkle.y + 8}
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1, 0] }}
            transition={{
              delay: sparkle.delay,
              duration: 1.5,
              repeat: Infinity,
              repeatDelay: 1,
            }}
          />
          <motion.line
            x1={sparkle.x - 8}
            y1={sparkle.y}
            x2={sparkle.x + 8}
            y2={sparkle.y}
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1, 0] }}
            transition={{
              delay: sparkle.delay,
              duration: 1.5,
              repeat: Infinity,
              repeatDelay: 1,
            }}
          />
        </motion.g>
      ))}
    </svg>
  );
}

// ============================================================================
// Exit Requests Empty State
// ============================================================================
export function ExitEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#DBEAFE"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Door Frame */}
      <motion.rect
        x="60"
        y="40"
        width="80"
        height="120"
        rx="8"
        fill="white"
        stroke="#3B82F6"
        strokeWidth="4"
        initial={{ scaleY: 0, originY: '160px' }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      />

      {/* Door Handle */}
      <motion.circle
        cx="120"
        cy="100"
        r="5"
        fill="#3B82F6"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.8, duration: 0.3 }}
      />

      {/* Arrow */}
      <motion.g
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{
          delay: 1,
          duration: 0.8,
          repeat: Infinity,
          repeatDelay: 0.5,
        }}
      >
        <motion.path
          d="M 150 100 L 170 100"
          stroke="#3B82F6"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <motion.path
          d="M 165 95 L 170 100 L 165 105"
          stroke="#3B82F6"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </motion.g>
    </svg>
  );
}

// ============================================================================
// Notifications Empty State
// ============================================================================
export function NotificationsEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#F3F4F6"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Bell Body */}
      <motion.path
        d="M 100 50 Q 80 50 70 70 L 70 100 Q 65 110 60 115 L 140 115 Q 135 110 130 100 L 130 70 Q 120 50 100 50 Z"
        fill="white"
        stroke="#9CA3AF"
        strokeWidth="4"
        initial={{ scale: 0, originY: '115px' }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      />

      {/* Bell Clapper */}
      <motion.circle
        cx="100"
        cy="120"
        r="6"
        fill="#9CA3AF"
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          delay: 0.8,
          duration: 0.4,
          repeat: Infinity,
          repeatType: 'reverse',
          repeatDelay: 1,
        }}
      />

      {/* Bell Top */}
      <motion.rect
        x="95"
        y="40"
        width="10"
        height="10"
        rx="5"
        fill="#9CA3AF"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, duration: 0.3 }}
      />

      {/* Bell Bottom */}
      <motion.path
        d="M 85 115 Q 85 125 100 125 Q 115 125 115 115"
        stroke="#9CA3AF"
        strokeWidth="4"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.9, duration: 0.5 }}
      />

      {/* Zzz */}
      {[
        { x: 130, y: 60, delay: 1.2, size: 1 },
        { x: 145, y: 50, delay: 1.4, size: 1.2 },
        { x: 160, y: 40, delay: 1.6, size: 1.4 },
      ].map((z, i) => (
        <motion.text
          key={i}
          x={z.x}
          y={z.y}
          fill="#9CA3AF"
          fontSize={12 * z.size}
          fontWeight="bold"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: [0, 1, 0], y: [10, 0, -10] }}
          transition={{
            delay: z.delay,
            duration: 2,
            repeat: Infinity,
            repeatDelay: 1,
          }}
        >
          Z
        </motion.text>
      ))}
    </svg>
  );
}

// ============================================================================
// Students Empty State
// ============================================================================
export function StudentsEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#EDE9FE"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Three Students */}
      {[
        { x: 70, y: 90, delay: 0.2, color: '#A78BFA' },
        { x: 100, y: 80, delay: 0.4, color: '#8B5CF6' },
        { x: 130, y: 90, delay: 0.6, color: '#A78BFA' },
      ].map((student, i) => (
        <motion.g
          key={i}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: student.delay, duration: 0.5 }}
        >
          {/* Head */}
          <circle cx={student.x} cy={student.y} r="15" fill={student.color} />
          {/* Body */}
          <path
            d={`M ${student.x} ${student.y + 15} Q ${student.x - 20} ${student.y + 30} ${student.x - 15} ${student.y + 50} L ${student.x + 15} ${student.y + 50} Q ${student.x + 20} ${student.y + 30} ${student.x} ${student.y + 15}`}
            fill={student.color}
          />
        </motion.g>
      ))}

      {/* Search Icon */}
      <motion.g
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
      >
        <circle
          cx="145"
          cy="125"
          r="18"
          stroke="#8B5CF6"
          strokeWidth="4"
          fill="white"
        />
        <line
          x1="158"
          y1="138"
          x2="170"
          y2="150"
          stroke="#8B5CF6"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </motion.g>
    </svg>
  );
}

// ============================================================================
// Consent Forms Empty State
// ============================================================================
export function ConsentFormsEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#FEE2E2"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Document */}
      <motion.rect
        x="60"
        y="40"
        width="80"
        height="110"
        rx="8"
        fill="white"
        stroke="#EF4444"
        strokeWidth="3"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6, type: 'spring' }}
      />

      {/* Document Lines */}
      {[65, 80, 95, 110].map((y, i) => (
        <motion.line
          key={i}
          x1="75"
          y1={y}
          x2="125"
          y2={y}
          stroke="#FCA5A5"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.5 + i * 0.1, duration: 0.4 }}
        />
      ))}

      {/* Signature Line */}
      <motion.line
        x1="75"
        y1="130"
        x2="125"
        y2="130"
        stroke="#EF4444"
        strokeWidth="2"
        strokeDasharray="4 4"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
      />

      {/* Pen */}
      <motion.g
        initial={{ x: -30, y: 30, rotate: -45 }}
        animate={{ x: 0, y: 0, rotate: 0 }}
        transition={{ delay: 1.2, duration: 0.6, type: 'spring' }}
      >
        <rect
          x="115"
          y="120"
          width="25"
          height="6"
          rx="3"
          fill="#EF4444"
          transform="rotate(-45 127.5 123)"
        />
        <path
          d="M 115 123 L 110 128 L 115 126 Z"
          fill="#991B1B"
        />
      </motion.g>
    </svg>
  );
}

// ============================================================================
// Timeline/Events Empty State
// ============================================================================
export function TimelineEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#F0FDFA"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Timeline Line */}
      <motion.line
        x1="100"
        y1="40"
        x2="100"
        y2="160"
        stroke="#5EEAD4"
        strokeWidth="4"
        strokeDasharray="8 8"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.2, duration: 1 }}
      />

      {/* Timeline Dots */}
      {[50, 85, 120, 155].map((y, i) => (
        <motion.circle
          key={i}
          cx="100"
          cy={y}
          r="8"
          fill="white"
          stroke="#14B8A6"
          strokeWidth="3"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4 + i * 0.15, duration: 0.3 }}
        />
      ))}

      {/* Floating Calendar Icon */}
      <motion.g
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect
          x="130"
          y="80"
          width="40"
          height="40"
          rx="6"
          fill="white"
          stroke="#14B8A6"
          strokeWidth="3"
        />
        <rect x="130" y="80" width="40" height="12" rx="6" fill="#14B8A6" />
        <line
          x1="140"
          y1="100"
          x2="160"
          y2="100"
          stroke="#5EEAD4"
          strokeWidth="2"
        />
        <line
          x1="140"
          y1="108"
          x2="155"
          y2="108"
          stroke="#5EEAD4"
          strokeWidth="2"
        />
      </motion.g>
    </svg>
  );
}

// ============================================================================
// Incidents Empty State
// ============================================================================
export function IncidentsEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#FEF3C7"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Shield */}
      <motion.path
        d="M 100 40 L 140 60 L 140 100 Q 140 130 100 150 Q 60 130 60 100 L 60 60 Z"
        fill="white"
        stroke="#F59E0B"
        strokeWidth="4"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6, type: 'spring' }}
      />

      {/* Checkmark */}
      <motion.path
        d="M 80 100 L 95 115 L 120 85"
        stroke="#10B981"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      />

      {/* Particles */}
      {[
        { x: 70, y: 70, delay: 1.2 },
        { x: 130, y: 70, delay: 1.3 },
        { x: 70, y: 130, delay: 1.4 },
        { x: 130, y: 130, delay: 1.5 },
      ].map((particle, i) => (
        <motion.circle
          key={i}
          cx={particle.x}
          cy={particle.y}
          r="4"
          fill="#10B981"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
          transition={{
            delay: particle.delay,
            duration: 1.5,
            repeat: Infinity,
            repeatDelay: 2,
          }}
        />
      ))}
    </svg>
  );
}

// ============================================================================
// Health Cards Empty State
// ============================================================================
export function HealthCardsEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#FFEDD5"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Card */}
      <motion.rect
        x="50"
        y="70"
        width="100"
        height="60"
        rx="8"
        fill="white"
        stroke="#F97316"
        strokeWidth="3"
        initial={{ rotateY: 90, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />

      {/* Heart */}
      <motion.path
        d="M 100 95 L 105 90 Q 110 85 115 90 Q 120 95 115 100 L 100 115 L 85 100 Q 80 95 85 90 Q 90 85 95 90 Z"
        fill="#F97316"
        initial={{ scale: 0 }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{
          delay: 0.6,
          duration: 0.8,
          repeat: Infinity,
          repeatDelay: 1,
        }}
      />

      {/* Plus Sign */}
      <motion.g
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.9, duration: 0.5 }}
      >
        <line
          x1="140"
          y1="50"
          x2="140"
          y2="70"
          stroke="#F97316"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="130"
          y1="60"
          x2="150"
          y2="60"
          stroke="#F97316"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </motion.g>
    </svg>
  );
}

// ============================================================================
// Sponsors Empty State
// ============================================================================
export function SponsorsEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#FCE7F3"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Trophy */}
      <motion.g
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        {/* Cup */}
        <path
          d="M 70 70 L 75 110 Q 75 120 100 120 Q 125 120 125 110 L 130 70 Z"
          fill="#FDE047"
          stroke="#EAB308"
          strokeWidth="3"
        />
        {/* Handles */}
        <path
          d="M 70 75 Q 55 75 55 90 Q 55 100 65 100"
          stroke="#EAB308"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M 130 75 Q 145 75 145 90 Q 145 100 135 100"
          stroke="#EAB308"
          strokeWidth="3"
          fill="none"
        />
        {/* Base */}
        <rect x="85" y="120" width="30" height="8" rx="2" fill="#EAB308" />
        <rect x="75" y="128" width="50" height="6" rx="3" fill="#EAB308" />
      </motion.g>

      {/* Stars */}
      {[
        { x: 50, y: 50, delay: 0.8 },
        { x: 150, y: 50, delay: 1 },
        { x: 100, y: 35, delay: 1.2 },
      ].map((star, i) => (
        <motion.path
          key={i}
          d={`M ${star.x} ${star.y} L ${star.x + 3} ${star.y + 8} L ${star.x + 10} ${star.y + 10} L ${star.x + 4} ${star.y + 13} L ${star.x + 5} ${star.y + 20} L ${star.x} ${star.y + 15} L ${star.x - 5} ${star.y + 20} L ${star.x - 4} ${star.y + 13} L ${star.x - 10} ${star.y + 10} L ${star.x - 3} ${star.y + 8} Z`}
          fill="#FDE047"
          stroke="#EAB308"
          strokeWidth="1"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: star.delay, duration: 0.5 }}
        />
      ))}
    </svg>
  );
}

// ============================================================================
// Generic Empty State (Fallback)
// ============================================================================
export function GenericEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#F3F4F6"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Folder */}
      <motion.path
        d="M 50 80 L 50 140 Q 50 150 60 150 L 140 150 Q 150 150 150 140 L 150 90 Q 150 80 140 80 L 95 80 L 85 70 L 60 70 Q 50 70 50 80 Z"
        fill="white"
        stroke="#9CA3AF"
        strokeWidth="4"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />

      {/* Magnifying Glass */}
      <motion.g
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
      >
        <circle
          cx="120"
          cy="110"
          r="15"
          stroke="#9CA3AF"
          strokeWidth="4"
          fill="none"
        />
        <line
          x1="130"
          y1="120"
          x2="145"
          y2="135"
          stroke="#9CA3AF"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </motion.g>
    </svg>
  );
}

// ============================================================================
// Classes/Sections Empty State
// ============================================================================
export function ClassesEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#E0E7FF"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Blackboard */}
      <motion.rect
        x="40"
        y="50"
        width="120"
        height="90"
        rx="8"
        fill="#1E293B"
        stroke="#4F46E5"
        strokeWidth="4"
        initial={{ scaleY: 0, originY: '95px' }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      />

      {/* ABC Text */}
      <motion.text
        x="100"
        y="100"
        textAnchor="middle"
        fill="#A5B4FC"
        fontSize="32"
        fontWeight="bold"
        fontFamily="Arial"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.5 }}
      >
        ABC
      </motion.text>

      {/* Chalk */}
      <motion.g
        initial={{ x: -30, rotate: -45 }}
        animate={{ x: 0, rotate: 0 }}
        transition={{ delay: 1.2, duration: 0.6, type: 'spring' }}
      >
        <rect
          x="145"
          y="120"
          width="20"
          height="6"
          rx="3"
          fill="#FDE047"
          transform="rotate(30 155 123)"
        />
      </motion.g>

      {/* Desk */}
      <motion.rect
        x="60"
        y="150"
        width="80"
        height="8"
        rx="2"
        fill="#64748B"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      />
    </svg>
  );
}

// ============================================================================
// Reports/Analytics Empty State
// ============================================================================
export function ReportsEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#F0FDF4"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Chart Bars */}
      {[
        { x: 50, height: 40, delay: 0.3 },
        { x: 80, height: 70, delay: 0.4 },
        { x: 110, height: 50, delay: 0.5 },
        { x: 140, height: 85, delay: 0.6 },
      ].map((bar, i) => (
        <motion.rect
          key={i}
          x={bar.x}
          y={140 - bar.height}
          width="20"
          height={bar.height}
          rx="4"
          fill="#10B981"
          initial={{ scaleY: 0, originY: '140px' }}
          animate={{ scaleY: 1 }}
          transition={{ delay: bar.delay, duration: 0.5, type: 'spring' }}
        />
      ))}

      {/* Base Line */}
      <motion.line
        x1="40"
        y1="145"
        x2="170"
        y2="145"
        stroke="#6EE7B7"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />

      {/* Trend Arrow */}
      <motion.g
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
      >
        <path
          d="M 50 60 L 100 40 L 150 50"
          stroke="#059669"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M 145 45 L 150 50 L 145 55"
          stroke="#059669"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </motion.g>
    </svg>
  );
}

// ============================================================================
// Messages/Communication Empty State
// ============================================================================
export function MessagesEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#EFF6FF"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Message Bubble 1 */}
      <motion.path
        d="M 50 70 L 120 70 Q 130 70 130 80 L 130 100 Q 130 110 120 110 L 70 110 L 60 120 L 60 110 L 50 110 Q 40 110 40 100 L 40 80 Q 40 70 50 70 Z"
        fill="white"
        stroke="#3B82F6"
        strokeWidth="3"
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />

      {/* Dots in Bubble 1 */}
      {[60, 75, 90].map((x, i) => (
        <motion.circle
          key={i}
          cx={x}
          cy="90"
          r="4"
          fill="#93C5FD"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.6 + i * 0.1, duration: 0.3 }}
        />
      ))}

      {/* Message Bubble 2 */}
      <motion.path
        d="M 150 120 L 80 120 Q 70 120 70 130 L 70 150 Q 70 160 80 160 L 130 160 L 140 170 L 140 160 L 150 160 Q 160 160 160 150 L 160 130 Q 160 120 150 120 Z"
        fill="#3B82F6"
        stroke="#2563EB"
        strokeWidth="3"
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      />

      {/* Dots in Bubble 2 */}
      {[90, 105, 120].map((x, i) => (
        <motion.circle
          key={i}
          cx={x}
          cy="140"
          r="4"
          fill="white"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.2 + i * 0.1, duration: 0.3 }}
        />
      ))}
    </svg>
  );
}

// ============================================================================
// Assignments/Tasks Empty State
// ============================================================================
export function AssignmentsEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#FEF3C7"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Clipboard */}
      <motion.rect
        x="60"
        y="50"
        width="80"
        height="110"
        rx="8"
        fill="white"
        stroke="#F59E0B"
        strokeWidth="3"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6, type: 'spring' }}
      />

      {/* Clip */}
      <motion.rect
        x="85"
        y="40"
        width="30"
        height="20"
        rx="4"
        fill="#F59E0B"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, duration: 0.3 }}
      />

      {/* Checkboxes */}
      {[75, 95, 115, 135].map((y, i) => (
        <motion.g
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 + i * 0.1, duration: 0.4 }}
        >
          <rect
            x="75"
            y={y}
            width="12"
            height="12"
            rx="2"
            stroke="#FCD34D"
            strokeWidth="2"
            fill="none"
          />
          {i < 2 && (
            <path
              d={`M 77 ${y + 6} L 80 ${y + 9} L 85 ${y + 4}`}
              stroke="#10B981"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}
          <line
            x1="95"
            y1={y + 6}
            x2="120"
            y2={y + 6}
            stroke="#FCD34D"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </motion.g>
      ))}
    </svg>
  );
}

// ============================================================================
// Grades/Scores Empty State
// ============================================================================
export function GradesEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#DBEAFE"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Certificate/Paper */}
      <motion.rect
        x="50"
        y="40"
        width="100"
        height="120"
        rx="8"
        fill="white"
        stroke="#3B82F6"
        strokeWidth="3"
        initial={{ rotateY: 90, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />

      {/* A+ Grade */}
      <motion.text
        x="100"
        y="100"
        textAnchor="middle"
        fill="#3B82F6"
        fontSize="48"
        fontWeight="bold"
        fontFamily="Arial"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.6, duration: 0.5, type: 'spring' }}
      >
        A+
      </motion.text>

      {/* Stars */}
      {[
        { x: 65, y: 60, delay: 0.9 },
        { x: 135, y: 60, delay: 1 },
        { x: 65, y: 140, delay: 1.1 },
        { x: 135, y: 140, delay: 1.2 },
      ].map((star, i) => (
        <motion.path
          key={i}
          d={`M ${star.x} ${star.y - 6} L ${star.x + 2} ${star.y} L ${star.x + 6} ${star.y} L ${star.x + 3} ${star.y + 3} L ${star.x + 4} ${star.y + 7} L ${star.x} ${star.y + 4} L ${star.x - 4} ${star.y + 7} L ${star.x - 3} ${star.y + 3} L ${star.x - 6} ${star.y} L ${star.x - 2} ${star.y} Z`}
          fill="#FCD34D"
          stroke="#F59E0B"
          strokeWidth="1"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: star.delay, duration: 0.4 }}
        />
      ))}
    </svg>
  );
}

// ============================================================================
// Search Results Empty State
// ============================================================================
export function SearchEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#F5F3FF"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Large Magnifying Glass */}
      <motion.circle
        cx="90"
        cy="90"
        r="40"
        stroke="#8B5CF6"
        strokeWidth="6"
        fill="none"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6, type: 'spring' }}
      />

      {/* Handle */}
      <motion.line
        x1="120"
        y1="120"
        x2="150"
        y2="150"
        stroke="#8B5CF6"
        strokeWidth="6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.6, duration: 0.4 }}
      />

      {/* Question Mark inside */}
      <motion.text
        x="90"
        y="105"
        textAnchor="middle"
        fill="#C4B5FD"
        fontSize="40"
        fontWeight="bold"
        fontFamily="Arial"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.5 }}
      >
        ?
      </motion.text>
    </svg>
  );
}

// ============================================================================
// Payments/Finance Empty State
// ============================================================================
export function PaymentsEmptyIcon() {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Background */}
      <motion.circle
        cx="100"
        cy="100"
        r="90"
        fill="#ECFDF5"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Wallet */}
      <motion.path
        d="M 50 80 L 50 140 Q 50 150 60 150 L 140 150 Q 150 150 150 140 L 150 90 L 140 90 Q 130 90 130 100 L 130 110 Q 130 120 140 120 L 150 120 L 150 90 Q 150 80 140 80 Z"
        fill="white"
        stroke="#10B981"
        strokeWidth="4"
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />

      {/* Card Slot */}
      <motion.rect
        x="65"
        y="95"
        width="50"
        height="8"
        rx="2"
        fill="#6EE7B7"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.6, duration: 0.4 }}
      />

      {/* Coins */}
      {[
        { x: 130, y: 60, delay: 0.8 },
        { x: 145, y: 55, delay: 0.9 },
        { x: 160, y: 65, delay: 1 },
      ].map((coin, i) => (
        <motion.g
          key={i}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: coin.delay, duration: 0.5, type: 'spring' }}
        >
          <circle cx={coin.x} cy={coin.y} r="12" fill="#FCD34D" stroke="#F59E0B" strokeWidth="2" />
          <text
            x={coin.x}
            y={coin.y + 5}
            textAnchor="middle"
            fill="#F59E0B"
            fontSize="14"
            fontWeight="bold"
          >
            $
          </text>
        </motion.g>
      ))}
    </svg>
  );
}
