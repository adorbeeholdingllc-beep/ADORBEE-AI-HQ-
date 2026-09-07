import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle2,
  Users,
  ShieldCheck,
  Zap,
  Award
} from 'lucide-react';
import { AIEmployee, Task } from '../types';

interface PerfProps {
  employees: AIEmployee[];
  tasks: Task[];
}

export const PerformanceView: React.FC<PerfProps> = ({ employees, tasks }) => {
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const totalTasks = tasks.length;
  const avgSuccessRate = Math.round(
    employees.reduce((acc, e) => acc + e.successRate, 0) / (employees.length || 1)
  );
  const estimatedHoursSaved = employees.reduce((acc, e) => acc + e.tasksCompleted * 2.8, 0);

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <BarChart3 className="w-6 h-6 text-indigo-400" />
          <span>Workforce Performance & Efficiency ROI</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Quantitative observability across the autonomous workforce. Measurement of task success, turnaround times, and hours saved.
        </p>
      </div>

      {/* Hero Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 shadow-sm backdrop-blur-sm">
          <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Autonomous Hours Saved</div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
            {Math.round(estimatedHoursSaved)} hrs
          </div>
          <div className="text-[11px] text-slate-400 mt-1">~${Math.round(estimatedHoursSaved * 65).toLocaleString()} equivalent value</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 shadow-sm backdrop-blur-sm">
          <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Fleet Success Rate</div>
          <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">
            {avgSuccessRate}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Validated task deliverables</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 shadow-sm backdrop-blur-sm">
          <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Tasks Completed</div>
          <div className="text-2xl font-bold font-mono text-indigo-400 mt-1">
            {completedTasks.length} / {totalTasks}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Across 10 departments</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 shadow-sm backdrop-blur-sm">
          <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Approval Acceptance</div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
            94.8%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Founder sign-off precision</div>
        </div>
      </div>

      {/* Individual Employee Performance Leaderboard */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-5 backdrop-blur-sm shadow-xl">
        <h3 className="font-semibold text-base text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          <span>Autonomous AI Employee Performance Matrix</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800/80 text-[10px] uppercase text-slate-500 font-bold tracking-wider">
              <tr>
                <th className="py-3 px-3.5">AI Employee</th>
                <th className="py-3 px-3.5">Department</th>
                <th className="py-3 px-3.5">Tasks Completed</th>
                <th className="py-3 px-3.5">Success Rate</th>
                <th className="py-3 px-3.5">Workload</th>
                <th className="py-3 px-3.5">Approval Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {employees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-3.5 px-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={emp.avatar}
                        alt={emp.name}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-xl object-cover border border-slate-700 shadow-sm"
                      />
                      <div>
                        <div className="font-bold text-white">{emp.codeName}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[140px]">{emp.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3.5 text-slate-300">{emp.department}</td>
                  <td className="py-3.5 px-3.5 font-mono font-semibold text-white">{emp.tasksCompleted}</td>
                  <td className="py-3.5 px-3.5 font-mono text-emerald-400 font-bold">{emp.successRate}%</td>
                  <td className="py-3.5 px-3.5">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-300 font-mono font-medium">{emp.currentWorkload}%</span>
                      <div className="w-16 bg-slate-800 rounded-full h-1">
                        <div
                          className="bg-indigo-500 h-full rounded-full"
                          style={{ width: `${emp.currentWorkload}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3.5 font-mono text-indigo-300 font-medium">{emp.approvalRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
