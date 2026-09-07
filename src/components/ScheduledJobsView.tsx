import React, { useState } from 'react';
import {
  CalendarClock,
  Play,
  CheckCircle2,
  Clock,
  Radio,
  History,
  AlertCircle
} from 'lucide-react';
import { ScheduledJob } from '../types';

interface ScheduledProps {
  jobs: ScheduledJob[];
  onTriggerJob: (jobName: string) => Promise<any>;
}

export const ScheduledJobsView: React.FC<ScheduledProps> = ({
  jobs,
  onTriggerJob
}) => {
  const [runningJobId, setRunningJobId] = useState<string | null>(null);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const handleRun = async (job: ScheduledJob) => {
    try {
      setRunningJobId(job.id);
      await onTriggerJob(job.name);
      setResultMsg(`Job "${job.name}" triggered successfully.`);
    } catch (err) {
      console.error(err);
    } finally {
      setRunningJobId(null);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <CalendarClock className="w-6 h-6 text-indigo-400" />
          <span>Scheduled Autonomous Operations</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Automated recurring intelligence loops running continuously to protect business margins and detect operational anomalies.
        </p>
      </div>

      {resultMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300 backdrop-blur-sm">
          <span>{resultMsg}</span>
          <button onClick={() => setResultMsg(null)} className="text-slate-400 hover:text-slate-200 text-xs">
            Dismiss
          </button>
        </div>
      )}

      <div className="space-y-4">
        {jobs.map(job => {
          const isRunning = runningJobId === job.id;

          return (
            <div
              key={job.id}
              className="p-5 sm:p-6 rounded-2xl bg-slate-900/40 border border-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs backdrop-blur-sm shadow-sm hover:border-slate-700/60 transition-all"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-950/80 text-indigo-300 border border-slate-800">
                    CRON: {job.schedule}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-400">Owner: <strong className="text-white font-mono">{job.assignedEmployeeCode}</strong></span>
                </div>
                <h3 className="font-bold text-sm text-white">{job.name}</h3>
                <p className="text-slate-400 text-xs leading-relaxed max-w-2xl">{job.description}</p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right text-[11px] text-slate-500 hidden md:block font-mono">
                  <div>Last Run: {job.lastRun}</div>
                  <div className="text-emerald-400 mt-0.5">Next: {job.nextRun}</div>
                </div>

                <button
                  onClick={() => handleRun(job)}
                  disabled={isRunning}
                  className="px-4 py-2 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 text-indigo-300 font-semibold flex items-center gap-2 transition-all active:scale-[0.98]"
                >
                  {isRunning ? (
                    <>
                      <Radio className="w-3.5 h-3.5 animate-spin" />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Trigger Now</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
