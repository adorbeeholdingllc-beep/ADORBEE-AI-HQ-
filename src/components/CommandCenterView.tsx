import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Bot,
  Mic,
  Users,
  CheckCircle2,
  Clock,
  Radio,
  AlertTriangle,
  Play,
  Cpu,
  Layers,
  ChevronRight
} from 'lucide-react';
import {
  BusinessContext,
  AIEmployee,
  Task,
  ApprovalRequest,
  CompanyGoal,
  DecisionRecord
} from '../types';

interface CommandCenterProps {
  businessContext: BusinessContext;
  employees: AIEmployee[];
  tasks: Task[];
  approvals: ApprovalRequest[];
  goals: CompanyGoal[];
  decisions: DecisionRecord[];
  onSendCommand: (cmd: string) => Promise<any>;
  onDecideApproval: (id: string, decision: 'approved' | 'rejected') => void;
  onNavigate: (view: string, id?: string) => void;
  onSelectEmployee: (emp: AIEmployee) => void;
}

export const CommandCenterView: React.FC<CommandCenterProps> = ({
  businessContext,
  employees,
  tasks,
  approvals,
  goals,
  decisions,
  onSendCommand,
  onDecideApproval,
  onNavigate,
  onSelectEmployee
}) => {
  const [commandInput, setCommandInput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [latestPlan, setLatestPlan] = useState<any | null>(null);

  const sampleCommands = [
    'Accelerate revenue to $520,000 GMV this month',
    'Audit channel ROAS & reallocate underperforming spend',
    'Evaluate Northeast depot stockout risk and formulate replenishment',
    'Prepare morning executive briefing on cross-channel performance',
    'Analyze checkout funnel drop-off and elasticity bundling'
  ];

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim() || isExecuting) return;

    try {
      setIsExecuting(true);
      const res = await onSendCommand(commandInput);
      setLatestPlan(res.plan);
      setCommandInput('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsExecuting(false);
    }
  };

  const pendingApprovals = approvals.filter(a => a.status === 'pending');
  const workingEmployees = employees.filter(e => e.status === 'working');
  const activeTasks = tasks.filter(t => t.status === 'in_progress' || t.status === 'awaiting_approval');
  const primaryGoal = goals[0];

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Founder Command Bar with Sleek Interface styling */}
      <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl backdrop-blur-sm">
        {/* Sleek ambient glow */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.7)]"></span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
              Founder Strategic Control Room
            </span>
          </div>

          <h1 className="text-white text-2xl sm:text-3xl font-semibold tracking-tight mb-2">
            What would you like ATLAS to orchestrate today?
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-2xl">
            Issue strategic directives in plain language. ATLAS synthesizes live CONNECT telemetry, builds tactical plan trees, delegates to autonomous employees, and enforces approval safety boundaries.
          </p>

          <form onSubmit={handleCommandSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={commandInput}
                onChange={e => setCommandInput(e.target.value)}
                placeholder="e.g., Accelerate revenue this month by optimizing ROAS and bundle elasticity..."
                disabled={isExecuting}
                className="w-full pl-4 pr-10 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
              />
              <Sparkles className="absolute right-3.5 top-3.5 w-4 h-4 text-indigo-400 pointer-events-none" />
            </div>

            <button
              type="submit"
              disabled={isExecuting || !commandInput.trim()}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-semibold shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] shrink-0"
            >
              {isExecuting ? (
                <>
                  <Radio className="w-4 h-4 animate-spin text-white" />
                  <span>ATLAS Orchestrating...</span>
                </>
              ) : (
                <>
                  <span>Dispatch Directive</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('voice')}
              className="px-5 py-3 bg-gradient-to-r from-rose-600/90 to-indigo-600/90 hover:from-rose-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold shadow-xl shadow-rose-600/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] shrink-0 border border-indigo-400/30"
              title="Launch Voice Agent"
            >
              <Mic className="w-4 h-4 animate-pulse" />
              <span>Voice Agent</span>
            </button>
          </form>

          {/* Quick command pills */}
          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Quick Directives:</span>
            {sampleCommands.slice(0, 3).map((cmd, idx) => (
              <button
                key={idx}
                onClick={() => setCommandInput(cmd)}
                className="text-xs px-3 py-1.5 rounded-xl bg-slate-800/40 hover:bg-slate-800/70 text-slate-300 border border-slate-700/50 transition-all truncate max-w-xs"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Latest Execution Plan Notification */}
      {latestPlan && (
        <div className="bg-slate-900/40 border border-indigo-500/40 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
              <Bot className="w-4 h-4 text-cyan-400" />
              <span>ATLAS Execution Plan Deployed</span>
            </div>
            <button
              onClick={() => setLatestPlan(null)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Dismiss
            </button>
          </div>

          <div>
            <h3 className="text-base font-bold text-white">{latestPlan.strategicObjective}</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{latestPlan.executiveSummary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Tasks Delegated</div>
              <div className="text-xl font-bold font-mono text-white mt-1">{latestPlan.tasksCreated.length} Tasks</div>
              <div className="text-[11px] text-indigo-400 mt-1">Assigned across AI employees</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Approvals Queued</div>
              <div className="text-xl font-bold font-mono text-amber-400 mt-1">{latestPlan.approvalsQueued.length} High-Risk</div>
              <div className="text-[11px] text-slate-400 mt-1">Waiting for Founder review</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">CONNECT Dispatches</div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
                {latestPlan.capabilityRequestsMade.length} Verified
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Direct to CONNECT/Core</div>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Business Telemetry Pulse (Exposed by ADORBEE CONNECT) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* GMV Metric */}
        <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-slate-700/60 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">MTD GMV Velocity</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase tracking-wider">
              +{businessContext.revenue.growthMomPercent}% MoM
            </span>
          </div>
          <div className="my-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
              ${businessContext.revenue.mtdGmv.toLocaleString()}
            </div>
            <div className="text-xs text-slate-400 flex items-center justify-between mt-1.5">
              <span>Target: ${businessContext.revenue.targetGmv.toLocaleString()}</span>
              <span className="text-indigo-400 font-semibold font-mono">
                {Math.round((businessContext.revenue.mtdGmv / businessContext.revenue.targetGmv) * 100)}%
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full"
                style={{ width: `${Math.min(100, (businessContext.revenue.mtdGmv / businessContext.revenue.targetGmv) * 100)}%` }}
              />
            </div>
          </div>
          <div className="text-[10px] text-slate-500 flex items-center gap-1.5 pt-2 border-t border-slate-800/40">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>CONNECT Live Stream</span>
          </div>
        </div>

        {/* Blended ROAS */}
        <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-slate-700/60 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Blended ROAS</span>
            <span className="text-slate-400 text-[10px] font-mono font-semibold">Target 4.0x</span>
          </div>
          <div className="my-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {businessContext.revenue.blendedRoas}x
            </div>
            <div className="text-xs text-slate-400 mt-1.5">
              Average Order Value: <span className="text-slate-200 font-medium font-mono">${businessContext.revenue.aov.toFixed(2)}</span>
            </div>
          </div>
          <div className="text-[10px] text-indigo-400 font-medium flex items-center gap-1.5 pt-2 border-t border-slate-800/40">
            HERMES Optimizing 5 Ad Channels
          </div>
        </div>

        {/* Inventory Stockout Sentinel */}
        <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-slate-700/60 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Inventory Health</span>
            {businessContext.inventoryHealth.stockoutRiskSkus > 0 ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="w-2.5 h-2.5" /> {businessContext.inventoryHealth.stockoutRiskSkus} Risk
              </span>
            ) : (
              <span className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider">Healthy</span>
            )}
          </div>
          <div className="my-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {businessContext.inventoryHealth.inStockSkus} SKUs
            </div>
            <div className="text-xs text-slate-400 mt-1.5">
              Turnover Ratio: <span className="text-slate-200 font-medium font-mono">{businessContext.inventoryHealth.turnoverRatio}x</span>
            </div>
          </div>
          <div className="text-[10px] text-amber-400 font-medium pt-2 border-t border-slate-800/40">
            ARGUS Stockout Sentinel Active
          </div>
        </div>

        {/* Fulfillment SLA */}
        <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-slate-700/60 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fulfillment SLA</span>
            <span className="text-emerald-400 text-xs font-semibold font-mono">97.4%</span>
          </div>
          <div className="my-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {businessContext.fulfillment.averageDispatchHours}h
            </div>
            <div className="text-xs text-slate-400 mt-1.5">
              Dispatch turnaround across hubs
            </div>
          </div>
          <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-800/40">
            Disruptions: {businessContext.fulfillment.carrierDisruptionsCount} active
          </div>
        </div>
      </div>

      {/* Main Grid: Pending Approvals & ATLAS Active Objective */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Urgent Pending Approvals Queue (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <h2 className="font-semibold text-base text-white">
                Approvals Requiring Founder Consent
              </h2>
            </div>
            <button
              onClick={() => onNavigate('approvals')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              <span>View All ({pendingApprovals.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-slate-400">
            By architectural mandate, AI employees are prohibited from autonomously executing HIGH or CRITICAL risk business actions. Review and authorize or reject below.
          </p>

          {pendingApprovals.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-slate-950/60 border border-slate-800/60">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <div className="text-sm font-semibold text-white">Zero Pending Approval Gates</div>
              <p className="text-xs text-slate-500 mt-1">All high-risk autonomous proposals have been reviewed.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingApprovals.map(appr => (
                <div
                  key={appr.id}
                  className="p-5 rounded-2xl bg-slate-950/70 border border-amber-500/30 hover:border-amber-500/50 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          {appr.riskLevel} RISK
                        </span>
                        <span className="text-xs text-slate-400">
                          Requested by <strong className="text-slate-200">{appr.requestingEmployeeName}</strong>
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1.5">{appr.title}</h4>
                    </div>

                    <div className="text-[11px] text-slate-500 whitespace-nowrap font-mono">
                      Expires: {new Date(appr.expiresAt).toLocaleDateString()}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                    {appr.description}
                  </p>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
                    <div className="text-emerald-400 text-[11px] font-medium">
                      Impact: {appr.expectedImpact}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onDecideApproval(appr.id, 'rejected')}
                        className="px-4 py-2 border border-slate-700 text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-800/50 transition-all"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => onDecideApproval(appr.id, 'approved')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
                      >
                        Approve Action
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ATLAS Status & Active Directive (1 col) */}
        <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8 space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Bot className="w-5 h-5 text-indigo-400" />
                <h3 className="font-semibold text-base text-white">
                  ATLAS Orchestrator
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                ACTIVE
              </span>
            </div>

            <div className="mt-5 p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-2.5">
              <div className="text-[10px] font-bold tracking-widest uppercase text-slate-500">
                Active Corporate Directive
              </div>
              <div className="text-sm font-bold text-white">
                {primaryGoal ? primaryGoal.title : 'Revenue Velocity & Margin Expansion'}
              </div>
              <div className="text-xs text-slate-400 flex items-center justify-between">
                <span>Target Progress:</span>
                <strong className="text-indigo-400 font-mono">{primaryGoal?.progress || 74}%</strong>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full rounded-full"
                  style={{ width: `${primaryGoal?.progress || 74}%` }}
                />
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="text-xs font-semibold text-slate-300">Live AI Workforce Allocation</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/70">
                  <div className="text-slate-500 text-[10px] uppercase tracking-widest font-bold">Total AI Fleet</div>
                  <div className="text-lg font-bold font-mono text-white mt-0.5">{employees.length} Entities</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/70">
                  <div className="text-slate-500 text-[10px] uppercase tracking-widest font-bold">Working Now</div>
                  <div className="text-lg font-bold font-mono text-indigo-400 mt-0.5">{workingEmployees.length} Active</div>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('atlas')}
            className="w-full py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800/50 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all mt-4"
          >
            <span>Inspect ATLAS Orchestration Engine</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Workforce Roster Quick Access */}
      <div className="bg-slate-900/40 border border-slate-800/50 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-base text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>AI Employee Workforce</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Configurable autonomous intelligence entities collaborating across corporate departments.
            </p>
          </div>
          <button
            onClick={() => onNavigate('workforce')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
          >
            <span>View All ({employees.length})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {employees.slice(0, 5).map(emp => (
            <div
              key={emp.id}
              onClick={() => onSelectEmployee(emp)}
              className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/70 hover:border-indigo-500/50 cursor-pointer transition-all hover:-translate-y-0.5 group space-y-3"
            >
              <div className="flex items-center justify-between">
                <img
                  src={emp.avatar}
                  alt={emp.name}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-xl object-cover border border-slate-700"
                />
                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                    emp.status === 'working'
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                      : emp.status === 'active'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {emp.status}
                </span>
              </div>

              <div>
                <div className="font-bold text-xs text-white group-hover:text-indigo-300 transition-colors">
                  {emp.codeName}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{emp.role}</div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
                <span>Load: {emp.currentWorkload}%</span>
                <span className="text-emerald-400 font-mono">{emp.successRate}% Success</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
