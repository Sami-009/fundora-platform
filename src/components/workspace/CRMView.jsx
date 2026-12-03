import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GitPullRequest, Plus, MessageSquare, CheckCircle2, Trash2, Calendar, X } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const STAGES = [
  { id: 'discovery', label: 'Discovery' },
  { id: 'outreach', label: 'Outreach' },
  { id: 'meeting', label: 'Meeting' },
  { id: 'diligence', label: 'Diligence' },
  { id: 'term_sheet', label: 'Term Sheet' },
];

export const CRMView = () => {
  const { activeStartupId } = useAuth();
  const [deals, setDeals] = useState([]);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [activityForm, setActivityForm] = useState({ activityType: 'note', title: '', details: '', dueDate: '' });
  const [dragDealId, setDragDealId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDeals = async (keepSelectedId = null) => {
    setLoading(true);
    try {
      const q = activeStartupId ? `?startupId=${activeStartupId}` : '';
      const data = await api.get(`/crm/deals${q}`);
      const list = data.deals || [];
      setDeals(list);
      if (keepSelectedId) {
        setSelectedDeal(list.find((d) => d.id === keepSelectedId) || null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeals();
  }, [activeStartupId]);

  const moveStage = async (dealId, targetStage) => {
    try {
      await api.patch(`/crm/deals/${dealId}`, { stage: targetStage });
      await loadDeals(selectedDeal?.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteDeal = async (dealId) => {
    try {
      await api.delete(`/crm/deals/${dealId}`);
      if (selectedDeal?.id === dealId) setSelectedDeal(null);
      await loadDeals();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!selectedDeal) return;
    try {
      await api.post(`/crm/deals/${selectedDeal.id}/activities`, {
        ...activityForm,
        dueDate: activityForm.dueDate ? new Date(activityForm.dueDate).toISOString() : null,
      });
      setActivityForm({ activityType: 'note', title: '', details: '', dueDate: '' });
      await loadDeals(selectedDeal.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleActivityComplete = async (actId, current) => {
    try {
      await api.patch(`/crm/activities/${actId}`, { completed: !current });
      await loadDeals(selectedDeal?.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const totalPipeline = deals.reduce((s, d) => s + Number(d.target_amount || 0), 0);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight">Fundraising CRM</h1>
          <p className="text-sm text-[#667085]">
            Drag deals across stages, inspect investor timelines, and manage follow-up tasks.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E5E7EB] text-xs font-semibold text-[#111827]">
          <GitPullRequest className="w-4 h-4 text-[#2563EB]" />
          <span>{deals.length} Active Deals • ${(totalPipeline / 1000000).toFixed(2)}M Pipeline</span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {STAGES.map((st) => <div key={st.id} className="h-80 rounded-2xl bg-white border border-[#E5E7EB] animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {STAGES.map((stage, stageIdx) => {
            const colDeals = deals.filter((d) => d.stage === stage.id);
            return (
              <div
                key={stage.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragDealId) {
                    moveStage(dragDealId, stage.id);
                    setDragDealId(null);
                  }
                }}
                className="p-3 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle flex flex-col min-h-[420px]"
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E5E7EB]">
                  <span className="text-xs font-bold text-[#111827]">{stage.label}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F7F8FA] border border-[#E5E7EB] font-bold text-[#667085]">
                    {colDeals.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {colDeals.map((deal) => (
                    <div
                      key={deal.id}
                      draggable
                      onDragStart={() => setDragDealId(deal.id)}
                      onClick={() => setSelectedDeal(deal)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all text-xs ${
                        selectedDeal?.id === deal.id
                          ? 'bg-blue-50/40 border-[#2563EB] shadow-card'
                          : 'bg-[#F7F8FA] border-[#E5E7EB] hover:border-[#2563EB]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="font-bold text-[#111827] truncate">{deal.investor_firm}</span>
                        {deal.match_score && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            {deal.match_score}%
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#667085]">{deal.investor_name}</div>
                      <div className="font-semibold text-[#2563EB] mt-1">
                        ${Math.round(Number(deal.target_amount) / 1000)}K
                      </div>

                      <div className="mt-2 pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-[10px]">
                        <button
                          type="button"
                          disabled={stageIdx === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveStage(deal.id, STAGES[stageIdx - 1].id);
                          }}
                          className="text-[#667085] hover:text-[#111827] disabled:opacity-30"
                        >
                          &larr; Prev
                        </button>
                        <button
                          type="button"
                          disabled={stageIdx === STAGES.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveStage(deal.id, STAGES[stageIdx + 1].id);
                          }}
                          className="text-[#2563EB] font-semibold disabled:opacity-30"
                        >
                          Next &rarr;
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Deal Inspector */}
      {selectedDeal && (
        <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-card space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">
                {selectedDeal.investor_firm} — {selectedDeal.investor_name}
              </h2>
              <p className="text-xs text-[#667085]">
                Stage: <strong className="uppercase">{selectedDeal.stage}</strong> • Target Check: ${Number(selectedDeal.target_amount).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleDeleteDeal(selectedDeal.id)}
                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                title="Remove Deal"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => setSelectedDeal(null)} className="p-2 rounded-lg text-[#667085] hover:bg-[#F7F8FA]">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Add Note / Meeting / Follow-up Task */}
            <form onSubmit={handleAddActivity} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085]">Log Interaction or Follow-Up Task</h3>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={activityForm.activityType}
                  onChange={(e) => setActivityForm({ ...activityForm, activityType: e.target.value })}
                  className="px-3 py-2 text-xs rounded-xl border border-[#E5E7EB] bg-white"
                >
                  <option value="note">Note</option>
                  <option value="meeting">Meeting Note</option>
                  <option value="outreach">Outreach Logged</option>
                  <option value="follow_up">Follow-up Task</option>
                </select>
                <input
                  type="date"
                  value={activityForm.dueDate}
                  onChange={(e) => setActivityForm({ ...activityForm, dueDate: e.target.value })}
                  className="px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
                />
              </div>
              <input
                required
                placeholder="Summary title (e.g. Partner call scheduled)"
                value={activityForm.title}
                onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
              />
              <textarea
                rows={2}
                placeholder="Detailed meeting notes or action items..."
                value={activityForm.details}
                onChange={(e) => setActivityForm({ ...activityForm, details: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
              />
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8]">
                <Plus className="w-3.5 h-3.5" />
                <span>Add Timeline Entry</span>
              </button>
            </form>

            {/* Activity History */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085]">
                Interaction Timeline ({selectedDeal.activities?.length || 0})
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {(selectedDeal.activities || []).map((act) => (
                  <div key={act.id} className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] text-xs flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white border border-[#E5E7EB] text-[#2563EB]">
                          {act.activity_type}
                        </span>
                        <span className={`font-semibold ${act.completed ? 'line-through text-[#667085]' : 'text-[#111827]'}`}>
                          {act.title}
                        </span>
                      </div>
                      {act.details && <p className="text-[11px] text-[#667085] mt-1">{act.details}</p>}
                      {act.due_date && (
                        <div className="text-[10px] text-amber-700 mt-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Due: {new Date(act.due_date).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    {act.activity_type === 'follow_up' && (
                      <button
                        type="button"
                        onClick={() => toggleActivityComplete(act.id, act.completed)}
                        className={`p-1.5 rounded-lg border ${
                          act.completed ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-[#E5E7EB] text-[#667085]'
                        }`}
                        title="Toggle completion"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
