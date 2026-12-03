import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserCheck,
  Activity,
  CheckCircle2,
  Lock,
  Shield,
  RotateCcw,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const TrustSection = () => {
  const [approvalStatus, setApprovalStatus] = useState('pending'); // 'pending' | 'approved' | 'modified'

  const principles = [
    {
      icon: Lock,
      title: 'Controlled Tool Access',
      description: 'Agents interact with approved tools and application data.',
      explanation:
        'Agents cannot initiate arbitrary network requests or access unapproved data repositories. Every execution relies on sandboxed function calling with explicit schemas.',
      badge: 'Zero Trust Core',
    },
    {
      icon: UserCheck,
      title: 'Human Approval',
      description: 'Important external actions require founder approval.',
      explanation:
        'Emails are never dispatched automatically without founder inspection. Outreach copy, meeting confirmations, and pitch deck releases remain 100% founder-gated.',
      badge: 'Founder In The Loop',
    },
    {
      icon: Activity,
      title: 'Transparent Activity',
      description: 'Relevant agent actions and workflow executions can be tracked.',
      explanation:
        'Comprehensive audit logs document every reasoning step, similarity score calculation, and prompt decision so founders always know why a recommendation was made.',
      badge: 'Explainable AI',
    },
  ];

  return (
    <section id="trust" className="py-20 md:py-28 bg-[#F7F8FA] border-t border-[#E5E7EB] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center space-y-4 mb-14"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-semibold uppercase tracking-wider shadow-subtle">
            <Shield className="w-3.5 h-3.5" />
            <span>Governance & Safety</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            AI Does the Research. You Make the Decisions.
          </h2>
          <p className="text-base sm:text-lg text-[#667085]">
            Intelligent automation should never mean losing control. Important actions remain under the founder's supervision.
          </p>
        </motion.div>

        {/* 4-Step Chain Visualization: AI Recommendation -> Founder Review -> Founder Approval -> Outreach */}
        <div className="max-w-4xl mx-auto mb-14 p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle">
          <div className="text-xs font-semibold text-[#667085] uppercase tracking-wider text-center mb-4">
            The Human-in-the-Loop Safeguard Workflow
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
              <span className="text-[10px] font-mono text-[#667085]">STAGE 01</span>
              <div className="text-xs font-bold text-[#111827] mt-1">AI Recommendation</div>
              <div className="text-[11px] text-[#667085] mt-0.5">Scored matching thesis</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
              <span className="text-[10px] font-mono text-[#667085]">STAGE 02</span>
              <div className="text-xs font-bold text-[#111827] mt-1">Founder Review</div>
              <div className="text-[11px] text-[#667085] mt-0.5">Inspect draft & fit</div>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
              <span className="text-[10px] font-mono text-[#7C3AED]">STAGE 03</span>
              <div className="text-xs font-bold text-[#7C3AED] mt-1">Founder Approval</div>
              <div className="text-[11px] text-purple-700 mt-0.5">Strict supervisory gate</div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] font-mono text-emerald-700">STAGE 04</span>
              <div className="text-xs font-bold text-emerald-800 mt-1">Outreach Preparation</div>
              <div className="text-[11px] text-emerald-700 mt-0.5">Scheduled dispatch</div>
            </div>
          </div>
        </div>

        {/* 3 Principles Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {principles.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                className="p-7 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#2563EB]/40 transition-all duration-300 flex flex-col justify-between shadow-subtle hover:shadow-card"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] flex items-center justify-center text-[#2563EB] shadow-subtle">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#2563EB] bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#111827] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm font-semibold text-[#111827]/90 mb-3">
                    {item.description}
                  </p>
                  <p className="text-xs text-[#667085] leading-relaxed">
                    {item.explanation}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E5E7EB]/80 flex items-center gap-2 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Enforced by policy guardrails</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Interactive Founder Approval Queue Simulation Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto p-5 sm:p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-elevated"
        >
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${approvalStatus === 'approved' ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
              <span className="text-xs font-bold text-[#111827] uppercase tracking-wider">
                Founder Approval Queue Simulation
              </span>
            </div>
            <span className="text-xs text-[#667085]">
              {approvalStatus === 'approved' ? (
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Action Approved
                </span>
              ) : approvalStatus === 'modified' ? (
                <span className="text-blue-600 font-semibold">Modification Requested</span>
              ) : (
                'Requires Founder Consent'
              )}
            </span>
          </div>

          <div className="space-y-3">
            <div className="text-xs text-[#667085]">
              <strong className="text-[#111827]">Target Dispatch:</strong> Send tailored introductory briefing to <span className="font-semibold text-[#2563EB]">Sarah Lin (Partner, Horizon Ventures)</span>
            </div>
            
            <div className="p-3 rounded-lg bg-[#F7F8FA] border border-[#E5E7EB] text-xs font-mono text-[#111827] space-y-1">
              <div className="text-[#667085]">Subject: Nexus Cognitive: Autonomous AI Multi-Agent orchestration ($2.5M Seed)</div>
              <div className="text-[#667085] pt-1">
                Hi Sarah, noticed Horizon's recent thesis on agent reliability in DevTools...
              </div>
            </div>

            {/* Dynamic Status Feedback */}
            <AnimatePresence>
              {approvalStatus === 'approved' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Outreach authorized by founder. Dispatched through verified mailer tool.</span>
                  </div>
                  <button
                    onClick={() => setApprovalStatus('pending')}
                    className="text-xs font-semibold underline text-emerald-700 hover:text-emerald-900"
                  >
                    Reset
                  </button>
                </motion.div>
              )}
              {approvalStatus === 'modified' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-blue-600" />
                    <span>Revision instructions routed back to Outreach Agent.</span>
                  </div>
                  <button
                    onClick={() => setApprovalStatus('pending')}
                    className="text-xs font-semibold underline text-blue-700 hover:text-blue-900"
                  >
                    Reset
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {approvalStatus === 'pending' && (
              <div className="flex items-center justify-end gap-3 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => setApprovalStatus('modified')}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#667085] hover:text-[#111827] border border-[#E5E7EB] hover:bg-[#F7F8FA] transition-colors"
                >
                  Modify Draft
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => setApprovalStatus('approved')}
                  className="px-4 py-1.5 rounded-lg text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors shadow-sm"
                >
                  Approve & Schedule
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
