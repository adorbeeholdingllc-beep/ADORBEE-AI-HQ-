import React, { useState } from 'react';
import {
  Bot,
  Mic,
  Sparkles,
  GitPullRequest,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Send,
  Layers,
  Cpu,
  BrainCircuit,
  Radio,
  FileText
} from 'lucide-react';
import { AIEmployee, Task, CompanyGoal, ApprovalRequest, DecisionRecord } from '../types';

interface AtlasCeoViewProps {
  atlas: AIEmployee;
  employees: AIEmployee[];
  goals: CompanyGoal[];
  tasks: Task[];
  approvals: ApprovalRequest[];
  decisions: DecisionRecord[];
  onSendCommand: (cmd: string) => Promise<any>;
  onNavigate: (view: string, id?: string) => void;
}

export const AtlasCeoView: React.FC<AtlasCeoViewProps> = ({
  atlas,
  employees,
  goals,
  tasks,
  approvals,
  decisions,
  onSendCommand,
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState<'orchestration' | 'delegation' | 'decisions' | 'rules'>('orchestration');
  const [directiveInput, setDirectiveInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [decompositionResult, setDecompositionResult] = useState<any | null>(null);

  const handleDecompose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directiveInput.trim() || isProcessing) return;

    try {
      setIsProcessing(true);
      const res = await onSendCommand(directiveInput);
      setDecompositionResult(res.plan);
      setDirectiveInput('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const atlasTasks = tasks.filter(t => t.assignedEmployeeId === atlas.id || t.assignedEmployeeId === 'emp-atlas');
  const pendingApprovals = approvals.filter(a => a.status === 'pending');

  return (
    <div className="space-y-8 pb-12">
      {/* ATLAS Header Profile Card with Sleek Interface aesthetic */}
      <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-sm relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div className="relative">
              <img
                src={atlas.avatar}
                alt="ATLAS AI CEO"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border border-slate-700 shadow-xl"
              />
              <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-slate-900"></span>
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-white text-2xl font-semibold tracking-tight">
                  ATLAS AI CEO
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  Chief Orchestrator
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1.5 max-w-xl leading-relaxed">
                Central intelligence layer of ADORBEE AI HQ. Decomposes Founder directives into measurable sub-goals, coordinates specialized AI employees, verifies CONNECT capability contracts, and respects governance gates.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('voice')}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-600/90 via-indigo-600/90 to-cyan-600/90 hover:from-rose-500 hover:to-cyan-500 border border-indigo-400/30 text-white flex items-center gap-2 shadow-xl shadow-rose-600/20 text-xs font-semibold transition-all active:scale-[0.98]"
            >
              <Mic className="w-4 h-4 animate-pulse" />
              <span>Voice Agent</span>
            </button>
            <div className="px-4 py-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/70 text-center">
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Orchestration</div>
              <div className="text-sm font-bold font-mono text-emerald-400 mt-0.5">97.4% Success</div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/70 text-center">
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Risk Authority</div>
              <div className="text-sm font-bold font-mono text-amber-400 mt-0.5">Governed Gate</div>
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-2 mt-8 pt-5 border-t border-slate-800/60 overflow-x-auto">
          <button
            onClick={() => setActiveTab('orchestration')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'orchestration'
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
            }`}
          >
            Live Goal Decomposition
          </button>
          <button
            onClick={() => setActiveTab('delegation')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'delegation'
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
            }`}
          >
            Workforce Delegation Graph
          </button>
          <button
            onClick={() => setActiveTab('decisions')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'decisions'
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
            }`}
          >
            Executive Decisions ({decisions.length})
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'rules'
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
            }`}
          >
            System Boundaries & Governance
          </button>
        </div>
      </div>

      {/* Tab 1: Live Goal Decomposition */}
      {activeTab === 'orchestration' && (
        <div className="space-y-6">
          <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
            <h3 className="font-semibold text-base text-white flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-indigo-400" />
              <span>Direct ATLAS Strategic Decomposition</span>
            </h3>
            <p className="text-xs text-slate-400">
              Enter any high-level objective. ATLAS will break it into a tactical strategy, allocate specialized AI employees, verify required CONNECT/Core capabilities, and formulate human approval gates.
            </p>

            <form onSubmit={handleDecompose} className="flex flex-col sm:flex-row gap-3 pt-2">
              <input
                type="text"
                value={directiveInput}
                onChange={e => setDirectiveInput(e.target.value)}
                placeholder="e.g. Expand product line AOV by 15% without impacting conversion rates..."
                disabled={isProcessing}
                className="flex-1 px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all shadow-inner"
              />
              <button
                type="submit"
                disabled={isProcessing || !directiveInput.trim()}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 shrink-0 transition-all active:scale-[0.98]"
              >
                {isProcessing ? (
                  <>
                    <Radio className="w-4 h-4 animate-spin" />
                    <span>Decomposing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Decompose Directive</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {decompositionResult && (
            <div className="bg-slate-900/40 border border-indigo-500/40 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="text-xs font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-2">
                  <Bot className="w-4 h-4" /> ATLAS Strategic Decomposition Output
                </div>
                <button
                  onClick={() => setDecompositionResult(null)}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Clear Output
                </button>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">{decompositionResult.strategicObjective}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{decompositionResult.executiveSummary}</p>
              </div>

              {/* Sub-goals */}
              <div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                  Decomposed Sub-Goals
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {decompositionResult.subGoals.map((sg: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-1.5">
                      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
                        Lead: {sg.assignedEmployeeCode}
                      </div>
                      <div className="text-xs font-semibold text-white">{sg.title}</div>
                      <div className="text-[11px] font-mono text-emerald-400">Target: {sg.target}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tasks created */}
              <div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                  Allocated Tasks & Capabilities
                </h4>
                <div className="space-y-2">
                  {decompositionResult.tasksCreated.map((t: any) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-white">{t.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{t.description}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {t.requiresApproval ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            APPROVAL QUEUED
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            DISPATCHED
                          </span>
                        )}
                        <span className="text-slate-500 text-[10px] uppercase font-mono">{t.priority}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Active Company Objectives */}
          <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8 space-y-5">
            <h3 className="font-semibold text-base text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>Current Company Strategic Goals</span>
            </h3>

            <div className="space-y-4">
              {goals.map(goal => (
                <div
                  key={goal.id}
                  className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                          {goal.category}
                        </span>
                        <span className="text-xs text-slate-400">Deadline: {goal.deadline}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1.5">{goal.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{goal.description}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Current / Target</div>
                      <div className="text-sm font-bold font-mono text-indigo-400 mt-0.5">
                        {goal.currentMetric} / {goal.targetMetric}
                      </div>
                      <div className="text-xs text-slate-400 mt-1 font-semibold font-mono">{goal.progress}% Completed</div>
                    </div>
                  </div>

                  <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>

                  {/* Sub-goals pills */}
                  {goal.subGoals.length > 0 && (
                    <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      {goal.subGoals.map(sg => {
                        const assigned = employees.find(e => e.id === sg.assignedEmployeeId);
                        return (
                          <div key={sg.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                            <span className="text-slate-300 truncate max-w-[180px]">{sg.title}</span>
                            <span className="text-[10px] text-cyan-400 font-bold shrink-0">{assigned?.codeName || 'AI'}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Workforce Delegation Graph */}
      {activeTab === 'delegation' && (
        <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <h3 className="font-semibold text-base text-white flex items-center gap-2">
              <GitPullRequest className="w-5 h-5 text-indigo-400" />
              <span>Hierarchical Workforce Delegation Architecture</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              ATLAS orchestrates 10 specialized autonomous intelligence agents. Tasks are delegated based on department mandates, permission boundaries, and workload capacity.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-6">
            {/* CEO node */}
            <div className="flex justify-center">
              <div className="p-5 rounded-2xl bg-indigo-950/40 border border-indigo-500/60 text-center max-w-xs shadow-xl">
                <div className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Chief Executive</div>
                <div className="font-bold text-sm text-white mt-1">ATLAS AI CEO</div>
                <div className="text-[11px] text-slate-400 mt-1">Cross-Functional Strategic Orchestrator</div>
              </div>
            </div>

            {/* Department nodes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {employees.filter(e => e.id !== atlas.id).map(emp => (
                <div
                  key={emp.id}
                  className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/70 hover:border-slate-700 transition-colors space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">{emp.codeName}</span>
                    <span className="text-[10px] text-slate-500">{emp.department.split(' ')[0]}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{emp.title}</div>
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                    <span className="text-slate-500">Cap: {emp.allowedCapabilities.length}</span>
                    <span className="text-indigo-400 font-mono font-medium">Load: {emp.currentWorkload}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Executive Decisions */}
      {activeTab === 'decisions' && (
        <div className="space-y-5">
          <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8">
            <h3 className="font-semibold text-base text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" />
              <span>ATLAS Decision & Recommendation Log</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              All strategic recommendations produced by ATLAS citing mathematical evidence from ADORBEE CONNECT telemetry.
            </p>
          </div>

          <div className="space-y-3.5">
            {decisions.map(dec => (
              <div
                key={dec.id}
                className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase bg-slate-800 text-slate-300">
                        {dec.category}
                      </span>
                      <span className="text-xs text-indigo-400 font-mono font-semibold">
                        Confidence: {dec.confidence}%
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1.5">{dec.title}</h4>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500">
                    {new Date(dec.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-4 rounded-xl border border-slate-800/70">
                  <div className="font-semibold text-white">Recommendation:</div>
                  <div className="mt-1">{dec.recommendation}</div>
                  <div className="mt-3 font-semibold text-white">Evidence from CONNECT:</div>
                  <ul className="list-disc pl-4 mt-1 text-slate-400 space-y-0.5">
                    {dec.evidence.map((ev, i) => (
                      <li key={i}>{ev}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
                  <span className="text-emerald-400 font-medium">Impact: {dec.expectedImpact}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    {dec.approvalStatus.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: System Boundaries & Governance */}
      {activeTab === 'rules' && (
        <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <h3 className="font-semibold text-base text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Architectural Boundary Guard: ADORBEE AI HQ ↔ ADORBEE CONNECT</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              AI HQ is mathematically prohibited from directly implementing third-party external connectors. All data and actions flow through CONNECT/Core service contracts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-5 rounded-2xl bg-emerald-950/15 border border-emerald-500/25 space-y-2.5">
              <div className="font-bold text-emerald-400 uppercase tracking-widest text-[10px]">
                Owned by ADORBEE AI HQ (Intelligence Layer)
              </div>
              <ul className="space-y-1.5 text-slate-300">
                <li>• ATLAS AI CEO Strategic Planning & Decomposition</li>
                <li>• Autonomous AI Employee Framework & Workspaces</li>
                <li>• Multi-agent Task Orchestration & Handoffs</li>
                <li>• Human Approval Gates (HIGH / CRITICAL risk)</li>
                <li>• AI Memory, Context Retrieval, and Decision History</li>
                <li>• Executive Briefings & Anomaly Flagging</li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-2.5">
              <div className="font-bold text-indigo-400 uppercase tracking-widest text-[10px]">
                Owned by ADORBEE CONNECT / Core (Business OS)
              </div>
              <ul className="space-y-1.5 text-slate-400">
                <li>• Shopify, Amazon, Walmart, TikTok Shop, Etsy APIs</li>
                <li>• Meta, Google Ads, TikTok, Instagram external OAuth</li>
                <li>• Payment gateways (Stripe, PayPal) & Accounting</li>
                <li>• Authoritative Inventory, Product Catalog, & Orders</li>
                <li>• Physical carrier and dispatch integrations</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

