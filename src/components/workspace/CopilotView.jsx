import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, Plus, MessageSquare } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const SUGGESTED_PROMPTS = [
  'Suggest investor follow-ups for my active pipeline',
  'Draft an investor outreach email for my top match',
  'Analyze my round valuation and dilution',
  'What should I highlight in my pitch deck?',
];

export const CopilotView = () => {
  const { activeStartupId } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadConversations = async (preferId = null) => {
    setLoading(true);
    try {
      const q = activeStartupId ? `?startupId=${activeStartupId}` : '';
      const data = await api.get(`/copilot/conversations${q}`);
      const list = data.conversations || [];
      setConversations(list);
      if (preferId && list.some((c) => c.id === preferId)) {
        setActiveConvId(preferId);
      } else if (list[0]) {
        setActiveConvId(list[0].id);
      } else {
        setActiveConvId(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [activeStartupId]);

  const handleNewChat = async () => {
    try {
      const res = await api.post('/copilot/conversations', { startupId: activeStartupId });
      await loadConversations(res.conversation.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSend = async (textOverride = null) => {
    const message = (textOverride ?? input).trim();
    if (!message || sending) return;

    setSending(true);
    setError('');
    if (!textOverride) setInput('');

    try {
      const res = await api.post('/copilot/query', {
        conversationId: activeConvId || undefined,
        startupId: activeStartupId || undefined,
        message,
      });
      await loadConversations(res.conversationId);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const activeConv = conversations.find((c) => c.id === activeConvId) || null;
  const messages = activeConv?.messages || [];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[660px]">
        {/* Left History Sidebar */}
        <div className="lg:col-span-3 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle p-4 flex flex-col">
          <button
            type="button"
            onClick={handleNewChat}
            className="w-full mb-3 py-2 px-3 rounded-xl text-xs font-semibold text-white bg-[#111827] hover:bg-[#1f2937] flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Copilot Session</span>
          </button>

          <div className="text-[10px] font-bold uppercase tracking-wider text-[#667085] mb-2">History</div>
          <div className="flex-1 overflow-y-auto space-y-1.5">
            {loading ? (
              <div className="h-12 bg-[#F7F8FA] rounded-xl animate-pulse" />
            ) : conversations.length === 0 ? (
              <p className="text-xs text-[#667085] p-2">Ask a question to start a session.</p>
            ) : (
              conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveConvId(c.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2 transition-colors ${
                    activeConvId === c.id ? 'bg-blue-50 text-[#2563EB] font-semibold' : 'text-[#667085] hover:bg-[#F7F8FA]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{c.title}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Chat Window */}
        <div className="lg:col-span-9 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[#E5E7EB] bg-[#F7F8FA] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#7C3AED] text-white flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-[#111827]">Fundraising Copilot</h1>
                <div className="text-[11px] text-[#667085]">Context-aware startup &amp; investor intelligence</div>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-white border border-[#E5E7EB] text-[#667085]">
              PostgreSQL Persistent
            </span>
          </div>

          {error && <div className="m-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>}

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3">
                <Bot className="w-10 h-10 text-[#7C3AED]" />
                <div className="text-sm font-bold text-[#111827]">Ask Fundora Copilot</div>
                <p className="text-xs text-[#667085]">
                  Grounded in your live Startup Profile, CRM deals, DataRoom docs, and Investor directory.
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[82%] p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                      m.sender === 'user'
                        ? 'bg-[#111827] text-white'
                        : 'bg-[#F7F8FA] text-[#111827] border border-[#E5E7EB]'
                    }`}
                  >
                    {m.content}
                    {m.metadata?.provider && (
                      <div className="mt-1.5 text-[10px] font-mono text-[#667085]">
                        via {m.metadata.provider}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="flex justify-start">
                <div className="px-4 py-2.5 rounded-2xl bg-[#F7F8FA] border border-[#E5E7EB] text-xs text-[#667085] animate-pulse">
                  Analyzing startup &amp; CRM context...
                </div>
              </div>
            )}
          </div>

          <div className="px-4 py-2 border-t border-[#E5E7EB] flex flex-wrap gap-1.5 bg-white">
            {SUGGESTED_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-[#F7F8FA] hover:bg-blue-50 text-[#667085] hover:text-[#2563EB] border border-[#E5E7EB] transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="p-3 border-t border-[#E5E7EB] bg-[#F7F8FA] flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about investor research, outreach drafts, follow-ups, or round strategy..."
              className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] focus:outline-none focus:border-[#2563EB]"
            />
            <button
              type="button"
              disabled={sending}
              onClick={() => handleSend()}
              className="p-2.5 rounded-xl bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
