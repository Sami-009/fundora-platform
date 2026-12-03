import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  Search,
  Scale,
  Send,
  Bot,
  Activity,
  Cpu,
  Terminal,
} from 'lucide-react';

export const AIAgentsSection = () => {
  const [selectedAgent, setSelectedAgent] = useState(0);

  const agents = [
    {
      name: 'Investor Research Agent',
      role: 'Portfolio & Thesis Scraper',
      icon: Search,
      description:
        'Autonomously monitors VC announcements, partner departures, fresh fund closes, and sector investment theses across global markets.',
      capabilities: ['Thesis Extraction', 'Fund Dry Powder Tracking', 'Co-investor Network Mapping'],
      color: 'border-blue-200 bg-blue-50/40 text-[#2563EB]',
      activeTask: 'Scanning 45 global AI seed funds for updated dry powder allocations',
      toolAccess: ['SEC Edgar API', 'Crunchbase Entity Extractor', 'Partner Blog RSS Parser'],
      confidence: '98.4%',
    },
    {
      name: 'Investor Matching Agent',
      role: 'Semantic Compatibility Engine',
      icon: Scale,
      description:
        'Calculates multidimensional compatibility between startup telemetry and partner preferences, providing clear rationale behind every match.',
      capabilities: ['Stage & Check Size Fit', 'Sub-sector Scoring', 'Anti-Portfolio Check'],
      color: 'border-purple-200 bg-purple-50/40 text-[#7C3AED]',
      activeTask: 'Vector embedding cross-check against 128 portfolio conflict exclusions',
      toolAccess: ['Vector Similarity Index', 'Cap Table Matrix', 'Cheque Sizing Model'],
      confidence: '96.2%',
    },
    {
      name: 'Outreach Agent',
      role: 'Personalized Pitch Synthesis',
      icon: Send,
      description:
        'Drafts tailored, non-generic email sequences and warm intro pitches rooted in specific portfolio overlaps and mutual references.',
      capabilities: ['Founder Voice Calibration', 'Angle Personalization', 'Approval Queue Formatting'],
      color: 'border-indigo-200 bg-indigo-50/40 text-indigo-600',
      activeTask: 'Formulating thesis-aligned intro for Horizon Ventures partner track',
      toolAccess: ['Outreach Template Sandbox', 'Tone Calibrator', 'Approval Queue Dispatcher'],
      confidence: '94.8%',
    },
    {
      name: 'Fundraising Copilot Agent',
      role: 'Strategic Deal Advisory',
      icon: Bot,
      description:
        'Answers founder inquiries, performs competitive teardowns, suggests negotiation talking points, and surfaces timely follow-up recommendations.',
      capabilities: ['Due Diligence Q&A', 'Valuation Benchmarking', 'Meeting Prep Briefs'],
      color: 'border-emerald-200 bg-emerald-50/40 text-emerald-600',
      activeTask: 'Compiling partner meeting briefing notes for upcoming Wednesday call',
      toolAccess: ['Institutional Valuation DB', 'Term Sheet Parser', 'DataRoom Indexer'],
      confidence: '97.1%',
    },
  ];

  const currentAgent = agents[selectedAgent];

  return (
    <section id="ai-agents" className="py-20 md:py-28 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center space-y-4 mb-16"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200 text-xs font-semibold uppercase tracking-wider shadow-subtle">
            <Cpu className="w-3.5 h-3.5" />
            <span>Deep Seek Harness • Agent Workforce Layer</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            Specialized AI Agents. One Connected Experience.
          </h2>
          <p className="text-base sm:text-lg text-[#667085]">
            Specialized AI agents work together to assist founders with different fundraising activities
            through controlled tools and coordinated workflows.
          </p>
        </motion.div>

        {/* Central Orchestration Visualization with Animated Flow */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7 }}
          className="mb-14 p-6 sm:p-8 rounded-3xl bg-[#F7F8FA] border border-[#E5E7EB] shadow-card relative overflow-hidden"
        >
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <div className="relative inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#111827] text-white text-xs font-semibold shadow-elevated">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-400" />
              </span>
              <BrainCircuit className="w-4 h-4 text-purple-400" />
              <span>Deep Seek Harness (DSH) Orchestration Layer</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-[#111827]">
              Unified Multi-Agent Coordination Protocol
            </h3>
            <p className="text-xs sm:text-sm text-[#667085] max-w-xl mx-auto">
              Deep Seek Harness runtime coordinates specialized tasks across distinct sub-agents,
              maintaining a unified context graph without hallucinations or tool conflicts.
            </p>
          </div>

          {/* Interactive Flow Stages */}
          <div className="mt-8 pt-8 border-t border-[#E5E7EB] grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <motion.div whileHover={{ y: -2 }} className="p-3 rounded-xl bg-white border border-[#E5E7EB]/80 shadow-subtle">
              <div className="text-[11px] font-mono text-[#667085]">STEP 01</div>
              <div className="text-xs font-semibold text-[#111827] mt-1">Context Ingestion</div>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} className="p-3 rounded-xl bg-white border border-[#E5E7EB]/80 shadow-subtle">
              <div className="text-[11px] font-mono text-[#667085]">STEP 02</div>
              <div className="text-xs font-semibold text-[#111827] mt-1">Agent Dispatch</div>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} className="p-3 rounded-xl bg-white border border-[#E5E7EB]/80 shadow-subtle">
              <div className="text-[11px] font-mono text-[#667085]">STEP 03</div>
              <div className="text-xs font-semibold text-[#111827] mt-1">Synthesis & Review</div>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} className="p-3 rounded-xl bg-purple-50 border border-purple-200 shadow-subtle">
              <div className="text-[11px] font-mono text-[#7C3AED]">STEP 04</div>
              <div className="text-xs font-semibold text-[#7C3AED] mt-1">Founder Sign-off</div>
            </motion.div>
          </div>
        </motion.div>

        {/* Four Interactive Agent Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {agents.map((agent, idx) => {
            const Icon = agent.icon;
            const isSelected = selectedAgent === idx;

            return (
              <motion.div
                key={agent.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                onClick={() => setSelectedAgent(idx)}
                className={`group p-6 rounded-2xl cursor-pointer transition-all duration-300 flex flex-col justify-between border ${
                  isSelected
                    ? 'bg-white border-[#2563EB] shadow-elevated ring-2 ring-blue-500/15'
                    : 'bg-white border-[#E5E7EB] shadow-subtle hover:shadow-card hover:border-[#2563EB]/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shadow-subtle ${agent.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                          {agent.name}
                        </h4>
                        <span className="text-xs font-medium text-[#667085]">
                          {agent.role}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#F7F8FA] border border-[#E5E7EB] text-[#667085]">
                      DSH Node
                    </span>
                  </div>

                  <p className="text-sm text-[#667085] leading-relaxed mb-4">
                    {agent.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB]/80">
                  <div className="text-[11px] font-semibold text-[#111827] uppercase tracking-wider mb-2">
                    Key Agent Capabilities
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {agent.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-[#F7F8FA] text-[#667085] border border-[#E5E7EB]"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Live Agent Telemetry Console Inspector */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentAgent.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="p-5 rounded-2xl bg-[#111827] text-white border border-gray-800 shadow-elevated"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-gray-800 gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-mono text-gray-300">
                  AGENT RUNTIME TELEMETRY — {currentAgent.name.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="text-emerald-400 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" /> Online
                </span>
                <span className="text-gray-400">Confidence: {currentAgent.confidence}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="text-gray-400">
                <span className="text-purple-400">&gt; CURRENT ACTIVITY:</span> {currentAgent.activeTask}
              </div>
              <div className="text-gray-400 flex flex-wrap items-center gap-2 pt-1">
                <span className="text-blue-400">&gt; APPROVED TOOLS:</span>
                {currentAgent.toolAccess.map((tool) => (
                  <span key={tool} className="bg-gray-800 text-gray-300 px-2 py-0.5 rounded border border-gray-700">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Technical Architecture Disclaimer */}
        <div className="mt-8 text-center text-xs text-[#667085]">
          Important: Conceptual multi-agent visualization for our proposed FYP architecture. Agents operate within controlled programmatic tools under human oversight.
        </div>
      </div>
    </section>
  );
};
