import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Sparkles, Check, AlertTriangle, HelpCircle, Trash2, FileText } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export const PitchPilotView = () => {
  const { activeStartupId } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [file, setFile] = useState(null);
  const [pitchText, setPitchText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalyses = async () => {
    setLoading(true);
    try {
      const q = activeStartupId ? `?startupId=${activeStartupId}` : '';
      const data = await api.get(`/pitch${q}`);
      setAnalyses(data.analyses || []);
      setSelected((data.analyses || [])[0] || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalyses();
  }, [activeStartupId]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setAnalyzing(true);
    setError('');
    try {
      const formData = new FormData();
      if (activeStartupId) formData.append('startupId', activeStartupId);
      if (file) formData.append('file', file);
      if (pitchText.trim()) formData.append('pitchText', pitchText.trim());

      const res = await api.post('/pitch/analyze', formData);
      setFile(null);
      setPitchText('');
      await loadAnalyses();
      setSelected(res.analysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/pitch/${id}`);
      await loadAnalyses();
    } catch (err) {
      setError(err.message);
    }
  };

  const score = selected?.readiness_score || 0;
  const cats = selected?.category_scores || {};

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] tracking-tight">Pitch Pilot</h1>
        <p className="text-sm text-[#667085]">
          Upload pitch documents or narrative drafts for AI-powered readiness scoring, gap detection, and pitch refinement.
        </p>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload & History */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleAnalyze} className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-4">
            <h2 className="text-sm font-bold text-[#111827]">Analyze Pitch Material</h2>

            <label className="block p-6 border-2 border-dashed border-[#E5E7EB] hover:border-[#2563EB] rounded-2xl bg-[#F7F8FA] text-center cursor-pointer transition-colors">
              <Upload className="w-7 h-7 text-[#2563EB] mx-auto mb-2" />
              <div className="text-xs font-semibold text-[#111827]">
                {file ? file.name : 'Click to attach PDF, TXT, MD, or DOCX'}
              </div>
              <div className="text-[11px] text-[#667085] mt-1">Max 10MB • Processed securely</div>
              <input
                type="file"
                accept=".pdf,.txt,.md,.doc,.docx"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Or Paste Pitch Narrative / Slide Copy
              </label>
              <textarea
                rows={4}
                value={pitchText}
                onChange={(e) => setPitchText(e.target.value)}
                placeholder="Paste executive summary, problem, market TAM, traction MRR, and use of funds..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
              />
            </div>

            <button
              type="submit"
              disabled={analyzing}
              className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {analyzing ? 'Running Pitch Pilot AI...' : 'Run Pitch Analysis'}
            </button>
          </form>

          {/* Previous Analyses */}
          <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085]">Saved Pitch Reports</h3>
            {loading ? (
              <div className="h-20 bg-[#F7F8FA] rounded-xl animate-pulse" />
            ) : analyses.length === 0 ? (
              <p className="text-xs text-[#667085]">No pitch analyses saved yet.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {analyses.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => setSelected(a)}
                    className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between text-xs ${
                      selected?.id === a.id ? 'bg-blue-50/50 border-[#2563EB]' : 'bg-[#F7F8FA] border-[#E5E7EB]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-[#2563EB] shrink-0" />
                      <div className="truncate">
                        <div className="font-semibold text-[#111827] truncate">{a.file_name}</div>
                        <div className="text-[10px] text-[#667085]">Score: {a.readiness_score}/100</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(a.id);
                      }}
                      className="p-1 text-[#667085] hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Diagnostic Output */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="p-10 rounded-2xl bg-white border border-[#E5E7EB] text-center text-xs text-[#667085]">
              Upload a pitch deck or paste your pitch summary to generate AI diagnostics and a refined investor narrative.
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">{selected.file_name}</h2>
                  <div className="text-[11px] text-[#667085]">Provider: {selected.ai_provider}</div>
                </div>
                <div className="px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold">
                  {score}/100 Readiness
                </div>
              </div>

              {/* Subscores */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {[
                  { label: 'Problem & Market', val: cats.problemMarket },
                  { label: 'Business Model', val: cats.businessModel },
                  { label: 'Traction & Team', val: cats.tractionTeam },
                  { label: 'Defensibility', val: cats.defensibility },
                ].map((c) => (
                  <div key={c.label} className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
                    <div className="text-[10px] text-[#667085]">{c.label}</div>
                    <div className="text-base font-bold text-[#111827] mt-0.5">{c.val ?? '-'}/100</div>
                  </div>
                ))}
              </div>

              {/* Strengths / Weaknesses / Missing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-2">
                  <div className="font-bold text-emerald-800 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Strengths
                  </div>
                  <ul className="space-y-1 text-[#111827]">
                    {(selected.strengths || []).map((s, idx) => <li key={idx}>• {s}</li>)}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-2">
                  <div className="font-bold text-amber-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> Weaknesses &amp; Gaps
                  </div>
                  <ul className="space-y-1 text-[#111827]">
                    {[...(selected.weaknesses || []), ...(selected.missing_info || [])].map((w, idx) => (
                      <li key={idx}>• {w}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Suggestions */}
              <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] text-xs space-y-2">
                <div className="font-bold text-[#111827] flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-[#2563EB]" /> Improvement Recommendations
                </div>
                <ul className="space-y-1 text-[#667085]">
                  {(selected.suggestions || []).map((sug, idx) => <li key={idx}>• {sug}</li>)}
                </ul>
              </div>

              {/* AI Generated Pitch */}
              <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-200 text-xs space-y-1.5">
                <div className="font-bold text-[#7C3AED] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> AI-Refined Executive Pitch
                </div>
                <p className="text-[#111827] leading-relaxed">{selected.generated_pitch}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
