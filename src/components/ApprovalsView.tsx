import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  FileCode2,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { ApprovalRequest } from '../types';

interface ApprovalsViewProps {
  approvals: ApprovalRequest[];
  onDecideApproval: (id: string, decision: 'approved' | 'rejected', notes?: string) => Promise<any>;
}

export const ApprovalsView: React.FC<ApprovalsViewProps> = ({
  approvals,
  onDecideApproval
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'decided'>('pending');
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRequest | null>(null);
  const [founderNotes, setFounderNotes] = useState('');
  const [decisionModalType, setDecisionModalType] = useState<'approve' | 'reject' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [expandedPayloadId, setExpandedPayloadId] = useState<string | null>(null);

  const filteredApprovals = approvals.filter(a => {
    if (filter === 'pending') return a.status === 'pending';
    if (filter === 'decided') return a.status !== 'pending';
    return true;
  });

  const handleDecisionSubmit = async () => {
    if (!selectedApproval || !decisionModalType || isProcessing) return;

    try {
      setIsProcessing(true);
      await onDecideApproval(
        selectedApproval.id,
        decisionModalType === 'approve' ? 'approved' : 'rejected',
        founderNotes
      );
      setDecisionModalType(null);
      setSelectedApproval(null);
      setFounderNotes('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const pendingCount = approvals.filter(a => a.status === 'pending').length;

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <span>Human Approval Governance Engine</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Zero autonomous execution of high-risk or financial operations. Founder sign-off is mandatory and recorded in the audit trail.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/40 border border-slate-800/50 text-xs backdrop-blur-sm">
          <button
            onClick={() => setFilter('pending')}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
              filter === 'pending'
                ? 'bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            onClick={() => setFilter('decided')}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
              filter === 'decided'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Decided History
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
              filter === 'all'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({approvals.length})
          </button>
        </div>
      </div>

      {/* Approvals List */}
      <div className="space-y-5">
        {filteredApprovals.length === 0 ? (
          <div className="p-14 text-center rounded-3xl bg-slate-900/30 border border-slate-800/50 text-xs text-slate-500 space-y-3 backdrop-blur-sm">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <div className="text-sm font-semibold text-slate-200">No Approvals in This Queue</div>
            <p className="text-slate-500 max-w-sm mx-auto">Autonomous agents have no pending high-risk requests.</p>
          </div>
        ) : (
          filteredApprovals.map(appr => {
            const isPending = appr.status === 'pending';
            const isExpanded = expandedPayloadId === appr.id;

            return (
              <div
                key={appr.id}
                className={`p-6 sm:p-7 rounded-3xl bg-slate-900/40 border transition-all space-y-4 backdrop-blur-sm ${
                  isPending
                    ? 'border-amber-500/40 hover:border-amber-500/60 shadow-lg shadow-amber-500/5'
                    : 'border-slate-800/50'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          appr.riskLevel === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {appr.riskLevel} RISK TIER
                      </span>
                      <span className="text-xs text-slate-400">
                        Requested by <strong className="text-slate-200 font-mono">{appr.requestingEmployeeName}</strong>
                      </span>
                      <span className="text-slate-600 text-xs">•</span>
                      <span className="text-xs text-slate-500 font-mono">
                        {new Date(appr.requestedAt).toLocaleString()}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-white">{appr.title}</h3>
                  </div>

                  {/* Status Badge or Decision Buttons */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    {isPending ? (
                      <>
                        <button
                          onClick={() => {
                            setSelectedApproval(appr);
                            setDecisionModalType('reject');
                          }}
                          className="px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors border border-slate-700/50"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => {
                            setSelectedApproval(appr);
                            setDecisionModalType('approve');
                          }}
                          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xl shadow-emerald-600/20 transition-all active:scale-[0.98]"
                        >
                          Authorize Action
                        </button>
                      </>
                    ) : (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          appr.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}
                      >
                        {appr.status}
                      </span>
                    )}
                  </div>
                </div>

                {/* Description & Rationale */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-1.5">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                      What Will Happen
                    </div>
                    <p className="text-slate-300 leading-relaxed">{appr.description}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-1.5">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                      Rationale & Justification
                    </div>
                    <p className="text-slate-300 leading-relaxed">{appr.rationale}</p>
                  </div>
                </div>

                {/* Expected impact bar */}
                <div className="p-3.5 rounded-2xl bg-indigo-950/20 border border-indigo-900/30 flex items-center justify-between text-xs backdrop-blur-sm">
                  <div className="text-emerald-400 font-medium">
                    Expected Business Impact: {appr.expectedImpact}
                  </div>
                  <button
                    onClick={() => setExpandedPayloadId(isExpanded ? null : appr.id)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 font-medium transition-colors"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>{isExpanded ? 'Hide Payload' : 'Inspect Raw Payload'}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Raw Payload Preview */}
                {isExpanded && (
                  <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto shadow-inner">
                    <pre>{JSON.stringify(appr.payload, null, 2)}</pre>
                  </div>
                )}

                {/* Founder Notes if already decided */}
                {!isPending && appr.founderNotes && (
                  <div className="pt-2 border-t border-slate-800/60 text-xs text-slate-400 flex items-center gap-2">
                    <span className="font-semibold text-slate-300">Founder Decision Notes:</span>
                    <span>{appr.founderNotes}</span>
                    <span className="text-slate-500 text-[10px] font-mono">
                      ({new Date(appr.reviewedAt || '').toLocaleString()})
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Decision Modal */}
      {decisionModalType && selectedApproval && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-950/95 border border-slate-800 rounded-3xl max-w-lg w-full p-7 shadow-2xl space-y-5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                {decisionModalType === 'approve' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400" />
                )}
                <span>
                  {decisionModalType === 'approve' ? 'Confirm Action Authorization' : 'Reject Autonomous Request'}
                </span>
              </h3>
              <button
                onClick={() => setDecisionModalType(null)}
                className="text-slate-400 hover:text-slate-200 text-xs"
              >
                Cancel
              </button>
            </div>

            <div>
              <div className="font-bold text-slate-200 text-sm">{selectedApproval.title}</div>
              <p className="text-slate-400 mt-1 leading-relaxed">{selectedApproval.description}</p>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">
                Founder Notes (Logged into Immutable Audit Trail)
              </label>
              <textarea
                value={founderNotes}
                onChange={e => setFounderNotes(e.target.value)}
                placeholder={
                  decisionModalType === 'approve'
                    ? 'Authorized for execution under current quarterly budget.'
                    : 'Rejected due to alternative strategic prioritization.'
                }
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDecisionModalType(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-medium hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDecisionSubmit}
                disabled={isProcessing}
                className={`px-5 py-2 rounded-xl text-white font-semibold transition-all active:scale-[0.98] ${
                  decisionModalType === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-xl shadow-emerald-600/20'
                    : 'bg-rose-600 hover:bg-rose-500 shadow-xl shadow-rose-600/20'
                }`}
              >
                {isProcessing
                  ? 'Recording...'
                  : decisionModalType === 'approve'
                  ? 'Authorize & Resume Task'
                  : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
