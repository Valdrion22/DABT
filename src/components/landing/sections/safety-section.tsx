'use client';

import { motion } from 'framer-motion';
import { Shield, Eye, Lock, AlertTriangle } from 'lucide-react';

export function SafetySection() {
  return (
    <section className="py-24 px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-400 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-400 rounded-full blur-3xl" />
      </div>
      
      <div className="max-w-7xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Safety First. Always.
          </h2>
          <p className="text-xl text-gray-700 max-w-2xl mx-auto">
            Every feature designed with student safety and administrative control in mind
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-white shadow-xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mb-6">
              <Eye className="w-8 h-8 text-white" />
            </div>
            
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">
              Real-Time Awareness
            </h3>
            
            <p className="text-gray-700 leading-relaxed">
              Know exactly where every student is at any moment. Track exits, monitor returns, and maintain complete visibility across your school.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-white shadow-xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mb-6">
              <Lock className="w-8 h-8 text-white" />
            </div>
            
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">
              Controlled Exits
            </h3>
            
            <p className="text-gray-700 leading-relaxed">
              Every exit is tracked, timed, and verified. Health conditions are automatically considered. Overdue alerts ensure no student is forgotten.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-white shadow-xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center mb-6">
              <Shield className="w-8 h-8 text-white" />
            </div>
            
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">
              Admin Visibility
            </h3>
            
            <p className="text-gray-700 leading-relaxed">
              Principals and administrators get a complete view of school operations. Audit trails, analytics, and instant access to critical information.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-white shadow-xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-600 to-orange-600 flex items-center justify-center mb-6">
              <AlertTriangle className="w-8 h-8 text-white" />
            </div>
            
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">
              Smart Escalation
            </h3>
            
            <p className="text-gray-700 leading-relaxed">
              The system knows when to alert you. Late students, overdue exits, and risk situations trigger intelligent notifications—never miss what matters.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
