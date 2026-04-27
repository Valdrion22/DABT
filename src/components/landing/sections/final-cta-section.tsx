'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function FinalCTASection() {
  return (
    <section className="py-32 px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-8"
        >
          <h2 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
            Ready to transform
            <br />
            your school?
          </h2>
          
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Access your dashboard and experience the future of school operations
          </p>
          
          <Link href="/auth/login">
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-xl h-16 px-12 shadow-xl hover:shadow-2xl transition-all">
              Access Dashboard
              <ArrowRight className="ml-2 w-6 h-6" />
            </Button>
          </Link>
        </motion.div>
      </div>
      
      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mt-24 pt-12 border-t border-gray-200 text-center"
      >
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600" />
          <span className="text-xl font-semibold">DABT v2</span>
        </div>
        <p className="text-sm text-gray-500">
          Digital Attendance & Behavior Tracking
        </p>
      </motion.div>
    </section>
  );
}
