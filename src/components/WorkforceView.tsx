import React, { useState } from 'react';
import {
  Users,
  Plus,
  Mic,
  Search,
  Filter,
  Radio,
  CheckCircle2,
  Clock,
  Shield,
  ArrowUpRight,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { AIEmployee, Department, RiskLevel, PermissionLevel } from '../types';

interface WorkforceViewProps {
  employees: AIEmployee[];
  departments: Department[];
  onSelectEmployee: (emp: AIEmployee) => void;
  onCreateEmployee: (data: Partial<AIEmployee>) => Promise<any>;
  onNavigate?: (view: string) => void;
}

export const WorkforceView: React.FC<WorkforceViewProps> = ({
  employees,
  departments,
  onSelectEmployee,
  onCreateEmployee,
  onNavigate
}) => {
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeployModal, setShowDeployModal] = useState(false);

  // Deploy form state
  const [newCodeName, setNewCodeName] = useState('');
  const [newName, setNewName] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDepartment, setNewDepartment] = useState('Marketing Intelligence');
  const [newMission, setNewMission] = useState('');
  const [newRiskLimit, setNewRiskLimit] = useState<RiskLevel>('MEDIUM');
  const [newPermission, setNewPermission] = useState<PermissionLevel>('standard');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredEmployees = employees.filter(emp => {
    const matchesDept = selectedDept === 'all' || emp.department === selectedDept || emp.departmentId === selectedDept;
    const matchesSearch =
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.codeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  const handleDeploySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCodeName || !newName || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onCreateEmployee({
        codeName: newCodeName.toUpperCase(),
        name: newName,
        title: newTitle || 'AI Specialist',
        department: newDepartment,
        mission: newMission || 'Autonomous intelligence agent executing assigned tasks.',
        riskLimit: newRiskLimit,
        permissionLevel: newPermission
      });
      setShowDeployModal(false);
      setNewCodeName('');
      setNewName('');
      setNewTitle('');
      setNewMission('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const workingCount = employees.filter(e => e.status === 'working').length;
  const activeCount = employees.filter(e => e.status === 'active').length;
  const idleCount = employees.filter(e => e.status === 'idle').length;

  return (
    <div className="space-y-8 pb-12">
      {/* Header and Summary stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-indigo-400" />
            <span>AI Workforce Command Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your autonomous AI employee organization. Configurable entities executing specialized department responsibilities.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <button
              onClick={() => onNavigate('voice')}
              className="px-5 py-2.5 bg-gradient-to-r from-rose-600/90 via-indigo-600/90 to-cyan-600/90 hover:from-rose-500 hover:to-cyan-500 text-white text-xs font-semibold rounded-xl shadow-xl shadow-rose-600/20 flex items-center gap-2 transition-all shrink-0 active:scale-[0.98] border border-indigo-400/30"
              title="Dispatch instructions to AI Workforce by voice"
            >
              <Mic className="w-4 h-4 animate-pulse" />
              <span>Voice Dispatch</span>
            </button>
          )}

          <button
            onClick={() => setShowDeployModal(true)}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-xl shadow-indigo-600/20 flex items-center gap-2 transition-all shrink-0 active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>Deploy New AI Employee</span>
          </button>
        </div>
      </div>

      {/* Overview Metric Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 shadow-sm backdrop-blur-sm">
          <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Total AI Workforce</div>
          <div className="text-2xl font-bold font-mono text-white mt-1">{employees.length} Agents</div>
          <div className="text-[11px] text-slate-400 mt-1">Across 10 departments</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 shadow-sm backdrop-blur-sm">
          <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Currently Working</div>
          <div className="text-2xl font-bold font-mono text-indigo-400 mt-1">{workingCount} Busy</div>
          <div className="text-[11px] text-indigo-300/80 mt-1">Executing active tasks</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 shadow-sm backdrop-blur-sm">
          <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Ready / Standby</div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">{activeCount + idleCount} Standby</div>
          <div className="text-[11px] text-slate-400 mt-1">Available for delegation</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 shadow-sm backdrop-blur-sm">
          <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Avg Success Rate</div>
          <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">97.4%</div>
          <div className="text-[11px] text-slate-400 mt-1">Validated outputs</div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/40 border border-slate-800/50 backdrop-blur-sm">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search AI employees..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all shadow-inner"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
        </div>

        {/* Department chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedDept('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
              selectedDept === 'all'
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border border-slate-800/70'
            }`}
          >
            All ({employees.length})
          </button>
          {departments.slice(0, 5).map(dept => (
            <button
              key={dept.id}
              onClick={() => setSelectedDept(dept.name)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                selectedDept === dept.name
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                  : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border border-slate-800/70'
              }`}
            >
              {dept.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Employees Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredEmployees.map(emp => (
          <div
            key={emp.id}
            onClick={() => onSelectEmployee(emp)}
            className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 hover:border-indigo-500/50 cursor-pointer transition-all hover:-translate-y-0.5 group space-y-3.5 backdrop-blur-sm shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={emp.avatar}
                  alt={emp.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover border border-slate-700 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors">
                      {emp.codeName}
                    </span>
                    <span className="text-[10px] text-slate-400">({emp.name})</span>
                  </div>
                  <div className="text-xs text-indigo-400 font-medium truncate max-w-[180px]">
                    {emp.title}
                  </div>
                </div>
              </div>

              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  emp.status === 'working'
                    ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                    : emp.status === 'active'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                {emp.status}
              </span>
            </div>

            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
              {emp.mission}
            </p>

            {/* Department and Skills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 text-[10px] text-slate-300 border border-slate-800">
                {emp.department}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 text-[10px] text-amber-400/90 border border-slate-800">
                {emp.riskLimit} Risk Limit
              </span>
            </div>

            {/* Metrics footer */}
            <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
              <div className="text-slate-400">
                Workload: <strong className="text-indigo-300 font-mono">{emp.currentWorkload}%</strong>
              </div>
              <div className="text-emerald-400 font-mono font-medium">
                {emp.successRate}% Success ({emp.tasksCompleted} done)
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Deploy Employee Modal */}
      {showDeployModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/95 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <span>Deploy New AI Employee</span>
              </h3>
              <button
                onClick={() => setShowDeployModal(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleDeploySubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Code Name (e.g., MERCURY)</label>
                <input
                  type="text"
                  value={newCodeName}
                  onChange={e => setNewCodeName(e.target.value)}
                  placeholder="MERCURY"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 uppercase focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Mercury AI"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Job Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="Director of Brand Intelligence"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Department</label>
                <select
                  value={newDepartment}
                  onChange={e => setNewDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Mission & Responsibilities</label>
                <textarea
                  value={newMission}
                  onChange={e => setNewMission(e.target.value)}
                  placeholder="Define the autonomous responsibilities and goals for this agent..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">Risk Limit</label>
                  <select
                    value={newRiskLimit}
                    onChange={e => setNewRiskLimit(e.target.value as RiskLevel)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="LOW">LOW (Read-only)</option>
                    <option value="MEDIUM">MEDIUM (Drafting)</option>
                    <option value="HIGH">HIGH (Requires Approval)</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">Permission Tier</label>
                  <select
                    value={newPermission}
                    onChange={e => setNewPermission(e.target.value as PermissionLevel)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="read_only">Read-Only</option>
                    <option value="standard">Standard</option>
                    <option value="elevated">Elevated</option>
                    <option value="executive">Executive</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowDeployModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 shadow-xl shadow-indigo-600/20"
                >
                  {isSubmitting ? 'Deploying...' : 'Deploy Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

