import React from 'react';
import {
  Network,
  Users,
  CheckCircle2,
  ArrowRight,
  Shield,
  Layers
} from 'lucide-react';
import { Department, AIEmployee } from '../types';

interface DeptProps {
  departments: Department[];
  employees: AIEmployee[];
  onSelectEmployee: (emp: AIEmployee) => void;
  onNavigate: (view: string) => void;
}

export const DepartmentsView: React.FC<DeptProps> = ({
  departments,
  employees,
  onSelectEmployee,
  onNavigate
}) => {
  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
          <Network className="w-6 h-6 text-indigo-400" />
          <span>AI Corporate Departments Architecture</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          10 specialized divisions composing the ADORBEE AI HQ workforce, orchestrated by ATLAS AI CEO.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {departments.map(dept => {
          const lead = employees.find(e => e.id === dept.leadEmployeeId);
          const deptEmployees = employees.filter(e => e.departmentId === dept.id || e.department === dept.name);

          return (
            <div
              key={dept.id}
              className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-4 hover:border-indigo-500/50 transition-all text-xs backdrop-blur-sm shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-indigo-400 font-bold text-[10px] tracking-widest uppercase">
                      {dept.code}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-400 text-[11px]">
                      {deptEmployees.length} AI Entity{deptEmployees.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-white mt-1">{dept.name}</h3>
                </div>

                {lead && (
                  <div
                    onClick={() => onSelectEmployee(lead)}
                    className="flex items-center gap-2.5 p-2 rounded-2xl bg-slate-950/80 border border-slate-800 cursor-pointer hover:border-indigo-500/50 shrink-0 transition-colors"
                  >
                    <img
                      src={lead.avatar}
                      alt={lead.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-xl object-cover"
                    />
                    <div className="text-left pr-1.5">
                      <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Dept Lead</div>
                      <div className="font-bold text-indigo-300 text-xs">{lead.codeName}</div>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-slate-300 leading-relaxed bg-slate-950/70 p-4 rounded-2xl border border-slate-800/70 text-xs">
                {dept.description}
              </p>

              {/* Responsibilities */}
              <div className="space-y-2">
                <div className="font-semibold text-slate-300 text-[11px] uppercase tracking-wider">Core Mandates:</div>
                <ul className="space-y-1.5 text-slate-400">
                  {dept.responsibilities.slice(0, 3).map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-indigo-400 font-bold">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* KPIs & Workload */}
              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-500 font-medium">KPIs:</span>
                  {dept.kpis.slice(0, 2).map((k, i) => (
                    <span key={i} className="px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-slate-800 text-slate-300 text-[10px]">
                      {k}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => onNavigate('tasks')}
                  className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 shrink-0 transition-colors"
                >
                  <span>View Tasks</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
