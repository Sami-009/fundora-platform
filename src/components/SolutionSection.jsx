import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Compass,
  Sparkles,
  MailCheck,
  Kanban,
  ArrowRight,
  CheckCircle2,
  Workflow,
  ShieldCheck,
} from 'lucide-react';

export const SolutionSection = () => {
  const [activeStep, setActiveStep] = useState(1);

  const steps = [
    {
      id: '01',
      title: 'Startup Profile',
      tag: 'Structured Context',
      icon: FileText,
      description: 'Vectorizes your stage, TAM, traction, and round parameters.',
      badge: 'Profile Ingested',
    },
    {
      id: '02',
      title: 'Investor Matching',
      tag: 'Explainable Fit',
      icon: Sparkles,
      description: 'Algorithmic alignment with 12,000+ active fund theses.',
      badge: '91-96% Fit Scored',
    },
    {
      id: '03',
      title: 'Founder Approval',
      tag: 'Supervisory Gate',
      icon: ShieldCheck,
      description: '100% human oversight: review and edit pitch drafts before sending.',
      badge: 'Zero Auto-Send',
    },
    {
      id: '04',
      title: 'Deal Flow CRM',
      tag: 'Pipeline Execution',
      icon: Kanban,
      description: 'Kanban tracking from first outreach to signed term sheets.',
      badge: 'Audit Trail Synced',
    },
  ];

  return (
    <section id="product" className="py-16 md:py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-semibold uppercase tracking-wider">
            <Workflow className="w-3.5 h-3.5" />
            <span>AI-Powered Workflow</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            One Intelligent Fundraising Flow.
          </h2>
          <p className="text-sm sm:text-base text-[#667085]">
            From profile context to partner meetings without fragmented tools.
          </p>
        </div>

        {/* 4-Step Connected Flow (Desktop Horizontal / Mobile Vertical) */}
        <div className="p-6 rounded-3xl bg-[#F7F8FA] border border-[#E5E7EB] shadow-subtle">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = activeStep === index;

              return (
                <div key={step.id} className="relative">
                  <motion.div
                    whileHover={{ y: -3 }}
                    onClick={() => setActiveStep(index)}
                    className={`h-full p-4 rounded-xl cursor-pointer transition-all flex flex-col justify-between space-y-3 ${
                      isActive
                        ? 'bg-white border-2 border-[#2563EB] shadow-card ring-2 ring-blue-500/15'
                        : 'bg-white/80 border border-[#E5E7EB] hover:border-[#2563EB]/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                            isActive
                              ? 'bg-[#2563EB] text-white shadow-sm'
                              : 'bg-blue-50 border border-blue-100 text-[#2563EB]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-mono font-bold text-[#667085] bg-[#F7F8FA] px-2 py-0.5 rounded border border-[#E5E7EB]">
                          {step.id}
                        </span>
                      </div>

                      <div className="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider mb-0.5">
                        {step.tag}
                      </div>
                      <h4 className="text-sm font-bold text-[#111827] mb-1">
                        {step.title}
                      </h4>
                      <p className="text-xs text-[#667085] leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#E5E7EB]/70 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-emerald-700">{step.badge}</span>
                      <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-[#2563EB] animate-ping' : 'bg-emerald-500'}`} />
                    </div>
                  </motion.div>

                  {/* Desktop connector arrow */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-[#E5E7EB] items-center justify-center text-[#2563EB] shadow-subtle">
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
