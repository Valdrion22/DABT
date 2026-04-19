'use client';

import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { ThumbsUp, ThumbsDown, Sparkles, Star, AlertTriangle, Zap } from 'lucide-react';
import { useState } from 'react';

interface Step0BehaviorTypeProps {
  onSelect: (type: 'positive' | 'negative') => void;
}

export function Step0BehaviorType({ onSelect }: Step0BehaviorTypeProps) {
  const [hoveredCard, setHoveredCard] = useState<'positive' | 'negative' | null>(null);

  return (
    <div className="space-y-6 flex-1 flex flex-col min-h-[70vh]">
      {/* Premium Header with Floating Elements */}
      <motion.div 
        className="text-center mb-8 relative"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Floating Sparkles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{
              left: `${20 + i * 12}%`,
              top: `${-10 + (i % 2) * 20}px`,
            }}
            animate={{
              y: [0, -15, 0],
              rotate: [0, 180, 360],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.2,
            }}
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
          </motion.div>
        ))}

        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.1 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 via-purple-500 to-purple-600 mb-6 shadow-2xl relative"
        >
          <motion.div
            className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-400 to-purple-500"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ filter: 'blur(20px)' }}
          />
          <Sparkles className="w-10 h-10 text-white relative z-10" strokeWidth={2.5} />
        </motion.div>
        
        <motion.h2 
          className="text-4xl font-black text-gray-900 mb-3 bg-gradient-to-r from-gray-900 via-purple-900 to-gray-900 bg-clip-text text-transparent"
          animate={{
            backgroundPosition: ['0%', '100%', '0%'],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          Behavior Type
        </motion.h2>
        <p className="text-xl text-gray-600 font-medium">Is this a good or bad behavior?</p>
        
        {/* Subtitle with Icon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 border border-purple-200"
        >
          <Zap className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-semibold text-purple-700">Quick & Easy Recording</span>
        </motion.div>
      </motion.div>

      {/* Cards */}
      <div className="space-y-5 flex-1">
        {/* Good Behavior Card */}
        <BehaviorTypeCard
          type="positive"
          icon={ThumbsUp}
          title="Good Behavior"
          titleAr="سلوك إيجابي"
          description="Reward positive actions with stars"
          descriptionAr="كافئ التصرفات الإيجابية بالنجوم"
          gradient={{ from: '#10B981', via: '#059669', to: '#047857' }}
          examples={['Excellent homework', 'Helping classmates', 'Leadership']}
          examplesAr={['واجب ممتاز', 'مساعدة الزملاء', 'القيادة']}
          badge="⭐ Rewards"
          delay={0.1}
          isHovered={hoveredCard === 'positive'}
          onHover={() => setHoveredCard('positive')}
          onLeave={() => setHoveredCard(null)}
          onClick={() => onSelect('positive')}
        />

        {/* Bad Behavior Card */}
        <BehaviorTypeCard
          type="negative"
          icon={ThumbsDown}
          title="Bad Behavior"
          titleAr="سلوك سلبي"
          description="Record violations with severity levels"
          descriptionAr="سجل المخالفات مع مستويات الخطورة"
          gradient={{ from: '#EF4444', via: '#DC2626', to: '#B91C1C' }}
          examples={['Classroom disruption', 'Disrespect', 'Missing homework']}
          examplesAr={['إزعاج الصف', 'عدم الاحترام', 'عدم إحضار الواجب']}
          badge="⚠️ Violations"
          delay={0.2}
          isHovered={hoveredCard === 'negative'}
          onHover={() => setHoveredCard('negative')}
          onLeave={() => setHoveredCard(null)}
          onClick={() => onSelect('negative')}
        />
      </div>
    </div>
  );
}

interface BehaviorTypeCardProps {
  type: 'positive' | 'negative';
  icon: React.ComponentType<any>;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  gradient: { from: string; via: string; to: string };
  examples: string[];
  examplesAr: string[];
  badge: string;
  delay: number;
  isHovered: boolean;
  onHover: () => void;
  onLeave: () => void;
  onClick: () => void;
}

