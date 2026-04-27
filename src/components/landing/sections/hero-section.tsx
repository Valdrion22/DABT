'use client';

import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative pt-32 pb-20 px-6 lg:px-8 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50/30 to-white -z-10" />
      
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100/50 border border-blue-200/50">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">Intelligent School Operations</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-gray-900 leading-[1.1]">
              Rethinking
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                School Control
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 leading-relaxed max-w-xl">
              Replace outdated manual systems with intelligent automation. Track attendance, monitor movement, ensure safety—all in real-time.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/auth/login">
                <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg h-14 px-8">
                  Access Dashboard
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              
              <Button variant="outline" className="text-lg h-14 px-8 border-gray-300">
                Learn More
              </Button>
            </div>
          </motion.div>
          
          {/* Right: Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative aspect-square rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 p-1 shadow-2xl">
              <div className="w-full h-full rounded-3xl bg-white p-8 flex items-center justify-center">
                <div className="space-y-6 w-full">
                  {/* Mock UI elements */}
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
                    <div className="w-12 h-12 rounded-full bg-green-500" />
                    <div className="flex-1">
                      <div className="h-3 bg-green-600 rounded w-32 mb-2" />
                      <div className="h-2 bg-green-400 rounded w-24" />
                    </div>
                    <div className="text-2xl">✓</div>
                  </div>
                  
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                    <div className="w-12 h-12 rounded-full bg-blue-500" />
                    <div className="flex-1">
                      <div className="h-3 bg-blue-600 rounded w-40 mb-2" />
                      <div className="h-2 bg-blue-400 rounded w-28" />
                    </div>
                    <div className="text-2xl">📍</div>
                  </div>
                  
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
                    <div className="w-12 h-12 rounded-full bg-amber-500" />
                    <div className="flex-1">
                      <div className="h-3 bg-amber-600 rounded w-36 mb-2" />
                      <div className="h-2 bg-amber-400 rounded w-20" />
                    </div>
                    <div className="text-2xl">⚠️</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating elements */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -top-4 -right-4 w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-xl"
            />
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -bottom-4 -left-4 w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 shadow-xl"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
