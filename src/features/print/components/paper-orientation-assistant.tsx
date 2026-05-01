'use client';

import { motion } from 'framer-motion';
import type { FeedDirection, FaceOrientation, RotationDegrees, CardsPerPage } from '@/lib/print/types';

interface PaperOrientationAssistantProps {
  feedDirection: FeedDirection;
  faceOrientation: FaceOrientation;
  rotationDegrees: RotationDegrees;
  selectedSlots: number[];
  cardsPerPage: CardsPerPage;
  language: 'ar' | 'en';
}

export function PaperOrientationAssistant({
  feedDirection,
  faceOrientation,
  rotationDegrees,
  selectedSlots,
  cardsPerPage,
  language,
}: PaperOrientationAssistantProps) {
  const isRTL = language === 'ar';
  const isRotated = rotationDegrees === 180;
  const isBottomToTop = feedDirection === 'bottom_to_top';
  const isFaceDown = faceOrientation === 'face_down';

  const cols = 2;
  const rows = cardsPerPage === 8 ? 4 : 3;

  // Calculate paper rotation
  const paperRotation = isRotated ? 180 : 0;

  // Calculate arrow direction
  const arrowDirection = isBottomToTop ? 'up' : 'down';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-slate-900 mb-2">
          {isRTL ? 'كيفية إدخال الورقة' : 'How to Insert Paper'}
        </h3>
        <p className="text-slate-600">
          {isRTL
            ? 'اتبع التعليمات لإدخال الورقة بشكل صحيح'
            : 'Follow instructions to insert paper correctly'}
        </p>
      </div>

      {/* Animated Illustration */}
      <div className="relative max-w-2xl mx-auto">
        <svg
          viewBox="0 0 600 400"
          className="w-full h-auto"
          style={{ filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))' }}
        >
          {/* Printer Tray */}
          <g>
            {/* Printer Body */}
            <rect
              x="50"
              y="150"
              width="500"
              height="200"
              rx="10"
              fill="#334155"
              stroke="#1e293b"
              strokeWidth="3"
            />
            
            {/* Printer Top */}
            <rect
              x="50"
              y="130"
              width="500"
              height="20"
              rx="5"
              fill="#475569"
            />
            
            {/* Printer Display */}
            <rect
              x="400"
              y="140"
              width="120"
              height="40"
              rx="5"
              fill="#0ea5e9"
              opacity="0.8"
            />
            
            {/* Paper Tray Opening */}
            <rect
              x="150"
              y={isBottomToTop ? "320" : "150"}
              width="300"
              height="30"
              rx="5"
              fill="#1e293b"
            />
          </g>

          {/* A4 Paper */}
          <motion.g
            initial={{ y: isBottomToTop ? 100 : -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
          >
            <g transform={`rotate(${paperRotation} 300 ${isBottomToTop ? 350 : 100})`}>
              {/* Paper Sheet */}
              <rect
                x="200"
                y={isBottomToTop ? "280" : "30"}
                width="200"
                height="280"
                rx="5"
                fill="white"
                stroke="#cbd5e1"
                strokeWidth="3"
              />
              
              {/* Paper Corner Marks */}
              <line x1="205" y1={isBottomToTop ? "285" : "35"} x2="215" y2={isBottomToTop ? "285" : "35"} stroke="#94a3b8" strokeWidth="2" />
              <line x1="205" y1={isBottomToTop ? "285" : "35"} x2="205" y2={isBottomToTop ? "295" : "45"} stroke="#94a3b8" strokeWidth="2" />
              
              <line x1="395" y1={isBottomToTop ? "285" : "35"} x2="385" y2={isBottomToTop ? "285" : "35"} stroke="#94a3b8" strokeWidth="2" />
              <line x1="395" y1={isBottomToTop ? "285" : "35"} x2="395" y2={isBottomToTop ? "295" : "45"} stroke="#94a3b8" strokeWidth="2" />
              
              {/* Slot Grid on Paper */}
              <g>
                {Array.from({ length: cardsPerPage }, (_, i) => {
                  const slotNumber = i + 1;
                  const row = Math.floor(i / cols);
                  const col = i % cols;
                  
                  const slotWidth = 80;
                  const slotHeight = 50;
                  const gapX = 20;
                  const gapY = 15;
                  
                  const x = 220 + col * (slotWidth + gapX);
                  const y = (isBottomToTop ? 290 : 40) + row * (slotHeight + gapY);
                  
                  const isSelected = selectedSlots.includes(slotNumber);
                  
                  return (
                    <g key={slotNumber}>
                      <rect
                        x={x}
                        y={y}
                        width={slotWidth}
                        height={slotHeight}
                        rx="3"
                        fill={isSelected ? '#a855f7' : '#f1f5f9'}
                        stroke={isSelected ? '#7c3aed' : '#cbd5e1'}
                        strokeWidth="2"
                      />
                      <text
                        x={x + slotWidth / 2}
                        y={y + slotHeight / 2 + 5}
                        textAnchor="middle"
                        fill={isSelected ? 'white' : '#64748b'}
                        fontSize="16"
                        fontWeight="bold"
                      >
                        {slotNumber}
                      </text>
                    </g>
                  );
                })}
              </g>
              
              {/* Top Edge Marker */}
              <rect
                x="280"
                y={isBottomToTop ? "275" : "25"}
                width="40"
                height="10"
                rx="2"
                fill="#ef4444"
              />
              <text
                x="300"
                y={isBottomToTop ? "272" : "22"}
                textAnchor="middle"
                fill="#ef4444"
                fontSize="10"
                fontWeight="bold"
              >
                {isRTL ? 'أعلى' : 'TOP'}
              </text>
            </g>
          </motion.g>

          {/* Direction Arrow */}
          <motion.g
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 1,
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          >
            {arrowDirection === 'down' ? (
              <>
                <line
                  x1="300"
                  y1="0"
                  x2="300"
                  y2="120"
                  stroke="#0ea5e9"
                  strokeWidth="4"
                  markerEnd="url(#arrowhead-down)"
                />
                <defs>
                  <marker
                    id="arrowhead-down"
                    markerWidth="10"
                    markerHeight="10"
                    refX="5"
                    refY="5"
                    orient="auto"
                  >
                    <polygon points="0 0, 10 5, 0 10" fill="#0ea5e9" />
                  </marker>
                </defs>
              </>
            ) : (
              <>
                <line
                  x1="300"
                  y1="400"
                  x2="300"
                  y2="360"
                  stroke="#0ea5e9"
                  strokeWidth="4"
                  markerEnd="url(#arrowhead-up)"
                />
                <defs>
                  <marker
                    id="arrowhead-up"
                    markerWidth="10"
                    markerHeight="10"
                    refX="5"
                    refY="5"
                    orient="auto"
                  >
                    <polygon points="0 10, 10 5, 0 0" fill="#0ea5e9" />
                  </marker>
                </defs>
              </>
            )}
          </motion.g>
        </svg>
      </div>

      {/* Instructions */}
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Feed Direction */}
        <div className="flex items-start gap-3 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold flex-shrink-0">
            1
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-1">
              {isRTL ? 'اتجاه الإدخال' : 'Feed Direction'}
            </h4>
            <p className="text-sm text-slate-700">
              {isBottomToTop
                ? isRTL
                  ? 'أدخل الورقة من الأسفل إلى الأعلى'
                  : 'Insert paper from bottom to top'
                : isRTL
                ? 'أدخل الورقة من الأعلى إلى الأسفل'
                : 'Insert paper from top to bottom'}
            </p>
          </div>
        </div>

        {/* Face Orientation */}
        <div className="flex items-start gap-3 p-4 bg-purple-50 border-2 border-purple-200 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center font-bold flex-shrink-0">
            2
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-1">
              {isRTL ? 'وضع الورقة' : 'Paper Orientation'}
            </h4>
            <p className="text-sm text-slate-700">
              {isFaceDown
                ? isRTL
                  ? 'اجعل الوجه المطبوع للأسفل'
                  : 'Place printed side face down'
                : isRTL
                ? 'اجعل الوجه المطبوع للأعلى'
                : 'Place printed side face up'}
            </p>
          </div>
        </div>

        {/* Rotation */}
        {isRotated && (
          <div className="flex items-start gap-3 p-4 bg-amber-50 border-2 border-amber-200 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold flex-shrink-0">
              3
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-1">
                {isRTL ? 'تدوير الورقة' : 'Paper Rotation'}
              </h4>
              <p className="text-sm text-slate-700">
                {isRTL
                  ? 'قم بتدوير الورقة 180 درجة قبل الإدخال'
                  : 'Rotate paper 180 degrees before inserting'}
              </p>
            </div>
          </div>
        )}

        {/* Selected Slots */}
        <div className="flex items-start gap-3 p-4 bg-green-50 border-2 border-green-200 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-bold flex-shrink-0">
            {isRotated ? '4' : '3'}
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-1">
              {isRTL ? 'الأماكن المحددة' : 'Selected Slots'}
            </h4>
            <p className="text-sm text-slate-700 mb-2">
              {isRTL
                ? 'ستتم الطباعة في الأماكن المحددة باللون البنفسجي'
                : 'Printing will occur in purple highlighted slots'}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {selectedSlots.map(slot => (
                <span
                  key={slot}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-purple-500 text-white text-xs font-bold"
                >
                  {slot}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
