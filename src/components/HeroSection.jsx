import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, LayoutDashboard } from 'lucide-react';
import { HeroProductPreview } from './HeroProductPreview.jsx';

export const HeroSection = ({
  onStartJourney,
  onExplorePlatform,
}) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <section className="relative pt-32 pb-16 md:pt-36 md:pb-24 overflow-hidden bg-white">
      {/* Background delicate grid */}
      <div className="absolute inset-0 bg-grid-subtle pointer-events-none opacity-50" />

      {/* Soft ambient gradient orb */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.35, 0.5, 0.35],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[380px] bg-gradient-to-tr from-blue-100/40 via-purple-100/30 to-transparent blur-3xl pointer-events-none -z-10"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headlines & CTAs */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 space-y-6 text-center lg:text-left"
          >
            {/* Pill Badge */}
            <motion.div variants={itemVariants} className="inline-block">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7F8FA] border border-[#E5E7EB] text-xs font-semibold tracking-wider text-[#667085] uppercase shadow-subtle hover:border-[#2563EB]/40 transition-colors">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
                <span className="font-bold text-[#111827]">FUNDORA</span>
                <span className="text-gray-300">•</span>
                <span>FUNDRAISING, REIMAGINED</span>
              </div>
            </motion.div>

            {/* Required Hero Headline */}
            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl lg:text-[52px] font-bold text-[#111827] tracking-tight leading-[1.12]"
            >
              Raise Smarter. Connect Better.{' '}
              <span className="text-gradient-ai">Grow Faster.</span>
            </motion.h1>

            {/* Required Supporting Text */}
            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-[#667085] leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              Your AI-powered fundraising workspace to discover investors, manage relationships, and streamline your fundraising journey.
            </motion.p>

            {/* Visual KPI Mini Strip */}
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-center lg:justify-start gap-6 pt-1 text-xs text-[#667085]"
            >
              <div className="flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>AI Investor Matching</span>
              </div>
              <div className="flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>Deal Flow CRM</span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                <span>Founder Supervised</span>
              </div>
            </motion.div>

            {/* Required Buttons: Get Started & Explore Platform */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2"
            >
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onStartJourney}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] shadow-elevated transition-colors group"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02, y: -1, backgroundColor: '#ffffff' }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onExplorePlatform}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#111827] bg-[#F7F8FA] border border-[#E5E7EB] hover:bg-white shadow-subtle transition-all duration-150"
              >
                <LayoutDashboard className="w-4 h-4 text-[#2563EB]" />
                <span>Explore Platform</span>
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Right Column: Hero Visual Product Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 w-full"
          >
            <HeroProductPreview />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
