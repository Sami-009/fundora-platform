import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Search, Download, Trash2, Sparkles } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export const DataRoomView = () => {
  const { activeStartupId } = useAuth();
  const [docs, setDocs] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [uploadForm, setUploadForm] = useState({ title: '', category: 'Pitch Deck', accessLevel: 'Gated / NDA', file: null });
  const [uploading, setUploading] = useState(false);
  const [qaQuestion, setQaQuestion] = useState('');
  const [qaResult, setQaResult] = useState(null);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');

  const loadDocs = async () => {
    try {
      const params = new URLSearchParams();
      if (activeStartupId) params.set('startupId', activeStartupId);
      if (categoryFilter !== 'All') params.set('category', categoryFilter);
      if (search.trim()) params.set('search', search.trim());
      const data = await api.get(`/dataroom?${params.toString()}`);
      setDocs(data.documents || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadDocs();
  }, [activeStartupId, categoryFilter]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) return;
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      if (activeStartupId) fd.append('startupId', activeStartupId);
      fd.append('title', uploadForm.title || uploadForm.file.name);
      fd.append('category', uploadForm.category);
      fd.append('accessLevel', uploadForm.accessLevel);
      fd.append('file', uploadForm.file);
      await api.post('/dataroom/upload', fd);
      setUploadForm({ title: '', category: 'Pitch Deck', accessLevel: 'Gated / NDA', file: null });
      await loadDocs();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!qaQuestion.trim()) return;
    setAsking(true);
    setError('');
    try {
      const res = await api.post('/dataroom/qa', { startupId: activeStartupId, question: qaQuestion });
      setQaResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setAsking(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const blob = await api.download(`/dataroom/${doc.id}/download`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.file_name;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/dataroom/${id}`);
      await loadDocs();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] tracking-tight">DataRoom AI</h1>
        <p className="text-sm text-[#667085]">
          Encrypted fundraising vault with real file uploads, auto-summaries, and document-cited AI Q&amp;A.
        </p>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Form */}
        <form onSubmit={handleUpload} className="lg:col-span-4 p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-3 h-fit">
          <h2 className="text-sm font-bold text-[#111827]">Upload Document</h2>
          <input
            type="text"
            placeholder="Document title (optional)"
            value={uploadForm.title}
            onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5E7EB]"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={uploadForm.category}
              onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
              className="px-2.5 py-2 text-xs rounded-xl border border-[#E5E7EB] bg-white"
            >
              {['Pitch Deck', 'Financials', 'Cap Table', 'Legal & IP', 'Metrics'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={uploadForm.accessLevel}
              onChange={(e) => setUploadForm({ ...uploadForm, accessLevel: e.target.value })}
              className="px-2.5 py-2 text-xs rounded-xl border border-[#E5E7EB] bg-white"
            >
              {['Gated / NDA', 'Public Link', 'Founder Only'].map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <label className="block p-4 border-2 border-dashed border-[#E5E7EB] rounded-xl text-center cursor-pointer bg-[#F7F8FA] hover:border-[#2563EB]">
            <Upload className="w-5 h-5 text-[#2563EB] mx-auto mb-1" />
            <span className="text-xs font-medium text-[#111827] block truncate">
              {uploadForm.file ? uploadForm.file.name : 'Choose PDF, TXT, CSV, XLSX, DOCX'}
            </span>
            <input
              type="file"
              required
              accept=".pdf,.txt,.md,.csv,.json,.doc,.docx,.xlsx"
              className="hidden"
              onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })}
            />
          </label>
          <button
            type="submit"
            disabled={uploading || !uploadForm.file}
            className="w-full py-2 rounded-xl text-xs font-semibold text-white bg-[#111827] hover:bg-[#1f2937] disabled:opacity-50"
          >
            {uploading ? 'Indexing & Summarizing...' : 'Upload to DataRoom'}
          </button>
        </form>

        {/* Right: Document Q&A + Document Grid */}
        <div className="lg:col-span-8 space-y-5">
          {/* AI Q&A */}
          <form onSubmit={handleAsk} className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#111827]">
              <Sparkles className="w-4 h-4 text-[#7C3AED]" />
              <span>DataRoom AI Q&amp;A</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={qaQuestion}
                onChange={(e) => setQaQuestion(e.target.value)}
                placeholder="Ask a diligence question across your uploaded documents..."
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]"
              />
              <button
                type="submit"
                disabled={asking}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                {asking ? 'Searching...' : 'Ask AI'}
              </button>
            </div>
            {qaResult && (
              <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-xs space-y-2">
                <p className="text-[#111827] leading-relaxed">{qaResult.answer}</p>
                {qaResult.references?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {qaResult.references.map((r) => (
                      <span key={r.id} className="text-[10px] px-2 py-0.5 rounded bg-white border border-purple-200 text-[#7C3AED] font-mono">
                        Source: {r.fileName}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </form>

          {/* Search & Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadDocs()}
                placeholder="Search filenames or extracted text..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white border border-[#E5E7EB]"
              />
            </div>
            {['All', 'Pitch Deck', 'Financials', 'Cap Table', 'Legal & IP'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                  categoryFilter === cat ? 'bg-[#111827] text-white' : 'bg-white border border-[#E5E7EB] text-[#667085]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Documents List */}
          {docs.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-[#E5E7EB] text-center text-xs text-[#667085]">
              No documents found in DataRoom. Upload a pitch deck, cap table, or financial summary to index it.
            </div>
          ) : (
            <div className="space-y-3">
              {docs.map((doc) => (
                <div key={doc.id} className="p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#111827]">{doc.title}</div>
                        <div className="text-[11px] text-[#667085]">
                          {doc.category} • {Math.round(doc.file_size / 1024)} KB • {doc.access_level}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDownload(doc)}
                        className="p-1.5 rounded-lg text-[#667085] hover:text-[#2563EB] hover:bg-blue-50"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id)}
                        className="p-1.5 rounded-lg text-[#667085] hover:text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {doc.summary && (
                    <p className="text-[11px] text-[#667085] bg-[#F7F8FA] p-2.5 rounded-xl border border-[#E5E7EB]/60">
                      {doc.summary}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
