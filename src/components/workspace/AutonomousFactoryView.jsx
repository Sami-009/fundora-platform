import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Play, Check, X, ShieldCheck, Plus, Activity, AlertCircle } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export const AutonomousFactoryView = () => {
  const { activeStartupId } = useAuth();
  const [data, setData] = useState({ aiProvider: null, agents: [], tasks: [], approvals: [], auditLogs: [] });
  const [loading, setLoading] = useState(true);
  const [runningWorkflow, setRunningWorkflow] = useState(false);
  const [goal, setGoal] = useState('Discover top compatible investors and draft personalized outreach');
  const [editingApproval, setEditingApproval] = useState({});
  const [newAgent, setNewAgent] = useState({ name: '', agent_type: '', role_description: '', allowed_tools: 'search_investors_tool' });
  const [showRegister, setShowRegister] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    try {
      const q = activeStartupId ? `?startupId=${activeStartupId}` : '';
      const res = await api.get(`/agents/overview${q}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [activeStartupId]);

  const toggleAgentStatus = async (agent) => {
    try {
      const next = agent.status === 'active' ? 'paused' : 'active';
      await api.patch(`/agents/definitions/${agent.id}`, { status: next });
      await loadOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRegisterAgent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/agents/definitions', {
        startupId: activeStartupId,
        name: newAgent.name,
        agent_type: newAgent.agent_type,
        role_description: newAgent.role_description,
        allowed_tools: newAgent.allowed_tools.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setShowRegister(false);
      setNewAgent({ name: '', agent_type: '', role_description: '', allowed_tools: 'search_investors_tool' });
      await loadOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRunWorkflow = async () => {
    setRunningWorkflow(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.post('/agents/workflow/run', { startupId: activeStartupId, goal });
      setFeedback(res.task?.result_summary || 'Workflow executed.');
      await loadOverview();
    } catch (err) {
      setError(err.message);
    } finally {
      setRunningWorkflow(false);
    }
  };

  const handleDecision = async (approval, decision) => {
    setError('');
    try {
      const edited = editingApproval[approval.id] || {};
      await api.post(`/agents/approvals/${approval.id}/decision`, {
        decision,
        subject: edited.subject ?? approval.subject,
        draftContent: edited.draft_content ?? approval.draft_content,
      });
      setFeedback(
        decision === 'approve'
          ? 'Founder approved outreach! Executed and logged in CRM timeline.'
          : 'Outreach draft rejected at supervisory gate.'
      );
      await loadOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const pendingApprovals = (data.approvals || []).filter((a) => a.status === 'pending');

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight">Autonomous Fundraising Factory</h1>
          <p className="text-sm text-[#667085]">
            Multi-agent orchestration with controlled tool access, founder approval gates, and audit logging.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-white border border-[#E5E7EB] text-[11px] font-mono text-[#667085]">
            Runtime: <strong className="text-[#111827]">{data.aiProvider?.activeProvider || 'local-harness-engine'}</strong>
          </div>
          <button
            type="button"
            onClick={() => setShowRegister(!showRegister)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-[#E5E7EB] text-[#111827]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Agent</span>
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
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">{feedback}</div>
      )}

      {/* Register Custom Agent */}
      {showRegister && (
        <form onSubmit={handleRegisterAgent} className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-card space-y-3 text-xs">
          <div className="font-bold text-[#111827]">Register Specialized Agent</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required placeholder="Agent Name" value={newAgent.name} onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })} className="px-3 py-2 rounded-xl border border-[#E5E7EB]" />
            <input required placeholder="Agent Key (e.g. diligence_bot)" value={newAgent.agent_type} onChange={(e) => setNewAgent({ ...newAgent, agent_type: e.target.value })} className="px-3 py-2 rounded-xl border border-[#E5E7EB]" />
            <input required placeholder="Allowed Tools (comma separated)" value={newAgent.allowed_tools} onChange={(e) => setNewAgent({ ...newAgent, allowed_tools: e.target.value })} className="px-3 py-2 rounded-xl border border-[#E5E7EB]" />
          </div>
          <input placeholder="Role description" value={newAgent.role_description} onChange={(e) => setNewAgent({ ...newAgent, role_description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB]" />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#111827] text-white font-semibold">Save Agent</button>
        </form>
      )}

      {/* Orchestration Trigger Bar */}
      <div className="p-5 rounded-2xl bg-[#111827] text-white shadow-elevated flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 space-y-1">
          <div className="text-[11px] font-mono text-purple-300 uppercase">Workflow Orchestrator</div>
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white focus:outline-none focus:border-blue-400"
          />
        </div>
        <button
          type="button"
          disabled={runningWorkflow}
          onClick={handleRunWorkflow}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] hover:bg-blue-500 text-white disabled:opacity-50 shrink-0"
        >
          <Play className="w-4 h-4" />
          <span>{runningWorkflow ? 'Executing Agents...' : 'Run Coordinated Workflow'}</span>
        </button>
      </div>

      {/* Registered Agents */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(data.agents || []).map((agent) => (
          <div key={agent.id} className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#2563EB]" />
                <span className="text-sm font-bold text-[#111827]">{agent.name}</span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${agent.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                  {agent.status}
                </span>
              </div>
              <p className="text-xs text-[#667085]">{agent.role_description}</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {(agent.allowed_tools || []).map((tool) => (
                  <span key={tool} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F7F8FA] border border-[#E5E7EB] text-[#667085]">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleAgentStatus(agent)}
              className={`w-11 h-6 rounded-full p-1 transition-colors shrink-0 ${agent.status === 'active' ? 'bg-[#2563EB]' : 'bg-gray-300'}`}
              title="Toggle agent active/paused"
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${agent.status === 'active' ? 'translate-x-5' : ''}`} />
            </button>
          </div>
        ))}
      </div>

      {/* Human-in-the-Loop Founder Approval Queue */}
      <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#7C3AED]" />
            <h2 className="text-base font-bold text-[#111827]">
              Founder Approval Queue ({pendingApprovals.length} Pending)
            </h2>
          </div>
          <span className="text-[11px] text-[#667085]">External outreach never sends without explicit sign-off</span>
        </div>

        {(data.approvals || []).length === 0 ? (
          <p className="text-xs text-[#667085]">No approval requests queued yet.</p>
        ) : (
          <div className="space-y-4">
            {data.approvals.map((app) => {
              const isPending = app.status === 'pending';
              const edited = editingApproval[app.id] || {};
              return (
                <div key={app.id} className={`p-4 rounded-2xl border space-y-3 text-xs ${isPending ? 'bg-purple-50/40 border-purple-200' : 'bg-[#F7F8FA] border-[#E5E7EB]'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#111827]">To: {app.investor_name} ({app.investor_firm})</span>
                      <div className="text-[11px] text-[#667085]">{app.rationale}</div>
                    </div>
                    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                      isPending ? 'bg-purple-100 text-[#7C3AED]' : app.status === 'executed' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {app.status}
                    </span>
                  </div>

                  {isPending ? (
                    <>
                      <input
                        value={edited.subject ?? app.subject}
                        onChange={(e) => setEditingApproval({ ...editingApproval, [app.id]: { ...edited, subject: e.target.value } })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] font-semibold"
                      />
                      <textarea
                        rows={4}
                        value={edited.draft_content ?? app.draft_content}
                        onChange={(e) => setEditingApproval({ ...editingApproval, [app.id]: { ...edited, draft_content: e.target.value } })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] leading-relaxed"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleDecision(app, 'reject')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 font-semibold hover:bg-rose-50"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDecision(app, 'approve')}
                          className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8]"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve &amp; Record Outreach
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="p-3 rounded-xl bg-white border border-[#E5E7EB] text-[#667085] whitespace-pre-wrap">
                      <strong className="text-[#111827] block mb-1">{app.subject}</strong>
                      {app.draft_content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Audit Log */}
      <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#111827]">
          <Activity className="w-4 h-4 text-[#2563EB]" />
          <span>Controlled Tool Audit Trail ({data.auditLogs?.length || 0})</span>
        </div>
        <div className="overflow-x-auto max-h-64">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[#667085]">
                <th className="py-2 pr-3">Agent</th>
                <th className="py-2 pr-3">Tool</th>
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">Provider</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Time</th>
              </tr>
            </thead>
            <tbody>
              {(data.auditLogs || []).map((log) => (
                <tr key={log.id} className="border-b border-[#E5E7EB]/60">
                  <td className="py-2 pr-3 font-semibold text-[#111827]">{log.agent_name}</td>
                  <td className="py-2 pr-3 font-mono text-[11px] text-[#2563EB]">{log.tool_name}</td>
                  <td className="py-2 pr-3 text-[#667085]">{log.action}</td>
                  <td className="py-2 pr-3 font-mono text-[10px]">{log.provider}</td>
                  <td className="py-2 pr-3">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F7F8FA] border border-[#E5E7EB]">
                      {log.status}
                    </span>
                  </td>
                  <td className="py-2 text-[11px] text-[#667085]">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};
