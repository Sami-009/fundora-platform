import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Plus, Trash2, Save, Users, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const emptyForm = {
  name: '',
  tagline: '',
  industry: 'AI & SaaS',
  stage: 'Seed',
  geography: 'United States',
  target_raise: 2000000,
  committed_amount: 0,
  pre_money_valuation: 12000000,
  business_model: 'B2B SaaS',
  traction_summary: '',
  pitch_summary: '',
  website: '',
  is_public_marketplace: true,
};

export const StartupProfileView = () => {
  const { refreshSession, setActiveStartupId, activeStartupId } = useAuth();
  const [startups, setStartups] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [teamMember, setTeamMember] = useState({ name: '', role: '', bio: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const loadStartups = async (preferId = null) => {
    setLoading(true);
    try {
      const data = await api.get('/startups');
      const list = data.startups || [];
      setStartups(list);
      const target = list.find((s) => s.id === (preferId || activeStartupId)) || list[0];
      if (target) {
        setSelectedId(target.id);
        setForm({ ...emptyForm, ...target });
      } else {
        setSelectedId('new');
        setForm(emptyForm);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStartups();
  }, []);

  const selectStartup = (s) => {
    setSelectedId(s.id);
    setForm({ ...emptyForm, ...s });
    setActiveStartupId(s.id);
    setStatusMsg('');
    setError('');
  };

  const startNew = () => {
    setSelectedId('new');
    setForm(emptyForm);
    setStatusMsg('');
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setStatusMsg('');

    try {
      const payload = {
        ...form,
        target_raise: Number(form.target_raise),
        committed_amount: Number(form.committed_amount),
        pre_money_valuation: Number(form.pre_money_valuation),
      };

      let saved;
      if (selectedId === 'new') {
        const res = await api.post('/startups', payload);
        saved = res.startup;
        setStatusMsg('Startup profile created in PostgreSQL.');
      } else {
        const res = await api.put(`/startups/${selectedId}`, payload);
        saved = res.startup;
        setStatusMsg('Startup profile updated.');
      }

      await refreshSession();
      await loadStartups(saved.id);
      setActiveStartupId(saved.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/startups/${id}`);
      await refreshSession();
      await loadStartups();
      setStatusMsg('Startup profile deleted.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedId || selectedId === 'new') return;
    try {
      await api.post(`/startups/${selectedId}/team`, teamMember);
      setTeamMember({ name: '', role: '', bio: '' });
      await loadStartups(selectedId);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await api.delete(`/startups/${selectedId}/team/${memberId}`);
      await loadStartups(selectedId);
    } catch (err) {
      setError(err.message);
    }
  };

  const currentStartup = startups.find((s) => s.id === selectedId);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight">Startup Management</h1>
          <p className="text-sm text-[#667085]">Manage startup profiles, fundraising targets, and founding team records.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#111827] hover:bg-[#1f2937]"
        >
          <Plus className="w-4 h-4" />
          <span>New Startup Profile</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Startup Selector Column */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#667085]">Your Startups</div>
          {loading ? (
            <div className="h-32 bg-white rounded-2xl border border-[#E5E7EB] animate-pulse" />
          ) : startups.length === 0 ? (
            <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] text-xs text-[#667085]">
              No startup profiles yet. Fill out the form to create your first startup.
            </div>
          ) : (
            startups.map((s) => (
              <div
                key={s.id}
                onClick={() => selectStartup(s)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedId === s.id
                    ? 'bg-white border-[#2563EB] shadow-card ring-1 ring-blue-500/20'
                    : 'bg-white border-[#E5E7EB] hover:border-[#2563EB]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#111827]">{s.name}</div>
                      <div className="text-[11px] text-[#667085]">
                        {s.stage} • {s.industry}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(s.id);
                    }}
                    className="p-1.5 rounded-lg text-[#667085] hover:text-rose-600 hover:bg-rose-50"
                    title="Delete startup"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#E5E7EB]/70 flex justify-between text-[11px] text-[#667085]">
                  <span>Target: ${(Number(s.target_raise) / 1000000).toFixed(2)}M</span>
                  <span>Raised: ${(Number(s.committed_amount) / 1000000).toFixed(2)}M</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Form + Team Column */}
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={handleSave} className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-4">
            <h2 className="text-sm font-bold text-[#111827]">
              {selectedId === 'new' ? 'Create Startup Profile' : 'Edit Startup Details'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Startup Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                  placeholder="Nexus Cognitive AI"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Tagline</label>
                <input
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                  placeholder="Autonomous capital intelligence infrastructure"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Industry *</label>
                <select
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB] bg-white"
                >
                  {['AI & SaaS', 'Fintech', 'DeepTech', 'Developer Tools', 'Enterprise AI', 'ClimateTech', 'Healthcare AI'].map((ind) => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Funding Stage *</label>
                <select
                  value={form.stage}
                  onChange={(e) => setForm({ ...form, stage: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB] bg-white"
                >
                  {['Seed', 'Series A', 'Series B'].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Geography</label>
                <input
                  value={form.geography}
                  onChange={(e) => setForm({ ...form, geography: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Business Model</label>
                <input
                  value={form.business_model}
                  onChange={(e) => setForm({ ...form, business_model: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Target Raise (USD)</label>
                <input
                  type="number"
                  min={0}
                  value={form.target_raise}
                  onChange={(e) => setForm({ ...form, target_raise: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Committed Amount (USD)</label>
                <input
                  type="number"
                  min={0}
                  value={form.committed_amount}
                  onChange={(e) => setForm({ ...form, committed_amount: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Pre-Money Valuation (USD)</label>
                <input
                  type="number"
                  min={0}
                  value={form.pre_money_valuation}
                  onChange={(e) => setForm({ ...form, pre_money_valuation: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Website</label>
                <input
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                  placeholder="https://..."
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Traction Summary</label>
              <textarea
                rows={2}
                value={form.traction_summary}
                onChange={(e) => setForm({ ...form, traction_summary: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                placeholder="MRR/ARR, growth rate, enterprise pilots, retention..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Pitch Narrative</label>
              <textarea
                rows={3}
                value={form.pitch_summary}
                onChange={(e) => setForm({ ...form, pitch_summary: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                placeholder="Core problem, solution architecture, and defensibility..."
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-xs text-[#667085] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.is_public_marketplace)}
                  onChange={(e) => setForm({ ...form, is_public_marketplace: e.target.checked })}
                  className="rounded accent-[#2563EB]"
                />
                <span>List startup in Fundraising Marketplace</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : selectedId === 'new' ? 'Create Startup' : 'Save Changes'}</span>
              </button>
            </div>
          </form>

          {/* Founding Team Section */}
          {currentStartup && selectedId !== 'new' && (
            <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-sm font-bold text-[#111827]">Founding Team ({currentStartup.team?.length || 0})</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(currentStartup.team || []).map((m) => (
                  <div key={m.id} className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-[#111827]">{m.name}</div>
                      <div className="text-[11px] font-medium text-[#2563EB]">{m.role}</div>
                      {m.bio && <p className="text-[11px] text-[#667085] mt-1">{m.bio}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(m.id)}
                      className="p-1 text-[#667085] hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddMember} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#E5E7EB]">
                <input
                  required
                  placeholder="Member name"
                  value={teamMember.name}
                  onChange={(e) => setTeamMember({ ...teamMember, name: e.target.value })}
                  className="px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                />
                <input
                  required
                  placeholder="Role (e.g. Co-Founder & CTO)"
                  value={teamMember.role}
                  onChange={(e) => setTeamMember({ ...teamMember, role: e.target.value })}
                  className="px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#111827] text-white hover:bg-[#1f2937]"
                >
                  Add Team Member
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
