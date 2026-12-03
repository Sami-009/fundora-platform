import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Share2, Building2, Users2, Landmark } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export const IntelligenceGraphView = () => {
  const { activeStartupId } = useAuth();
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const q = activeStartupId ? `?startupId=${activeStartupId}` : '';
    api
      .get(`/graph${q}`)
      .then((res) => {
        if (active) {
          setGraph({ nodes: res.nodes || [], edges: res.edges || [] });
          const primary = (res.nodes || []).find((n) => n.isPrimary) || (res.nodes || [])[0];
          setSelectedNodeId(primary?.id || null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeStartupId]);

  const positionedNodes = useMemo(() => {
    const visible = typeFilter === 'all' ? graph.nodes : graph.nodes.filter((n) => n.type === typeFilter);
    const startups = visible.filter((n) => n.type === 'startup');
    const investors = visible.filter((n) => n.type === 'investor');
    const orgs = visible.filter((n) => n.type === 'organization');

    const placed = [];
    startups.forEach((n, i) => {
      placed.push({ ...n, x: 130, y: 70 + i * Math.max(70, 240 / Math.max(startups.length, 1)) });
    });
    investors.forEach((n, i) => {
      placed.push({ ...n, x: 400, y: 45 + i * Math.max(45, 290 / Math.max(investors.length, 1)) });
    });
    orgs.forEach((n, i) => {
      placed.push({ ...n, x: 670, y: 55 + i * Math.max(48, 280 / Math.max(orgs.length, 1)) });
    });

    return placed;
  }, [graph.nodes, typeFilter]);

  const nodeMap = useMemo(() => {
    const map = {};
    positionedNodes.forEach((n) => {
      map[n.id] = n;
    });
    return map;
  }, [positionedNodes]);

  const selectedNode = nodeMap[selectedNodeId] || graph.nodes.find((n) => n.id === selectedNodeId);
  const connectedEdges = graph.edges.filter((e) => e.from === selectedNodeId || e.to === selectedNodeId);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight">Fundraising Intelligence Graph</h1>
          <p className="text-sm text-[#667085]">
            Live relationship map connecting startups, venture investors, firms, CRM deals, and match signals.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E5E7EB]">
          {[
            { id: 'all', label: 'All Entities' },
            { id: 'startup', label: 'Startups' },
            { id: 'investor', label: 'Investors' },
            { id: 'organization', label: 'Firms' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTypeFilter(f.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                typeFilter === f.id ? 'bg-[#111827] text-white' : 'text-[#667085]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle">
          {loading ? (
            <div className="h-96 bg-[#F7F8FA] rounded-xl animate-pulse" />
          ) : (
            <div className="w-full overflow-x-auto bg-[#F7F8FA] rounded-xl border border-[#E5E7EB]/80">
              <svg viewBox="0 0 800 380" className="w-full min-w-[640px] h-96">
                {/* Edges */}
                {graph.edges.map((edge, idx) => {
                  const a = nodeMap[edge.from];
                  const b = nodeMap[edge.to];
                  if (!a || !b) return null;
                  const highlighted = selectedNodeId === a.id || selectedNodeId === b.id;
                  return (
                    <g key={idx}>
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={highlighted ? '#2563EB' : '#CBD5E1'}
                        strokeWidth={highlighted ? 2.2 : 1.2}
                        strokeDasharray={edge.relation.startsWith('match:') ? '4 4' : undefined}
                      />
                    </g>
                  );
                })}

                {/* Nodes */}
                {positionedNodes.map((n) => {
                  const active = selectedNodeId === n.id;
                  const fill =
                    n.type === 'startup' ? '#2563EB' : n.type === 'investor' ? '#7C3AED' : '#059669';
                  return (
                    <g
                      key={n.id}
                      onClick={() => setSelectedNodeId(n.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={active ? 14 : 10}
                        fill={fill}
                        stroke={active ? '#111827' : '#ffffff'}
                        strokeWidth={active ? 3 : 2}
                      />
                      <text
                        x={n.x}
                        y={n.y + 23}
                        textAnchor="middle"
                        className="fill-[#111827] text-[10px] font-semibold select-none"
                      >
                        {n.label.slice(0, 22)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#667085] px-1">
            <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-[#2563EB]" /> Startups</span>
            <span className="flex items-center gap-1.5"><Users2 className="w-3.5 h-3.5 text-[#7C3AED]" /> Investors</span>
            <span className="flex items-center gap-1.5"><Landmark className="w-3.5 h-3.5 text-[#059669]" /> Venture Firms</span>
          </div>
        </div>

        {/* Node Inspector */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-subtle space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#667085]">
            <Share2 className="w-4 h-4 text-[#2563EB]" />
            <span>Entity Relationship Inspector</span>
          </div>

          {!selectedNode ? (
            <p className="text-xs text-[#667085]">Click any node in the graph to inspect connections.</p>
          ) : (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white border border-[#E5E7EB] text-[#2563EB]">
                  {selectedNode.type}
                </span>
                <div className="text-sm font-bold text-[#111827] mt-1.5">{selectedNode.label}</div>
                <div className="text-xs text-[#667085]">{selectedNode.subtitle}</div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#111827] mb-2">
                  Connected Edges ({connectedEdges.length})
                </div>
                <div className="space-y-1.5 max-h-60 overflow-y-auto">
                  {connectedEdges.map((e, i) => {
                    const otherId = e.from === selectedNodeId ? e.to : e.from;
                    const other = graph.nodes.find((x) => x.id === otherId);
                    return (
                      <div key={i} className="p-2.5 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]/80 text-xs flex items-center justify-between">
                        <span className="font-medium text-[#111827] truncate">{other?.label || otherId}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-[#E5E7EB] text-[#7C3AED]">
                          {e.relation}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
