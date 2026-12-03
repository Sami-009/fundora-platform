import React from 'react';
import { motion } from 'framer-motion';
import { SearchX, MailX, Users, EyeOff, AlertCircle } from 'lucide-react';

export const ProblemSection = () => {
  const problems = [
    {
      icon: SearchX,
      title: 'Fragmented Research',
      stat: '35+ hrs',
      statLabel: 'Lost per month',
      description: 'Dozens of scattered venture databases and stale spreadsheets.',
      tag: 'Manual Discovery',
    },
    {
      icon: MailX,
      title: 'Unpersonalized Outreach',
      stat: '<3%',
      statLabel: 'Average reply rate',
      description: 'Generic cold pitches ignored by tier-1 venture partners.',
      tag: 'Low Conversion',
    },
    {
      icon: Users,
      title: 'Leaked Deal Pipeline',
      stat: '40%',
      statLabel: 'Opportunities dropped',
      description: 'Critical follow-ups slip without dedicated capital CRM tracking.',
      tag: 'Missed Follow-ups',
    },
    {
      icon: EyeOff,
      title: 'Zero Round Visibility',
      stat: '0',
      statLabel: 'Real-time telemetry',
      description: 'Founders lack transparent data to forecast momentum and close rounds.',
      tag: 'Blind Decisions',
    },
  ];

  return (
    <section id="problem" className="py-16 md:py-24 bg-[#F7F8FA] border-y border-[#E5E7EB] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header: Minimal & Punchy */}
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold uppercase tracking-wider">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Fundraising Friction</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            Fundraising Shouldn't Be Disconnected.
          </h2>
          <p className="text-sm sm:text-base text-[#667085]">
            Founders waste valuable months juggling disjointed tools instead of building product.
          </p>
        </div>

        {/* 4 Concise Metric-Driven Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {problems.map((prob) => {
            const Icon = prob.icon;
            return (
              <motion.div
                key={prob.title}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle hover:shadow-card hover:border-blue-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] flex items-center justify-center text-[#2563EB]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                      {prob.tag}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#111827] mb-1">
                    {prob.title}
                  </h3>
                  <p className="text-xs text-[#667085] leading-relaxed mb-4">
                    {prob.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E7EB]/70 flex items-baseline justify-between">
                  <span className="text-xl font-extrabold text-[#111827] tracking-tight">
                    {prob.stat}
                  </span>
                  <span className="text-[11px] text-[#667085] font-medium">
                    {prob.statLabel}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
