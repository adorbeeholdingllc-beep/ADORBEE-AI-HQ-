import React, { useState } from 'react';
import {
  GitBranch,
  Play,
  CheckCircle2,
  Clock,
  Radio,
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { AIEmployee } from '../types';

interface WorkflowItem {
  id: string;
  name: string;
  trigger: string;
  description: string;
  leadEmployeeCode: string;
  participants: string[];
  requiresApproval: boolean;
  steps: string[];
  status: 'active' | 'idle';
  lastRun: string;
}

interface WorkflowsViewProps {
  employees: AIEmployee[];
  onTriggerWorkflow: (workflowName: string) => Promise<any>;
}

export const WorkflowsView: React.FC<WorkflowsViewProps> = ({
  employees,
  onTriggerWorkflow
}) => {
  const [runningId, setRunningId] = useState<string | null>(null);
  const [runResult, setRunResult] = useState<{ id: string; message: string } | null>(null);

  const workflows: WorkflowItem[] = [
    {
      id: 'wf-briefing',
      name: 'Executive Morning Briefing & Anomaly Audit',
      trigger: 'Daily at 07:00 AM UTC',
      description: 'ATLAS aggregates 24-hour CONNECT sales, inventory buffers, and ad spend anomalies, synthesizing a 3-minute executive dispatch for the Founder.',
      leadEmployeeCode: 'ATLAS',
      participants: ['ATLAS', 'HERMES', 'ARGUS', 'SOPHIA'],
      requiresApproval: false,
      steps: ['Ingest CONNECT sales stream', 'Detect ROAS & delivery anomalies', 'Synthesize Founder Briefing', 'Dispatch notification'],
      status: 'active',
      lastRun: 'Today, 07:00 AM'
    },
    {
      id: 'wf-roas-opt',
      name: 'Cross-Channel ROAS Optimization & Budget Reallocation',
      trigger: 'Every 6 Hours',
      description: 'HERMES analyzes channel-level ad return data. If underperforming campaigns are identified, a budget reallocation proposal is created for Founder approval.',
      leadEmployeeCode: 'HERMES',
      participants: ['HERMES', 'APOLLO', 'THEMIS', 'ATLAS'],
      requiresApproval: true,
      steps: ['Scan Meta & Google ROAS', 'Model marginal returns', 'Draft budget shift contract', 'Queue Founder Approval'],
      status: 'active',
      lastRun: '4 hours ago'
    },
    {
      id: 'wf-inventory-sentinel',
      name: 'Depot Stockout Sentinel & Replenishment Reorder',
      trigger: 'Real-time On Stock Threshold (<21 Days)',
      description: 'ARGUS tracks fulfillment hub velocity against upcoming seasonal demand. Automatically drafts purchase order batches if stock breaches safety margins.',
      leadEmployeeCode: 'ARGUS',
      participants: ['ARGUS', 'METIS', 'THEMIS'],
      requiresApproval: true,
      steps: ['Evaluate regional depot buffers', 'Forecast 30-day run rate', 'Generate Purchase Order Draft', 'Submit Approval Gate'],
      status: 'active',
      lastRun: 'Yesterday, 14:30'
    },
    {
      id: 'wf-vip-churn',
      name: 'High-LTV Customer Churn Sentinel & Win-Back',
      trigger: 'Weekly on Monday',
      description: 'ATHENA identifies top-quartile customer cohorts approaching 60-day inactivity thresholds and coordinates with APOLLO to dispatch personalized re-engagement campaigns.',
      leadEmployeeCode: 'ATHENA',
      participants: ['ATHENA', 'APOLLO', 'HERMES'],
      requiresApproval: false,
      steps: ['Segment VIP drop-off cohorts', 'Formulate dynamic incentive tier', 'Deploy email reactivation via CONNECT', 'Record retention response'],
      status: 'active',
      lastRun: '3 days ago'
    }
  ];

  const handleRun = async (wf: WorkflowItem) => {
    try {
      setRunningId(wf.id);
      await onTriggerWorkflow(wf.name);
      setRunResult({
        id: wf.id,
        message: `Workflow "${wf.name}" executed successfully. ATLAS delegated stages across ${wf.participants.join(', ')}.`
      });
    } catch (err) {
      console.error(err);
    } finally {
      setRunningId(null);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <GitBranch className="w-6 h-6 text-indigo-400" />
          <span>Autonomous Multi-Agent Workflows</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Coordinated execution pipelines connecting specialized AI Employees across departments.
        </p>
      </div>

      {runResult && (
        <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300 backdrop-blur-sm shadow-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{runResult.message}</span>
          </div>
          <button onClick={() => setRunResult(null)} className="text-slate-400 hover:text-slate-200 text-xs">
            Dismiss
          </button>
        </div>
      )}

      <div className="space-y-5">
        {workflows.map(wf => {
          const isRunning = runningId === wf.id;

          return (
            <div
              key={wf.id}
              className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-4 shadow-sm text-xs backdrop-blur-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                      Trigger: {wf.trigger}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-400">Lead: <strong className="text-white font-mono">{wf.leadEmployeeCode}</strong></span>
                    {wf.requiresApproval && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        Approval Gate Enforced
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-base text-white">{wf.name}</h3>
                </div>

                <button
                  onClick={() => handleRun(wf)}
                  disabled={isRunning}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold flex items-center gap-2 shrink-0 transition-all shadow-xl shadow-indigo-600/20 active:scale-[0.98]"
                >
                  {isRunning ? (
                    <>
                      <Radio className="w-3.5 h-3.5 animate-spin" />
                      <span>Running Pipeline...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Execute Workflow</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-slate-300 leading-relaxed bg-slate-950/70 p-4 rounded-2xl border border-slate-800/70 text-xs">
                {wf.description}
              </p>

              {/* Execution Steps */}
              <div className="space-y-2">
                <div className="font-semibold text-slate-300 uppercase tracking-wider text-[10px]">Pipeline Execution Stages:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                  {wf.steps.map((step, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/70 text-[11px] text-slate-300 flex items-center gap-2.5 shadow-inner"
                    >
                      <span className="w-5 h-5 rounded-full bg-slate-800 text-indigo-300 font-mono font-bold flex items-center justify-center text-[10px] shrink-0">
                        {i + 1}
                      </span>
                      <span className="truncate">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Participants and Last Run */}
              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-medium">Collaborating Agents:</span>
                  {wf.participants.map((p, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md bg-slate-950/80 text-indigo-300 font-mono text-[10px] border border-slate-800">
                      {p}
                    </span>
                  ))}
                </div>
                <span className="font-mono text-[10px] text-slate-500">Last run: {wf.lastRun}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
