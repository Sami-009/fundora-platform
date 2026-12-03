import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  TrendingUp,
  Target,
  Clock,
  ShieldCheck,
  Bot,
  BarChart3,
  Building2,
  DollarSign,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';

export const HeroProductPreview = ({ onInteract }) => {
  const [selectedInvestor, setSelectedInvestor] = useState(0);

  const investorMatches = [
    {
      name: 'Horizon Ventures',
      score: 96,
      checkSize: '$1.5M - $3.0M',
      focus: 'AI Infrastructure',
      status: 'Outreach Ready',
      thesisMatch: 'Active Seed lead for autonomous developer tooling and workflow AI.',
    },
    {
      name: 'Vertex Capital',
      score: 91,
      checkSize: '$1.0M - $2.5M',
      focus: 'Enterprise SaaS',
      status: 'Targeted',
      thesisMatch: 'Prioritizes high capital efficiency and autonomous pipeline software.',
    },
    {
      name: 'Future Labs',
      score: 87,
      checkSize: '$750K - $2.0M',
      focus: 'Fintech & Systems',
      status: 'Screening',
      thesisMatch: 'Backing next-gen capital allocation engines and workflow platforms.',
    },
  ];

  const currentMatch = investorMatches[selectedInvestor];

  return (
    <div className="relative w-full max-w-2xl mx-auto lg:max-w-none">
      {/* Background ambient glow */}
      <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/15 via-indigo-500/10 to-purple-500/15 rounded-3xl blur-2xl opacity-60 -z-10 transform scale-95" />

      {/* Main Browser Window Frame */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-preview overflow-hidden transition-all duration-300 hover:shadow-2xl">
        {/* Browser Top Navigation Bar */}
        <div className="bg-[#F7F8FA] px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
            </div>
            <div className="ml-3 hidden sm:flex items-center gap-1.5 px-3 py-0.5 bg-white rounded-md border border-[#E5E7EB] text-xs font-mono text-[#667085] shadow-subtle">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>app.fundora.ai/workspace</span>
            </div>
          </div>

          {/* AI Activity Status Indicator */}
          <div className="flex items-center gap-2 text-xs font-medium text-[#111827] bg-white px-2.5 py-1 rounded-md border border-[#E5E7EB] shadow-subtle">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7C3AED]" />
            </span>
            <span className="text-[#667085]">AI Engine:</span>
            <span className="text-[#7C3AED] font-semibold">Active</span>
          </div>
        </div>

        {/* Dashboard Content Container */}
        <div className="p-4 sm:p-5 space-y-4 bg-white">
          {/* Startup Profile Summary Header */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] flex items-center justify-center text-white font-bold text-xs shadow-sm">
                NX
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-[#111827]">Nexus AI</h4>
                  <span className="px-1.5 py-0.2 text-[10px] font-semibold bg-white text-[#2563EB] rounded border border-blue-100">
                    Seed
                  </span>
                </div>
                <p className="text-[11px] text-[#667085] mt-0.5">
                  $2.5M Target • $1.4M Committed
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 flex items-center gap-1 shadow-subtle text-[11px]">
                <TrendingUp className="w-3 h-3" />
                56% Funded
              </span>
            </div>
          </div>

          {/* Fundraising Pipeline Mini Strip */}
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="p-1.5 rounded-lg bg-[#F7F8FA] border border-[#E5E7EB]">
              <div className="font-bold text-[#111827]">12</div>
              <div className="text-[10px] text-[#667085]">Identified</div>
            </div>
            <div className="p-1.5 rounded-lg bg-blue-50/70 border border-blue-100">
              <div className="font-bold text-[#2563EB]">6</div>
              <div className="text-[10px] text-blue-700">Outreach</div>
            </div>
            <div className="p-1.5 rounded-lg bg-purple-50/70 border border-purple-100">
              <div className="font-bold text-[#7C3AED]">4</div>
              <div className="text-[10px] text-purple-700">Meetings</div>
            </div>
            <div className="p-1.5 rounded-lg bg-emerald-50/70 border border-emerald-100">
              <div className="font-bold text-emerald-700">2</div>
              <div className="text-[10px] text-emerald-800">Term Sheet</div>
            </div>
          </div>

          {/* Compact Investor Match Cards */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#667085] uppercase tracking-wider text-[11px]">
                <Target className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Top Investor Matches</span>
              </div>
              <span className="text-[11px] text-[#2563EB] font-medium">Click to inspect</span>
            </div>

            {investorMatches.map((inv, idx) => {
              const isSelected = selectedInvestor === idx;
              return (
                <div
                  key={inv.name}
                  onClick={() => {
                    setSelectedInvestor(idx);
                    onInteract && onInteract(inv.name);
                  }}
                  className={`p-2.5 rounded-xl border transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'border-[#2563EB] bg-blue-50/30 shadow-card'
                      : 'border-[#E5E7EB] bg-white hover:border-[#2563EB]/40'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold text-xs ${isSelected ? 'text-[#2563EB]' : 'text-[#111827]'}`}>
                        {inv.name}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#F7F8FA] border text-[#667085]">
                        {inv.focus}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#667085]">
                      {inv.checkSize} • {inv.status}
                    </div>
                  </div>

                  {/* Score */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <span className="text-xs font-bold text-[#111827]">{inv.score}%</span>
                      <div className="w-12 h-1 bg-[#E5E7EB] rounded-full overflow-hidden mt-0.5">
                        <div
                          className="h-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
                          style={{ width: `${inv.score}%` }}
                        />
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#667085]" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick AI Inspector Pill */}
          <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-200/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
              <span className="text-[#111827] text-[11px] font-medium truncate">
                {currentMatch.name}: {currentMatch.thesisMatch}
              </span>
            </div>
            <span className="text-[10px] font-bold text-[#7C3AED] shrink-0">Awaiting Approval</span>
          </div>
        </div>
      </div>
    </div>
  );
};
