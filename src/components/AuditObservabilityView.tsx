import React, { useState } from 'react';
import {
  FileText,
  Search,
  Filter,
  ShieldCheck,
  Clock,
  ChevronDown,
  ChevronUp,
  Radio,
  FileCode2
} from 'lucide-react';
import { AuditLogEntry } from '../types';

interface AuditProps {
  logs: AuditLogEntry[];
}

export const AuditObservabilityView: React.FC<AuditProps> = ({ logs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState('ALL');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const actionTypes = [
    'ALL',
    'FOUNDER_DIRECTIVE_RECEIVED',
    'EXECUTIVE_PLAN_DEPLOYED',
    'APPROVAL_DECISION',
    'TASK_STATUS_TRANSITION',
    'CONNECT_CAPABILITY_DISPATCH',
    'WORKFLOW_TRIGGERED'
  ];

  const filteredLogs = logs.filter(log => {
    const matchesAction = filterAction === 'ALL' || log.action === filterAction;
    const matchesSearch =
      log.actorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesAction && matchesSearch;
  });

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <FileText className="w-6 h-6 text-indigo-400" />
          <span>Immutable Audit Log & Observability</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Cryptographically grounded audit log tracking all AI employee delegations, human approval decisions, and CONNECT capability requests.
        </p>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800/50 text-xs backdrop-blur-sm shadow-sm">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search audit trail..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {actionTypes.map(act => (
            <button
              key={act}
              onClick={() => setFilterAction(act)}
              className={`px-3 py-1.5 rounded-xl font-medium transition-all shrink-0 text-[11px] ${
                filterAction === act
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {act === 'ALL' ? 'All Logs' : act.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table / List */}
      <div className="space-y-3">
        {filteredLogs.map(log => {
          const isExpanded = expandedLogId === log.id;

          return (
            <div
              key={log.id}
              className="p-4 sm:p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 hover:border-slate-700/60 transition-all text-xs space-y-3 backdrop-blur-sm shadow-sm"
            >
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-950/90 text-indigo-300 border border-slate-800">
                    {log.action}
                  </span>
                  <span className="text-white font-semibold">{log.actorName}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-300 text-xs">{log.details}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-500 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>

                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <button
                      onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                      className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded JSON details */}
              {isExpanded && log.metadata && (
                <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto shadow-inner">
                  <pre>{JSON.stringify(log.metadata, null, 2)}</pre>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
