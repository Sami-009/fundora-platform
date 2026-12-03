import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Check, X, Plus, Search, Play, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export const InvestorMatchView = ({ onSelectModule }) => {
  const { activeStartupId } = useAuth();
  const [matches, setMatches] = useState([]);
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [runningMatch, setRunningMatch] = useState(false);
  const [filters, setFilters] = useState({ industry: 'All', stage: 'All', geography: 'All', search: '' });
  const [showAddInvestor, setShowAddInvestor] = useState(false);
  const [newInv, setNewInv] = useState({
    name: '',
    firm: '',
    industries: 'AI & SaaS',
    stages: 'Seed',
    geography: 'United States',
    min_check: 500000,
    max_check: 2000000,
    thesis: '',
  });
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const q = activeStartupId ? `?startupId=${activeStartupId}` : '';
      const [matchRes, invRes] = await Promise.all([
        api.get(`/investors/matches${q}`),
        api.get('/investors'),
      ]);
      setMatches(matchRes.matches || []);
      setInvestors(invRes.investors || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeStartupId]);

  const handleRunMatchAI = async () => {
    setRunningMatch(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.post('/investors/match/run', {
        startupId: activeStartupId,
        filters: {
          industry: filters.industry !== 'All' ? filters.industry : undefined,
          stage: filters.stage !== 'All' ? filters.stage : undefined,
          geography: filters.geography !== 'All' ? filters.geography : undefined,
        },
      });
      setMatches(res.matches || []);
      setFeedback(`Ranked ${res.matches?.length || 0} investors against ${res.startup.name} with explainable compatibility scores.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setRunningMatch(false);
    }
  };

  const handleApproveMatch = async (matchId) => {
    setError('');
    try {
      const res = await api.post(`/investors/matches/${matchId}/approve`, { queueOutreachDraft: true });
      setFeedback(res.message);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDismissMatch = async (matchId) => {
    try {
      await api.post(`/investors/matches/${matchId}/dismiss`, {});
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateInvestor = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/investors', {
        name: newInv.name,
        firm: newInv.firm,
        industries: newInv.industries.split(',').map((s) => s.trim()).filter(Boolean),
        stages: newInv.stages.split(',').map((s) => s.trim()).filter(Boolean),
        geography: newInv.geography,
        min_check: Number(newInv.min_check),
        max_check: Number(newInv.max_check),
        thesis: newInv.thesis,
      });
      setShowAddInvestor(false);
      setNewInv({
        name: '',
        firm: '',
        industries: 'AI & SaaS',
        stages: 'Seed',
        geography: 'United States',
        min_check: 500000,
        max_check: 2000000,
        thesis: '',
      });
      await loadData();
      setFeedback('Investor record saved to PostgreSQL.');
    } catch (err) {
      setError(err.message);
    }
  };

  const displayedMatches = matches.filter((m) => {
    if (m.status === 'dismissed') return false;
    const inv = m.investor;
    if (!inv) return false;
    if (filters.search) {
      const s = filters.search.toLowerCase();
      if (!`${inv.name} ${inv.firm} ${inv.thesis}`.toLowerCase().includes(s)) return false;
    }
    if (filters.industry !== 'All' && !(inv.industries || []).some((i) => i.toLowerCase().includes(filters.industry.toLowerCase()))) return false;
    if (filters.stage !== 'All' && !(inv.stages || []).includes(filters.stage)) return false;
    if (filters.geography !== 'All' && !inv.geography.toLowerCase().includes(filters.geography.toLowerCase()) && !inv.geography.toLowerCase().includes('global')) return false;
    return true;
  });

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight">Investor Match AI</h1>
          <p className="text-sm text-[#667085]">
            Multi-dimensional compatibility matching across industry, stage, geography, and check range.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddInvestor(!showAddInvestor)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#111827] bg-white border border-[#E5E7EB] hover:bg-[#F7F8FA]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Investor</span>
          </button>

          <button
            type="button"
            onClick={handleRunMatchAI}
            disabled={runningMatch}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 shadow-sm"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{runningMatch ? 'Scoring Compatibility...' : 'Run Investor Match AI'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {feedback}
          </span>
          <button type="button" onClick={() => onSelectModule('factory')} className="font-bold underline shrink-0">
            Review Approval Queue &rarr;
          </button>
        </div>
      )}

      {/* Optional Add Investor Drawer */}
      {showAddInvestor && (
        <form onSubmit={handleCreateInvestor} className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111827]">Create Investor Record</h2>
            <button type="button" onClick={() => setShowAddInvestor(false)} className="text-[#667085] hover:text-[#111827]">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input required placeholder="Partner Name" value={newInv.name} onChange={(e) => setNewInv({ ...newInv, name: e.target.value })} className="px-3 py-2 rounded-xl border border-[#E5E7EB]" />
            <input required placeholder="Venture Firm" value={newInv.firm} onChange={(e) => setNewInv({ ...newInv, firm: e.target.value })} className="px-3 py-2 rounded-xl border border-[#E5E7EB]" />
            <input placeholder="Geography (e.g. United States)" value={newInv.geography} onChange={(e) => setNewInv({ ...newInv, geography: e.target.value })} className="px-3 py-2 rounded-xl border border-[#E5E7EB]" />
            <input placeholder="Industries (comma separated)" value={newInv.industries} onChange={(e) => setNewInv({ ...newInv, industries: e.target.value })} className="px-3 py-2 rounded-xl border border-[#E5E7EB]" />
            <input placeholder="Stages (e.g. Seed, Series A)" value={newInv.stages} onChange={(e) => setNewInv({ ...newInv, stages: e.target.value })} className="px-3 py-2 rounded-xl border border-[#E5E7EB]" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Min Check" value={newInv.min_check} onChange={(e) => setNewInv({ ...newInv, min_check: e.target.value })} className="px-2 py-2 rounded-xl border border-[#E5E7EB]" />
              <input type="number" placeholder="Max Check" value={newInv.max_check} onChange={(e) => setNewInv({ ...newInv, max_check: e.target.value })} className="px-2 py-2 rounded-xl border border-[#E5E7EB]" />
            </div>
          </div>
          <textarea
            rows={2}
            placeholder="Investment thesis..."
            value={newInv.thesis}
            onChange={(e) => setNewInv({ ...newInv, thesis: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
          />
          <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#111827]">
            Save Investor
          </button>
        </form>
      )}

      {/* Filter Bar */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB] flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Search partner, firm, or thesis..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]"
          />
        </div>
        <select value={filters.industry} onChange={(e) => setFilters({ ...filters, industry: e.target.value })} className="px-3 py-1.5 text-xs rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
          {['All', 'AI & SaaS', 'Fintech', 'DeepTech', 'Developer Tools'].map((o) => <option key={o} value={o}>Industry: {o}</option>)}
        </select>
        <select value={filters.stage} onChange={(e) => setFilters({ ...filters, stage: e.target.value })} className="px-3 py-1.5 text-xs rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
          {['All', 'Seed', 'Series A', 'Series B'].map((o) => <option key={o} value={o}>Stage: {o}</option>)}
        </select>
        <select value={filters.geography} onChange={(e) => setFilters({ ...filters, geography: e.target.value })} className="px-3 py-1.5 text-xs rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
          {['All', 'United States', 'Europe', 'Global'].map((o) => <option key={o} value={o}>Geo: {o}</option>)}
        </select>
      </div>

      {/* Matches Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((i) => <div key={i} className="h-60 bg-white rounded-2xl border border-[#E5E7EB] animate-pulse" />)}
        </div>
      ) : displayedMatches.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white border border-[#E5E7EB] text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#2563EB] mx-auto" />
          <div className="text-sm font-bold text-[#111827]">No scored matches yet</div>
          <p className="text-xs text-[#667085] max-w-md mx-auto">
            Click &ldquo;Run Investor Match AI&rdquo; to evaluate all {investors.length} indexed investors against your active startup profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {displayedMatches.map((m) => {
            const inv = m.investor;
            const b = m.score_breakdown || {};
            const inCrm = m.status === 'in_crm';
            return (
              <div key={m.id} className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle hover:shadow-card transition-all flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h2 className="text-base font-bold text-[#111827]">{inv.name}</h2>
                      <div className="text-xs text-[#667085]">
                        {inv.firm} • {inv.geography}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      {m.match_score}% Match
                    </span>
                  </div>

                  {/* Explainable Factor Breakdown */}
                  <div className="grid grid-cols-4 gap-2 p-2.5 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]/80 text-center text-[10px] mb-3">
                    <div>
                      <div className="font-bold text-[#111827]">{b.industryScore ?? '-'}/35</div>
                      <div className="text-[#667085]">Industry</div>
                    </div>
                    <div>
                      <div className="font-bold text-[#111827]">{b.stageScore ?? '-'}/25</div>
                      <div className="text-[#667085]">Stage</div>
                    </div>
                    <div>
                      <div className="font-bold text-[#111827]">{b.checkScore ?? '-'}/25</div>
                      <div className="text-[#667085]">Check Fit</div>
                    </div>
                    <div>
                      <div className="font-bold text-[#111827]">{b.geoScore ?? '-'}/15</div>
                      <div className="text-[#667085]">Geo</div>
                    </div>
                  </div>

                  <p className="text-xs text-[#111827] leading-relaxed bg-blue-50/50 border border-blue-100 p-3 rounded-xl mb-3">
                    {m.explanation}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {(inv.industries || []).map((tag) => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded bg-[#F7F8FA] border border-[#E5E7EB] text-[#667085] font-medium">
                        {tag}
                      </span>
                    ))}
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-50 border border-purple-100 text-[#7C3AED] font-medium">
                      ${Math.round(inv.min_check / 1000)}K–${(inv.max_check / 1000000).toFixed(1)}M
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleDismissMatch(m.id)}
                    className="text-xs text-[#667085] hover:text-rose-600 px-2.5 py-1.5 rounded-lg"
                  >
                    Dismiss
                  </button>

                  {inCrm ? (
                    <button
                      type="button"
                      onClick={() => onSelectModule('crm')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>In CRM Pipeline</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleApproveMatch(m.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#111827] text-white hover:bg-[#1f2937]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve &amp; Queue Outreach</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
