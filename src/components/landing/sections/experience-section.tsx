'use client';

import { motion } from 'framer-motion';

export function ExperienceSection() {
  const steps = [
    { number: '01', title: 'Start class', description: 'Open your dashboard' },
    { number: '02', title: 'Scan students', description: 'Quick QR code check-in' },
    { number: '03', title: 'System understands', description: 'Context-aware processing' },
    { number: '04', title: 'Track automatically', description: 'Movement monitoring' },
    { number: '05', title: 'Get alerts', description: 'Only when needed' },
  ];

  return (
    <section className="py-24 px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Simple. Powerful.
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Five steps to complete classroom control
          </p>
        </motion.div>

        <div className="relative">
          {/* Connection line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-200 via-indigo-200 to-purple-200 -translate-y-1/2" />
          
          <div className="grid md:grid-cols-5 gap-8 relative">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <div className="bg-white rounded-2xl p-6 border-2 border-gray-200 hover:border-blue-400 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mb-4 mx-auto">
                    <span className="text-white font-bold text-lg">{step.number}</span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 text-center">
                    {step.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 text-center">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
