import React, { useState } from 'react';
import {
  X,
  Bot,
  ShieldAlert,
  CheckCircle2,
  Clock,
  MessageSquare,
  Cpu,
  BrainCircuit,
  Radio,
  Send,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { AIEmployee, Task, ApprovalRequest, AIMemoryItem } from '../types';

interface EmployeeWorkspaceModalProps {
  employee: AIEmployee | null;
  tasks: Task[];
  approvals: ApprovalRequest[];
  memories: AIMemoryItem[];
  onClose: () => void;
  onSendChat: (agentId: string, msg: string) => Promise<string>;
}

export const EmployeeWorkspaceModal: React.FC<EmployeeWorkspaceModalProps> = ({
  employee,
  tasks,
  approvals,
  memories,
  onClose,
  onSendChat
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'capabilities' | 'memory' | 'chat'>('overview');
  const [chatMessage, setChatMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatLog, setChatLog] = useState<{ sender: 'user' | 'agent'; text: string; time: string }[]>([
    {
      sender: 'agent',
      text: `Hello Founder. I am ${employee?.name || 'an AI Employee'}, ${employee?.title || ''}. Ready to provide intelligence, analyze business context from CONNECT, or execute authorized tasks.`,
      time: 'Just now'
    }
  ]);

  if (!employee) return null;

  const empTasks = tasks.filter(t => t.assignedEmployeeId === employee.id);
  const activeEmpTasks = empTasks.filter(t => t.status === 'in_progress' || t.status === 'awaiting_approval');
  const completedEmpTasks = empTasks.filter(t => t.status === 'completed');
  const empApprovals = approvals.filter(a => a.requestingEmployeeId === employee.id);
  const empMemories = memories.filter(m => m.employeeId === employee.id || m.tier === 'COMPANY');

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || isSending) return;

    const userText = chatMessage.trim();
    setChatMessage('');
    setChatLog(prev => [...prev, { sender: 'user', text: userText, time: 'Just now' }]);

    try {
      setIsSending(true);
      const reply = await onSendChat(employee.id, userText);
      setChatLog(prev => [...prev, { sender: 'agent', text: reply, time: 'Just now' }]);
    } catch (err) {
      setChatLog(prev => [
        ...prev,
        { sender: 'agent', text: 'Error connecting to agent service contract.', time: 'Just now' }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-950/95 border border-slate-800/80 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden backdrop-blur-xl">
        {/* Workspace Top Header */}
        <div className="p-6 border-b border-slate-800/80 bg-slate-950/90 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={employee.avatar}
              alt={employee.name}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-700/80 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {employee.codeName}
                </h2>
                <span className="text-xs text-slate-400">({employee.name})</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono ${
                    employee.status === 'working'
                      ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                      : employee.status === 'active'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {employee.status}
                </span>
              </div>
              <p className="text-xs text-indigo-400 font-medium mt-0.5">{employee.title}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{employee.department} • Team: {employee.team}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 py-3 bg-slate-950/60 border-b border-slate-800/60 text-xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
              activeTab === 'overview'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Overview & KPIs
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
              activeTab === 'tasks'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Tasks ({empTasks.length})
          </button>
          <button
            onClick={() => setActiveTab('capabilities')}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
              activeTab === 'capabilities'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            CONNECT Permissions
          </button>
          <button
            onClick={() => setActiveTab('memory')}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
              activeTab === 'memory'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Memory & Context
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'chat'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'text-indigo-400 hover:text-indigo-300'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Consult {employee.codeName}</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Mission */}
              <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/70 space-y-1.5">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  Agent Mandate & Mission
                </div>
                <p className="text-slate-200 text-sm leading-relaxed">{employee.mission}</p>
              </div>

              {/* Workload & KPIs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/70">
                  <div className="text-slate-500 text-[10px] font-semibold uppercase">Current Workload</div>
                  <div className="text-xl font-bold font-mono text-indigo-400 mt-1">{employee.currentWorkload}%</div>
                  <div className="w-full bg-slate-800 rounded-full h-1 mt-2 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full"
                      style={{ width: `${employee.currentWorkload}%` }}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/70">
                  <div className="text-slate-500 text-[10px] font-semibold uppercase">Success Rate</div>
                  <div className="text-xl font-bold font-mono text-emerald-400 mt-1">{employee.successRate}%</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1">{employee.tasksCompleted} completed</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/70">
                  <div className="text-slate-500 text-[10px] font-semibold uppercase">Risk Authority</div>
                  <div className="text-xl font-bold font-mono text-amber-400 mt-1">{employee.riskLimit}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1">Permission: {employee.permissionLevel}</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/70">
                  <div className="text-slate-500 text-[10px] font-semibold uppercase">Approval Precision</div>
                  <div className="text-xl font-bold font-mono text-cyan-400 mt-1">{employee.approvalRate}%</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1">Sign-off efficiency</div>
                </div>
              </div>

              {/* Responsibilities & Skills */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/70 space-y-2">
                  <div className="font-semibold text-slate-300 text-xs">Primary Responsibilities</div>
                  <ul className="space-y-1.5 text-slate-400">
                    {employee.responsibilities.map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-indigo-400 font-bold">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/70 space-y-2">
                  <div className="font-semibold text-slate-300 text-xs">Target KPIs & Skills</div>
                  <div className="space-y-2.5">
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Active KPIs:</div>
                      <div className="flex flex-wrap gap-1.5 mt-1 font-mono">
                        {employee.kpis.map((k, i) => (
                          <span key={i} className="px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-[11px]">
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Core Skills:</div>
                      <div className="flex flex-wrap gap-1.5 mt-1 font-mono">
                        {employee.skills.map((s, i) => (
                          <span key={i} className="px-2.5 py-0.5 rounded-full bg-indigo-950/40 border border-indigo-800/40 text-indigo-300 text-[11px]">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-200">
                Tasks Assigned to {employee.codeName} ({empTasks.length})
              </h3>
              {empTasks.length === 0 ? (
                <div className="p-6 text-center text-slate-500 bg-slate-900/40 rounded-2xl border border-slate-800">
                  No active or historical tasks assigned yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {empTasks.map(t => (
                    <div
                      key={t.id}
                      className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-xs">{t.title}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold font-mono uppercase tracking-wider ${
                            t.status === 'completed'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : t.status === 'awaiting_approval'
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs">{t.description}</p>
                      {t.deliverables && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-1 text-[11px] text-slate-500 font-mono">
                          <span className="text-slate-400">Deliverables:</span>
                          {t.deliverables.map((d, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
                              {d}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CAPABILITIES TAB */}
          {activeTab === 'capabilities' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
                <div className="font-bold text-slate-200">Allowed CONNECT/Core Capabilities</div>
                <div className="flex flex-wrap gap-2">
                  {employee.allowedCapabilities.map((cap, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-xl bg-emerald-950/40 text-emerald-400 border border-emerald-800/50 font-mono text-[11px]">
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
                <div className="font-bold text-slate-200">Restricted / Prohibited Capabilities</div>
                <div className="flex flex-wrap gap-2">
                  {employee.restrictedCapabilities.map((cap, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-xl bg-rose-950/40 text-rose-400 border border-rose-800/50 font-mono text-[11px]">
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MEMORY TAB */}
          {activeTab === 'memory' && (
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-200">Agent Context & Recall Memory</h3>
              {empMemories.map(mem => (
                <div key={mem.id} className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{mem.title}</span>
                    <span className="text-[10px] text-indigo-400 font-mono uppercase font-semibold">{mem.tier} MEMORY</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed">{mem.summary}</p>
                </div>
              ))}
            </div>
          )}

          {/* CHAT TAB */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[380px] rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
              {/* Chat messages */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {chatLog.map((c, i) => (
                  <div
                    key={i}
                    className={`flex ${c.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                        c.sender === 'user'
                          ? 'bg-indigo-600 text-white rounded-br-none shadow-sm'
                          : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                      }`}
                    >
                      <div className="font-semibold text-[10px] mb-1 opacity-75">
                        {c.sender === 'user' ? 'Founder' : employee.codeName}
                      </div>
                      <div>{c.text}</div>
                    </div>
                  </div>
                ))}
                {isSending && (
                  <div className="flex justify-start">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-xs text-slate-400 flex items-center gap-2">
                      <Radio className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                      <span>{employee.codeName} is analyzing CONNECT telemetry...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendChat} className="p-3 bg-slate-900/90 border-t border-slate-800 flex gap-2">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={e => setChatMessage(e.target.value)}
                  placeholder={`Ask ${employee.codeName} for advice, status, or analysis...`}
                  disabled={isSending}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={isSending || !chatMessage.trim()}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold flex items-center gap-1.5 shadow-xl shadow-indigo-600/20 active:scale-[0.98] transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