function BehaviorTypeCard({
  type,
  icon: Icon,
  title,
  titleAr,
  description,
  descriptionAr,
  gradient,
  examples,
  examplesAr,
  badge,
  delay,
  isHovered,
  onHover,
  onLeave,
  onClick,
}: BehaviorTypeCardProps) {
  // 3D tilt effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [8, -8]);
  const rotateY = useTransform(x, [-100, 100], [-8, 8]);
  const springConfig = { damping: 20, stiffness: 300 };
  const rotateXSpring = useSpring(rotateX, springConfig);
  const rotateYSpring = useSpring(rotateY, springConfig);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(event.clientX - centerX);
    y.set(event.clientY - centerY);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
    onLeave();
  }

  return (
    <motion.div
      className="relative group cursor-pointer"
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', damping: 20, stiffness: 200, delay }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={onHover}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: 1000,
        rotateX: rotateXSpring,
        rotateY: rotateYSpring,
      }}
    >
      {/* Glow Effect */}
      <motion.div
        className="absolute -inset-1 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
          filter: 'blur(20px)',
        }}
        animate={{
          scale: isHovered ? [1, 1.05, 1] : 1,
        }}
        transition={{
          duration: 2,
          repeat: isHovered ? Infinity : 0,
          ease: 'easeInOut',
        }}
      />

      {/* Card Container */}
      <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-white/20 shadow-2xl bg-white">
        {/* Gradient Background */}
        <div
          className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-500"
          style={{
            background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
          }}
        />

        {/* Animated Gradient Orbs */}
        <motion.div
          className="absolute -top-24 -right-24 w-48 h-48 rounded-full opacity-30 blur-3xl"
          style={{ background: gradient.from }}
          animate={{
            scale: isHovered ? [1, 1.3, 1] : 1,
            x: isHovered ? [0, 20, 0] : 0,
            y: isHovered ? [0, -20, 0] : 0,
          }}
          transition={{
            duration: 4,
            repeat: isHovered ? Infinity : 0,
            ease: 'easeInOut',
          }}
        />
        
        <motion.div
          className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full opacity-30 blur-3xl"
          style={{ background: gradient.to }}
          animate={{
            scale: isHovered ? [1, 1.3, 1] : 1,
            x: isHovered ? [0, -20, 0] : 0,
            y: isHovered ? [0, 20, 0] : 0,
          }}
          transition={{
            duration: 4,
            repeat: isHovered ? Infinity : 0,
            ease: 'easeInOut',
            delay: 0.5,
          }}
        />

        {/* Badge */}
        <motion.div
          className="absolute top-6 right-6 px-4 py-2 rounded-full text-sm font-bold backdrop-blur-sm"
          style={{
            background: `linear-gradient(135deg, ${gradient.from}20, ${gradient.via}20)`,
            border: `2px solid ${gradient.from}40`,
            color: gradient.from,
          }}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            type: 'spring',
            damping: 15,
            stiffness: 300,
            delay: delay + 0.3,
          }}
        >
          {badge}
        </motion.div>

        {/* Content */}
        <div className="relative p-8">
          <div className="flex items-start gap-6">
            {/* Icon */}
            <motion.div
              className="relative w-24 h-24 rounded-3xl flex items-center justify-center flex-shrink-0"
              style={{
                background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
                boxShadow: `0 15px 50px ${gradient.from}50`,
              }}
              animate={{
                rotate: isHovered ? [0, 5, -5, 0] : 0,
                scale: isHovered ? [1, 1.1, 1] : 1,
              }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
            >
              <Icon className="w-12 h-12 text-white" strokeWidth={2.5} />
              
              {/* Icon Glow */}
              <motion.div
                className="absolute inset-0 rounded-3xl"
                style={{
                  background: `radial-gradient(circle, ${gradient.from}, transparent 70%)`,
                  filter: 'blur(20px)',
                }}
                animate={{
                  opacity: isHovered ? [0.5, 0.8, 0.5] : 0.3,
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />

              {/* Pulse Rings */}
              {isHovered && [...Array(2)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 rounded-3xl border-2"
                  style={{ borderColor: gradient.from }}
                  initial={{ scale: 1, opacity: 0.6 }}
                  animate={{
                    scale: [1, 1.5, 1.5],
                    opacity: [0.6, 0, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.3,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </motion.div>

            {/* Text Content */}
            <div className="flex-1">
              <motion.div
                animate={{ x: isHovered ? 2 : 0 }}
                transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              >
                <h3 className="text-3xl font-black mb-1 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent">
                  {title}
                </h3>
                <p className="text-xl font-bold mb-3" dir="rtl" style={{ color: gradient.from }}>
                  {titleAr}
                </p>
              </motion.div>
              
              <p className="text-gray-600 mb-2 leading-relaxed">{description}</p>
              <p className="text-gray-500 text-sm mb-5 leading-relaxed" dir="rtl">{descriptionAr}</p>

              {/* Examples */}
              <div className="space-y-2.5">
                {examples.map((example, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: delay + 0.1 + index * 0.05,
                      type: 'spring',
                      damping: 20,
                      stiffness: 200,
                    }}
                  >
                    <motion.div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: gradient.via }}
                      animate={{
                        scale: isHovered ? [1, 1.5, 1] : 1,
                      }}
                      transition={{
                        duration: 1,
                        repeat: isHovered ? Infinity : 0,
                        delay: index * 0.1,
                      }}
                    />
                    <div className="flex-1">
                      <span className="text-sm font-semibold text-gray-700">{example}</span>
                      <span className="text-xs text-gray-500 mr-2" dir="rtl">• {examplesAr[index]}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Hover Arrow */}
            <motion.div
              className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${gradient.from}, ${gradient.via})`,
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: isHovered ? 1 : 0,
                scale: isHovered ? 1 : 0,
                x: isHovered ? [0, 5, 0] : 0,
              }}
              transition={{
                opacity: { duration: 0.2 },
                scale: { type: 'spring', damping: 15, stiffness: 300 },
                x: { duration: 1, repeat: Infinity, ease: 'easeInOut' },
              }}
            >
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </motion.div>
          </div>
        </div>

        {/* Shimmer Effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          animate={{
            x: isHovered ? ['-100%', '200%'] : '-100%',
          }}
          transition={{
            duration: 1.5,
            repeat: isHovered ? Infinity : 0,
            ease: 'linear',
          }}
        />

        {/* Bottom Accent Line */}
        <motion.div
          className="h-2"
          style={{
            background: `linear-gradient(90deg, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: isHovered ? 1 : 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </motion.div>
  );
}
