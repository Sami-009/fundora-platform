import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Layers,
  Users2,
  GitPullRequest,
  Clock,
  Sparkles,
  TrendingUp,
  ArrowRight,
  ShieldAlert,
  Activity,
  Cpu,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export const DashboardView = ({ onSelectModule }) => {
  const { activeStartupId } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = activeStartupId ? `?startupId=${activeStartupId}` : '';
    api
      .get(`/dashboard/summary${query}`)
      .then((data) => {
        if (active) {
          setSummary(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeStartupId]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-gray-200 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-[#E5E7EB]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 bg-white rounded-2xl border border-[#E5E7EB]" />
          <div className="lg:col-span-5 h-72 bg-white rounded-2xl border border-[#E5E7EB]" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
        Failed to load dashboard summary: {error}
      </div>
    );
  }

  const m = summary.metrics;
  const stats = [
    { label: 'Total Startups', value: m.totalStartups, sub: 'Platform ecosystem', icon: Layers, tone: 'text-blue-600 bg-blue-50' },
    { label: 'Total Investors', value: m.totalInvestors, sub: 'Indexed venture records', icon: Users2, tone: 'text-purple-600 bg-purple-50' },
    {
      label: 'Active Pipeline',
      value: m.activePipelineCount,
      sub: `$${(m.activePipelineValue / 1000000).toFixed(2)}M target capacity`,
      icon: GitPullRequest,
      tone: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Pending Follow-ups',
      value: m.pendingFollowUps,
      sub: `${m.pendingApprovals} AI approval(s) queued`,
      icon: Clock,
      tone: 'text-amber-600 bg-amber-50',
    },
  ];

  const stageLabelMap = {
    discovery: 'Discovery',
    outreach: 'Outreach',
    meeting: 'Meeting',
    diligence: 'Diligence',
    term_sheet: 'Term Sheet',
    closed: 'Closed',
    passed: 'Passed',
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight">Fundora Dashboard</h1>
          <p className="text-sm text-[#667085]">
            {summary.activeStartup
              ? `${summary.activeStartup.name} (${summary.activeStartup.stage} • ${summary.activeStartup.industry})`
              : 'Create a startup profile to activate live investor matching and CRM telemetry.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E5E7EB] text-[11px] font-mono text-[#667085]">
            <Cpu className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>{summary.aiProvider?.activeProvider}</span>
          </div>
          <button
            type="button"
            onClick={() => onSelectModule('matching')}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] shadow-sm transition-colors"
          >
            Run Investor Match AI
          </button>
        </div>
      </div>

      {/* 4 Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              whileHover={{ y: -2 }}
              className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle hover:shadow-card transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#667085]">{s.label}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${s.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-[#111827] tracking-tight">{s.value}</div>
              <div className="text-[11px] text-[#667085] mt-1">{s.sub}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Funding Progress + Pipeline Stage Distribution + AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Fundraising Progress Card */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-bold text-[#111827]">Fundraising Progress</h2>
                <p className="text-xs text-[#667085]">Committed capital vs target round allocation</p>
              </div>
              <span className="text-sm font-bold text-[#2563EB]">{m.fundingProgressPct}%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#F7F8FA] border border-[#E5E7EB] overflow-hidden mb-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${m.fundingProgressPct}%` }}
                transition={{ duration: 0.7 }}
                className="h-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#667085]">
              <span>Committed: <strong className="text-[#111827]">${(m.committedAmount / 1000000).toFixed(2)}M</strong></span>
              <span>Target: <strong className="text-[#111827]">${(m.targetRaise / 1000000).toFixed(2)}M</strong></span>
            </div>
          </div>

          {/* Pipeline Stage Visualization */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-[#111827]">Investor Pipeline Distribution</h2>
              <button
                type="button"
                onClick={() => onSelectModule('crm')}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Open Kanban &rarr;
              </button>
            </div>
            {summary.stageBreakdown.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#667085]">
                No deals in CRM yet. Approve matches in Investor Match AI to populate your pipeline.
              </div>
            ) : (
              <div className="space-y-3">
                {summary.stageBreakdown.map((item) => {
                  const maxCount = Math.max(...summary.stageBreakdown.map((x) => x.count), 1);
                  const widthPct = Math.round((item.count / maxCount) * 100);
                  return (
                    <div key={item.stage} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-[#111827]">{stageLabelMap[item.stage] || item.stage}</span>
                        <span className="text-[#667085]">
                          {item.count} deal(s) • ${(item.amount / 1000000).toFixed(2)}M
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#F7F8FA] overflow-hidden">
                        <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${widthPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Recommendations + Recent Activities */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Recommendations */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-[#7C3AED]" />
              <h2 className="text-sm font-bold text-[#111827]">AI Recommendations</h2>
            </div>
            <div className="space-y-3">
              {summary.recommendations.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onSelectModule(rec.targetTab)}
                  className="w-full text-left p-3.5 rounded-xl bg-[#F7F8FA] hover:bg-blue-50/70 border border-[#E5E7EB] hover:border-blue-200 transition-all group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#111827] group-hover:text-[#2563EB]">{rec.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#667085] group-hover:text-[#2563EB] shrink-0" />
                  </div>
                  <p className="text-[11px] text-[#667085] mt-1 line-clamp-2">{rec.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#111827]">Recent Activity</h2>
            </div>
            {summary.recentActivities.length === 0 ? (
              <p className="text-xs text-[#667085]">No CRM activities recorded yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {summary.recentActivities.map((act) => (
                  <div key={act.id} className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]/80 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-white border border-[#E5E7EB] text-[#2563EB]">
                        {act.activity_type.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-[#667085]">
                        {new Date(act.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="font-semibold text-[#111827]">{act.title}</div>
                    {act.investor_firm && <div className="text-[11px] text-[#667085] mt-0.5">{act.investor_firm}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
