import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users2,
  GitPullRequest,
  Mail,
  Presentation,
  FolderArchive,
  MessageSquareCode,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

export const FeaturesSection = () => {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Matching & Discovery', 'Workflow & CRM', 'Pitch & Diligence'];

  const features = [
    {
      icon: Users2,
      category: 'Matching & Discovery',
      title: 'AI Investor Matching',
      description:
        "Discover investors based on your startup's industry, funding stage, geography, and investment requirements.",
      tags: ['Multi-Parametric', 'Thesis Alignment'],
      accent: 'border-blue-100 hover:border-blue-300',
    },
    {
      icon: GitPullRequest,
      category: 'Workflow & CRM',
      title: 'Fundraising CRM',
      description:
        'Organize investor relationships, track conversations, and manage your fundraising pipeline.',
      tags: ['Pipeline Kanban', 'Follow-up Alerts'],
      accent: 'border-purple-100 hover:border-purple-300',
    },
    {
      icon: Mail,
      category: 'Workflow & CRM',
      title: 'AI Outreach Assistant',
      description:
        'Prepare personalized investor outreach drafts using startup-specific and investor-specific context.',
      tags: ['Hyper-Personalized', 'Founder Approved'],
      accent: 'border-indigo-100 hover:border-indigo-300',
    },
    {
      icon: Presentation,
      category: 'Pitch & Diligence',
      title: 'Pitch Pilot',
      description:
        'Analyze pitch materials and receive AI-assisted suggestions to improve your investor presentation.',
      tags: ['Slide Diagnostics', 'Thesis Review'],
      accent: 'border-emerald-100 hover:border-emerald-300',
    },
    {
      icon: FolderArchive,
      category: 'Pitch & Diligence',
      title: 'DataRoom AI',
      description:
        'Organize fundraising documents and explore document-based intelligent search and analysis.',
      tags: ['Encrypted Vault', 'Semantic Q&A'],
      accent: 'border-amber-100 hover:border-amber-300',
    },
    {
      icon: MessageSquareCode,
      category: 'Matching & Discovery',
      title: 'AI Fundraising Copilot',
      description:
        'Interact with an intelligent assistant to support fundraising research, preparation, and workflow activities.',
      tags: ['Contextual Memory', 'Real-Time Insights'],
      accent: 'border-rose-100 hover:border-rose-300',
    },
  ];

  const filteredFeatures =
    activeCategory === 'All'
      ? features
      : features.filter((f) => f.category === activeCategory);

  return (
    <section id="features" className="py-20 md:py-28 bg-[#F7F8FA] border-t border-[#E5E7EB] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center space-y-4 mb-12"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-200 text-xs font-semibold uppercase tracking-wider shadow-subtle">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
            Powerful Tools. One Intelligent Workspace.
          </h2>
          <p className="text-base sm:text-lg text-[#667085]">
            Engineered specifically for the demands of modern startup financing and investor relations.
          </p>

          {/* Interactive Filter Pills */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                  activeCategory === cat
                    ? 'text-white bg-[#111827] shadow-sm'
                    : 'text-[#667085] bg-white border border-[#E5E7EB] hover:text-[#111827] hover:border-[#111827]/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* 6 Feature Cards with Layout Animations */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence>
            {filteredFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  key={feat.title}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className={`group p-7 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle hover:shadow-elevated transition-all duration-300 flex flex-col justify-between ${feat.accent}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <motion.div
                        whileHover={{ scale: 1.08 }}
                        className="w-12 h-12 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center text-[#2563EB] transition-colors shadow-subtle"
                      >
                        <Icon className="w-6 h-6" />
                      </motion.div>
                      <span className="p-1.5 rounded-lg text-[#667085] opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowUpRight className="w-4 h-4 text-[#2563EB]" />
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#111827] mb-2 group-hover:text-[#2563EB] transition-colors">
                      {feat.title}
                    </h3>

                    <p className="text-sm text-[#667085] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#E5E7EB]/70 flex flex-wrap gap-2">
                    {feat.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F7F8FA] text-[#667085] border border-[#E5E7EB]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
