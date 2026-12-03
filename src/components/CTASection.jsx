import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, LayoutDashboard } from 'lucide-react';

export const CTASection = ({
  onGetStarted,
  onExplorePlatform,
}) => {
  return (
    <section className="py-20 md:py-28 bg-[#F7F8FA] border-t border-[#E5E7EB] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative rounded-3xl bg-gradient-to-b from-[#111827] via-[#1a2333] to-[#111827] text-white p-8 sm:p-12 md:p-16 overflow-hidden shadow-preview"
        >
          {/* Subtle geometric grid & animated glow */}
          <div className="absolute inset-0 bg-grid-subtle opacity-10 pointer-events-none" />
          
          <motion.div
            animate={{
              scale: [1, 1.25, 1],
              opacity: [0.2, 0.35, 0.2],
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 right-0 w-[450px] h-[450px] bg-gradient-to-bl from-blue-500/30 to-purple-600/25 blur-3xl pointer-events-none"
          />
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.15, 0.3, 0.15],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute bottom-0 left-0 w-[350px] h-[350px] bg-gradient-to-tr from-purple-500/25 to-blue-600/20 blur-2xl pointer-events-none"
          />

          <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-white border border-white/15 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm shadow-subtle">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Next-Generation Capital Formation</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
              Ready to Make Your Next <br className="hidden sm:inline" />
              Fundraising Move?
            </h2>

            <p className="text-base sm:text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
              Build your startup profile, discover relevant investors, and bring your fundraising journey into one place.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98, y: 0 }}
                type="button"
                onClick={onGetStarted}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-[#111827] bg-white hover:bg-gray-100 shadow-elevated transition-colors group"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 text-[#111827] group-hover:translate-x-0.5 transition-transform" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98, y: 0 }}
                type="button"
                onClick={onExplorePlatform}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 backdrop-blur-sm transition-all"
              >
                <LayoutDashboard className="w-4 h-4 text-purple-300" />
                <span>Explore Platform</span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
