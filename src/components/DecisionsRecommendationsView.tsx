import React, { useState } from 'react';
import {
  Lightbulb,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Filter,
  Layers,
  Sparkles
} from 'lucide-react';
import { DecisionRecord } from '../types';

interface DecisionsProps {
  decisions: DecisionRecord[];
  onNavigate: (view: string, id?: string) => void;
}

export const DecisionsRecommendationsView: React.FC<DecisionsProps> = ({
  decisions,
  onNavigate
}) => {
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const categories = ['ALL', 'GROWTH', 'INVENTORY', 'PRICING', 'OPERATIONS'];

  const filteredDecisions = decisions.filter(d => {
    if (selectedCategory === 'ALL') return true;
    return d.category === selectedCategory;
  });

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <Lightbulb className="w-6 h-6 text-amber-400" />
          <span>AI Decision Engine & Recommendations</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Synthesized intelligence from ATLAS and specialized AI employees. Grounded in mathematical telemetry from ADORBEE CONNECT.
        </p>
      </div>

      {/* Category filters */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/40 border border-slate-800/50 text-xs w-fit backdrop-blur-sm shadow-sm">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Decision Cards */}
      <div className="space-y-5">
        {filteredDecisions.map(dec => (
          <div
            key={dec.id}
            className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 hover:border-slate-700/60 transition-all space-y-4 shadow-sm backdrop-blur-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800/80 text-slate-300 border border-slate-700 font-mono">
                    {dec.category}
                  </span>
                  <span className="text-xs text-indigo-400 font-semibold font-mono">
                    Confidence: {dec.confidence}%
                  </span>
                  <span className="text-slate-600 text-xs">•</span>
                  <span className="text-xs text-slate-500 font-mono">
                    {new Date(dec.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-bold text-base text-white">{dec.title}</h3>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 ${
                  dec.approvalStatus === 'approved'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : dec.approvalStatus === 'pending'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {dec.approvalStatus}
              </span>
            </div>

            {/* Recommendation & Evidence */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  Synthesized Recommendation
                </div>
                <p className="text-slate-200 leading-relaxed">{dec.recommendation}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  CONNECT Telemetry Evidence
                </div>
                <ul className="space-y-1.5 text-slate-400">
                  {dec.evidence.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-cyan-400 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Expected impact & Action link */}
            <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
              <div className="text-emerald-400 font-medium flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>Impact: {dec.expectedImpact}</span>
              </div>

              {dec.linkedApprovalId && (
                <button
                  onClick={() => onNavigate('approvals', dec.linkedApprovalId)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 font-semibold transition-colors"
                >
                  <span>Review Associated Approval</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
