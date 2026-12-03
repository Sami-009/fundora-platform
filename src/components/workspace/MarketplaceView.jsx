import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Store, Search, CheckCircle2, Send, Check, X } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export const MarketplaceView = () => {
  const { user, activeStartupId } = useAuth();
  const [tab, setTab] = useState('investors'); // 'investors' | 'startups' | 'requests'
  const [data, setData] = useState({ startups: [], investors: [], connections: [] });
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMarketplace = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (search.trim()) q.set('search', search.trim());
      if (stage !== 'All') q.set('stage', stage);
      const res = await api.get(`/marketplace?${q.toString()}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarketplace();
  }, [stage]);

  const sendConnection = async (target) => {
    setError('');
    try {
      await api.post('/marketplace/connect', {
        startupId: target.type === 'startup' ? target.id : activeStartupId || undefined,
        investorId: target.type === 'investor' ? target.id : undefined,
        direction: target.type === 'investor' ? 'startup_to_investor' : 'investor_to_startup',
        message: `Connection request from ${user?.name || 'Fundora member'}.`,
      });
      await loadMarketplace();
    } catch (err) {
      setError(err.message);
    }
  };

  const respondConnection = async (id, status) => {
    try {
      await api.patch(`/marketplace/connections/${id}`, { status });
      await loadMarketplace();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight">Fundraising Marketplace</h1>
          <p className="text-sm text-[#667085]">Discover startups, venture partners, and manage direct connection requests.</p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E5E7EB]">
          {[
            { id: 'investors', label: `Investors (${data.investors.length})` },
            { id: 'startups', label: `Startups (${data.startups.length})` },
            { id: 'requests', label: `Requests (${data.connections.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === t.id ? 'bg-[#111827] text-white' : 'text-[#667085] hover:text-[#111827]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>}

      {tab !== 'requests' && (
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-white border border-[#E5E7EB]">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadMarketplace()}
              placeholder="Search startups or investors..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]"
            />
          </div>
          <select value={stage} onChange={(e) => setStage(e.target.value)} className="px-3 py-1.5 text-xs rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
            {['All', 'Seed', 'Series A', 'Series B'].map((st) => (
              <option key={st} value={st}>Stage: {st}</option>
            ))}
          </select>
          <button type="button" onClick={loadMarketplace} className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white">
            Filter
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => <div key={i} className="h-48 bg-white rounded-2xl border border-[#E5E7EB] animate-pulse" />)}
        </div>
      ) : tab === 'investors' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {data.investors.map((inv) => {
            const existing = data.connections.find((c) => c.investor_id === inv.id);
            return (
              <div key={inv.id} className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-[#2563EB] font-bold">
                      {inv.investor_type}
                    </span>
                    <span className="text-[10px] text-emerald-600 flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-[#111827]">{inv.name}</h2>
                  <div className="text-xs text-[#667085] mb-2">{inv.firm} • {inv.geography}</div>
                  <p className="text-[11px] text-[#667085] line-clamp-2 mb-2">{inv.thesis}</p>
                  <div className="text-[11px] font-semibold text-[#111827]">
                    Check: ${Math.round(inv.min_check / 1000)}K–${(inv.max_check / 1000000).toFixed(1)}M
                  </div>
                </div>
                <button
                  type="button"
                  disabled={Boolean(existing)}
                  onClick={() => sendConnection({ type: 'investor', id: inv.id })}
                  className={`w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    existing
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-[#111827] text-white hover:bg-[#1f2937]'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{existing ? `Request ${existing.status}` : 'Connect'}</span>
                </button>
              </div>
            );
          })}
        </div>
      ) : tab === 'startups' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {data.startups.map((st) => (
            <div key={st.id} className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-50 text-[#7C3AED] font-bold">
                    {st.stage}
                  </span>
                  <span className="text-[10px] text-[#667085]">{st.industry}</span>
                </div>
                <h2 className="text-sm font-bold text-[#111827]">{st.name}</h2>
                <p className="text-xs text-[#667085] mt-1">{st.tagline}</p>
                <div className="text-[11px] font-semibold text-[#2563EB] mt-2">
                  Raising ${(Number(st.target_raise) / 1000000).toFixed(1)}M • {st.geography}
                </div>
              </div>
              <button
                type="button"
                onClick={() => sendConnection({ type: 'startup', id: st.id })}
                className="w-full py-2 rounded-xl text-xs font-semibold bg-[#111827] text-white hover:bg-[#1f2937]"
              >
                Request Intro
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {data.connections.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-[#E5E7EB] text-center text-xs text-[#667085]">
              No marketplace connection requests yet.
            </div>
          ) : (
            data.connections.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-white border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-[#111827]">
                    {c.startup_name || 'Startup'} &harr; {c.investor_firm || c.investor_name || 'Investor'}
                  </div>
                  <div className="text-[#667085]">{c.message}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-1 rounded bg-[#F7F8FA] border border-[#E5E7EB]">
                    {c.status}
                  </span>
                  {c.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => respondConnection(c.id, 'accepted')}
                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => respondConnection(c.id, 'declined')}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </motion.div>
  );
};
