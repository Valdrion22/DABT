'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export function BetaSection() {
  return (
    <section className="py-24 px-6 lg:px-8 bg-white">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative p-12 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white overflow-hidden"
        >
          {/* Background decoration */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl" />
          </div>
          
          <div className="relative text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">Currently in Beta</span>
            </div>
            
            <h2 className="text-3xl lg:text-4xl font-bold">
              Built with Real Schools
            </h2>
            
            <p className="text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
              DABT v2 is actively being improved based on feedback from real classrooms. Early access users are helping shape the future of school operations.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 pt-8">
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                <div className="text-3xl font-bold mb-1">Active</div>
                <div className="text-sm text-blue-100">Development</div>
              </div>
              
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                <div className="text-3xl font-bold mb-1">Real</div>
                <div className="text-sm text-blue-100">School Feedback</div>
              </div>
              
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                <div className="text-3xl font-bold mb-1">Early</div>
                <div className="text-sm text-blue-100">Access Only</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
