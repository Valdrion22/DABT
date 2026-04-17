'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Shield, Zap, Users, ChevronLeft, ChevronRight } from 'lucide-react';

interface Slide {
  id: number;
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
}

const slides: Slide[] = [
  {
    id: 1,
    icon: <Sparkles className="w-16 h-16 text-white" />,
    title: 'نظام إدارة مدرسي ذكي',
    description: 'حلول متكاملة لإدارة المدارس بكفاءة وسهولة',
    gradient: 'from-purple-500 via-purple-600 to-indigo-600',
  },
  {
    id: 2,
    icon: <Shield className="w-16 h-16 text-white" />,
    title: 'أمان وخصوصية عالية',
    description: 'حماية بيانات الطلاب والمعلمين بأعلى معايير الأمان',
    gradient: 'from-indigo-500 via-blue-600 to-cyan-600',
  },
  {
    id: 3,
    icon: <Zap className="w-16 h-16 text-white" />,
    title: 'سرعة وأداء فائق',
    description: 'تجربة سلسة وسريعة لجميع المستخدمين',
    gradient: 'from-cyan-500 via-teal-600 to-emerald-600',
  },
  {
    id: 4,
    icon: <Users className="w-16 h-16 text-white" />,
    title: 'تعاون فعال',
    description: 'ربط المعلمين والطلاب وأولياء الأمور في منصة واحدة',
    gradient: 'from-emerald-500 via-green-600 to-lime-600',
  },
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const goToSlide = (index: number) => {
    setDirection(index > currentSlide ? 1 : -1);
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden isolate">
      {/* Background gradient that changes with slides */}
      <motion.div
        key={currentSlide}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className={`absolute inset-0 bg-gradient-to-br ${slides[currentSlide].gradient} z-0`}
      />

      {/* Decorative elements */}
      <div className="absolute top-8 right-12 w-32 h-16 bg-white/10 rounded-full blur-2xl z-[1]" />
      <div className="absolute top-16 right-24 w-40 h-20 bg-white/5 rounded-full blur-2xl z-[1]" />
      <div className="absolute top-12 left-16 w-28 h-14 bg-white/10 rounded-full blur-2xl z-[1]" />
      <div className="absolute bottom-24 left-12 w-36 h-18 bg-white/5 rounded-full blur-2xl z-[1]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-3xl z-[1]" />

      {/* Floating sparkles */}
      <motion.div
        className="absolute top-20 left-20 text-white/40 text-3xl z-[2]"
        animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        ✨
      </motion.div>
      <motion.div
        className="absolute top-32 right-28 text-white/40 text-2xl z-[2]"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
      >
        ✨
      </motion.div>
      <motion.div
        className="absolute bottom-32 right-20 text-white/30 text-xl z-[2]"
        animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.6, 0.2] }}
        transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}
      >
        ✨
      </motion.div>

      {/* Content */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-8 lg:px-16">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 },
            }}
            className="flex flex-col items-center text-center space-y-6"
          >
            {/* Icon */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-24 h-24 lg:w-32 lg:h-32 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center shadow-2xl border border-white/30"
            >
              {slides[currentSlide].icon}
            </motion.div>

            {/* Title */}
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-3xl lg:text-5xl font-bold text-white drop-shadow-lg max-w-2xl"
            >
              {slides[currentSlide].title}
            </motion.h2>

            {/* Description */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-lg lg:text-xl text-white/90 drop-shadow-md max-w-xl"
            >
              {slides[currentSlide].description}
            </motion.p>
          </motion.div>
        </AnimatePresence>

        {/* Navigation arrows - Desktop only */}
        <div className="hidden lg:flex absolute inset-x-0 top-1/2 -translate-y-1/2 justify-between px-8 z-20">
          <button
            onClick={goToPrevious}
            className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-xl rounded-full flex items-center justify-center transition-all duration-200 border border-white/30 hover:scale-110 active:scale-95"
            aria-label="Previous slide"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>
          <button
            onClick={goToNext}
            className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-xl rounded-full flex items-center justify-center transition-all duration-200 border border-white/30 hover:scale-110 active:scale-95"
            aria-label="Next slide"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Dots indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`transition-all duration-300 rounded-full ${
                index === currentSlide
                  ? 'w-8 h-3 bg-white'
                  : 'w-3 h-3 bg-white/40 hover:bg-white/60'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
