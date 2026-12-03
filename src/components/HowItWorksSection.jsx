import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileCode,
  Search,
  CheckSquare,
  Trophy,
  CheckCircle,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const HowItWorksSection = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      number: '01',
      title: 'Build Profile',
      description: 'Upload your deck or input company details to create a structured AI startup profile.',
      icon: FileCode,
      metrics: 'Instant Extraction',
      details: 'Converts pitch decks into semantic vector embeddings and structured capital signals.',
      color: 'from-blue-500 to-indigo-600',
    },
    {
      number: '02',
      title: 'Match Investors',
      description: 'AI algorithms scan 12,000+ venture firms to rank verified partner compatibility.',
      icon: Search,
      metrics: '12,850+ VCs Indexed',
      details: 'Analyzes investment thesis, dry powder, check size, and recent sector activity.',
      color: 'from-indigo-500 to-purple-600',
    },
    {
      number: '03',
      title: 'Founder Review & Approval',
      description: 'Inspect AI-generated tailored outreach drafts and approve before any email leaves.',
      icon: CheckSquare,
      metrics: '100% Human In The Loop',
      details: 'Strict founder gate: modify tone, edit value propositions, or trigger outreach in 1 click.',
      color: 'from-purple-500 to-pink-600',
    },
    {
      number: '04',
      title: 'Pipeline & Outreach',
      description: 'Manage active deal flow, track investor interest, and schedule automated follow-ups.',
      icon: Trophy,
      metrics: 'Complete Deal Telemetry',
      details: 'Unified Kanban tracking with meeting reminders, diligence notes, and term sheet alerts.',
      color: 'from-pink-500 to-rose-600',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 md:py-28 bg-[#F7F8FA] border-t border-[#E5E7EB] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center space-y-4 mb-16"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-semibold uppercase tracking-wider shadow-subtle">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Workflow</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            How Fundora Works
          </h2>
          <p className="text-base sm:text-lg text-[#667085]">
            A seamless 4-stage progression engineered to eliminate fundraising guesswork.
          </p>
        </motion.div>

        {/* 4 Connected Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isSelected = activeStep === index;

            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ y: -6 }}
                onClick={() => setActiveStep(index)}
                className={`relative p-6 rounded-2xl cursor-pointer transition-all duration-300 border flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white border-[#2563EB] shadow-elevated ring-2 ring-blue-500/15'
                    : 'bg-white border-[#E5E7EB] shadow-subtle hover:shadow-card hover:border-[#2563EB]/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`font-mono text-xs font-bold px-2.5 py-1 rounded transition-colors ${
                        isSelected
                          ? 'bg-[#2563EB] text-white shadow-sm'
                          : 'bg-blue-50 text-[#2563EB] border border-blue-100'
                      }`}
                    >
                      STEP {step.number}
                    </span>
                    <span className="text-[11px] font-medium text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                      <CheckCircle className="w-3 h-3" />
                      {step.metrics}
                    </span>
                  </div>

                  <div className="w-12 h-12 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] flex items-center justify-center text-[#2563EB] mb-4 shadow-subtle">
                    <Icon className="w-6 h-6" />
                  </div>

                  <h3 className="text-lg font-bold text-[#111827] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#667085] leading-relaxed mb-4">
                    {step.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E7EB]/70">
                  <p className="text-xs text-[#2563EB] font-medium flex items-center gap-1">
                    <span>{step.details}</span>
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
