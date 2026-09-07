import React, { useState } from 'react';
import {
  MessageSquareCode,
  ArrowRight,
  Bot,
  Filter,
  Radio,
  Clock,
  Layers,
  Sparkles
} from 'lucide-react';
import { AgentMessage, AIEmployee } from '../types';

interface ActivityProps {
  messages: AgentMessage[];
  employees: AIEmployee[];
  onSelectEmployee: (emp: AIEmployee) => void;
}

export const AgentActivityView: React.FC<ActivityProps> = ({
  messages,
  employees,
  onSelectEmployee
}) => {
  const [selectedAgentFilter, setSelectedAgentFilter] = useState('ALL');

  const filteredMessages = messages.filter(m => {
    if (selectedAgentFilter === 'ALL') return true;
    return (
      m.fromEmployeeCode === selectedAgentFilter ||
      m.toEmployeeCode === selectedAgentFilter
    );
  });

  const getMessageTypeBadge = (type: string) => {
    switch (type) {
      case 'TASK_DELEGATION':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">DELEGATION</span>;
      case 'METRIC_ALERT':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">ALERT</span>;
      case 'APPROVAL_REQUIRED':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider bg-rose-500/15 text-rose-300 border border-rose-500/30">GATE REQUIRED</span>;
      case 'HANDOFF':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">HANDOFF</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider bg-slate-800/80 text-slate-300 border border-slate-700">{type}</span>;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <MessageSquareCode className="w-6 h-6 text-indigo-400" />
          <span>Agent-to-Agent Collaboration Bus</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Live inter-agent communication stream. Observe how ATLAS coordinates AI employees, delegates tasks, and resolves handoffs.
        </p>
      </div>

      {/* Filter by agent */}
      <div className="flex items-center gap-2 overflow-x-auto p-1.5 rounded-2xl bg-slate-900/40 border border-slate-800/50 text-xs w-fit backdrop-blur-sm shadow-sm">
        <button
          onClick={() => setSelectedAgentFilter('ALL')}
          className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
            selectedAgentFilter === 'ALL'
              ? 'bg-indigo-600 text-white font-semibold shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All Activity ({messages.length})
        </button>
        {employees.map(emp => (
          <button
            key={emp.id}
            onClick={() => setSelectedAgentFilter(emp.codeName)}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all shrink-0 ${
              selectedAgentFilter === emp.codeName
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {emp.codeName}
          </button>
        ))}
      </div>

      {/* Message stream */}
      <div className="space-y-4">
        {filteredMessages.map(msg => {
          const senderEmp = employees.find(e => e.id === msg.fromEmployeeId);
          const receiverEmp = employees.find(e => e.id === msg.toEmployeeId);

          return (
            <div
              key={msg.id}
              className="p-5 sm:p-6 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-3 hover:border-slate-700/60 transition-all text-xs backdrop-blur-sm shadow-sm"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  {getMessageTypeBadge(msg.type)}

                  {/* Sender */}
                  <div
                    onClick={() => senderEmp && onSelectEmployee(senderEmp)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950/80 border border-slate-800 font-bold font-mono text-slate-200 cursor-pointer hover:text-indigo-300 hover:border-indigo-500/40 transition-colors"
                  >
                    <span>{msg.fromEmployeeCode}</span>
                  </div>

                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />

                  {/* Receiver */}
                  <div
                    onClick={() => receiverEmp && onSelectEmployee(receiverEmp)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950/80 border border-slate-800 font-bold font-mono text-slate-200 cursor-pointer hover:text-indigo-300 hover:border-indigo-500/40 transition-colors"
                  >
                    <span>{msg.toEmployeeCode}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-mono">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              <p className="text-slate-300 leading-relaxed bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/70">
                {msg.content}
              </p>

              {msg.payload && Object.keys(msg.payload).length > 0 && (
                <div className="text-[11px] text-slate-400 flex items-center gap-2 font-mono">
                  <span className="text-slate-500">Payload:</span>
                  <span className="truncate max-w-xl text-slate-300">{JSON.stringify(msg.payload)}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
