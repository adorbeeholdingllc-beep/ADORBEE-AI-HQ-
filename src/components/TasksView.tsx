import React, { useState, useMemo } from 'react';
import {
  CheckSquare,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  AlertOctagon,
  ChevronsUp,
  ChevronUp,
  ChevronDown,
  ArrowDown,
  Layers,
  ShieldCheck,
  ArrowUpDown,
  SlidersHorizontal,
  X,
  Zap,
  RotateCcw,
  Play,
  Calendar,
  Sparkles
} from 'lucide-react';
import { Task, AIEmployee, TaskStatus, TaskPriority, CompanyGoal } from '../types';

interface TasksViewProps {
  tasks: Task[];
  employees: AIEmployee[];
  goals: CompanyGoal[];
  onTransitionTask: (id: string, newStatus: TaskStatus, details?: string) => Promise<any>;
  onNavigate: (view: string, id?: string) => void;
  onSelectEmployee: (emp: AIEmployee) => void;
}

type PriorityFilterType = 'all' | 'critical' | 'high' | 'medium' | 'low';
type SortOption = 'priority_desc' | 'priority_asc' | 'due_date' | 'created_recent' | 'title_asc';

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  employees,
  goals,
  onTransitionTask,
  onNavigate,
  onSelectEmployee
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<PriorityFilterType>('all');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('priority_desc');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  // Derive unique departments from tasks
  const departments = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach(t => {
      if (t.department) set.add(t.department);
    });
    return Array.from(set).sort();
  }, [tasks]);

  // Priority count stats for summary ribbon
  const priorityStats = useMemo(() => {
    let criticalCount = 0;
    let highCount = 0;
    let mediumCount = 0;
    let lowCount = 0;

    tasks.forEach(t => {
      if (t.priority === 'CRITICAL' || t.priority === 'URGENT') criticalCount++;
      else if (t.priority === 'HIGH') highCount++;
      else if (t.priority === 'MEDIUM') mediumCount++;
      else lowCount++;
    });

    return {
      total: tasks.length,
      critical: criticalCount,
      high: highCount,
      medium: mediumCount,
      low: lowCount
    };
  }, [tasks]);

  const statusCategories = [
    { id: 'all', label: 'All Tasks' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'awaiting_approval', label: 'Awaiting Approval' },
    { id: 'completed', label: 'Completed' },
    { id: 'planned', label: 'Planned / Queued' },
    { id: 'failed', label: 'Failed' },
  ];

  // Helper for priority ranking
  const getPriorityWeight = (priority: TaskPriority): number => {
    switch (priority) {
      case 'CRITICAL':
      case 'URGENT':
        return 4;
      case 'HIGH':
        return 3;
      case 'MEDIUM':
        return 2;
      case 'LOW':
      default:
        return 1;
    }
  };

  // Filtered and sorted tasks
  const filteredTasks = useMemo(() => {
    const result = tasks.filter(t => {
      // Status filter
      const matchesStatus =
        filterStatus === 'all' ||
        t.status === filterStatus ||
        (filterStatus === 'planned' && (t.status === 'planned' || t.status === 'queued' || t.status === 'assigned'));

      // Priority filter
      let matchesPriority = true;
      if (filterPriority === 'critical') {
        matchesPriority = t.priority === 'CRITICAL' || t.priority === 'URGENT';
      } else if (filterPriority === 'high') {
        matchesPriority = t.priority === 'HIGH';
      } else if (filterPriority === 'medium') {
        matchesPriority = t.priority === 'MEDIUM';
      } else if (filterPriority === 'low') {
        matchesPriority = t.priority === 'LOW';
      }

      // Department filter
      const matchesDepartment = filterDepartment === 'all' || t.department === filterDepartment;

      // Search query
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.department.toLowerCase().includes(query) ||
        (t.deliverables && t.deliverables.some(d => d.toLowerCase().includes(query)));

      return matchesStatus && matchesPriority && matchesDepartment && matchesSearch;
    });

    // Sorting
    return result.sort((a, b) => {
      if (sortBy === 'priority_desc') {
        return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
      }
      if (sortBy === 'priority_asc') {
        return getPriorityWeight(a.priority) - getPriorityWeight(b.priority);
      }
      if (sortBy === 'due_date') {
        return new Date(a.dueDate || '').getTime() - new Date(b.dueDate || '').getTime();
      }
      if (sortBy === 'created_recent') {
        return new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime();
      }
      if (sortBy === 'title_asc') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });
  }, [tasks, filterStatus, filterPriority, filterDepartment, searchQuery, sortBy]);

  const hasActiveFilters = filterStatus !== 'all' || filterPriority !== 'all' || filterDepartment !== 'all' || searchQuery !== '';

  const clearAllFilters = () => {
    setFilterStatus('all');
    setFilterPriority('all');
    setFilterDepartment('all');
    setSearchQuery('');
  };

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'completed':
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" />
            <span>Completed</span>
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            <span>In Progress</span>
          </span>
        );
      case 'awaiting_approval':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <ShieldCheck className="w-3 h-3" />
            <span>Awaiting Approval</span>
          </span>
        );
      case 'blocked':
      case 'failed':
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/15 text-rose-300 border border-rose-500/30">
            <AlertCircle className="w-3 h-3" />
            <span>{status.replace('_', ' ')}</span>
          </span>
        );
      case 'planned':
      case 'queued':
      case 'assigned':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800/80 text-slate-300 border border-slate-700">
            <Clock className="w-3 h-3" />
            <span>Planned</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800/80 text-slate-300 border border-slate-700">
            <span>{status}</span>
          </span>
        );
    }
  };

  // Comprehensive Visual Priority Indicator Badge & Meter
  const renderPriorityIndicator = (priority: TaskPriority) => {
    switch (priority) {
      case 'CRITICAL':
      case 'URGENT':
        return (
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 shadow-xs shadow-rose-950/40">
            <AlertOctagon className="w-3.5 h-3.5 text-rose-400 animate-pulse shrink-0" />
            <span className="text-[11px] font-bold tracking-wider font-mono">CRITICAL</span>
            {/* Visual Priority Meter Bars */}
            <div className="flex items-center gap-0.5 ml-0.5" title="Priority Level: 4/4 (Critical)">
              <span className="w-1 h-3 rounded-full bg-rose-500" />
              <span className="w-1 h-3 rounded-full bg-rose-500" />
              <span className="w-1 h-3 rounded-full bg-rose-500" />
            </div>
          </div>
        );

      case 'HIGH':
        return (
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-xs shadow-amber-950/40">
            <ChevronsUp className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-[11px] font-bold tracking-wider font-mono">HIGH</span>
            {/* Visual Priority Meter Bars */}
            <div className="flex items-center gap-0.5 ml-0.5" title="Priority Level: 3/4 (High)">
              <span className="w-1 h-3 rounded-full bg-amber-500" />
              <span className="w-1 h-3 rounded-full bg-amber-500" />
              <span className="w-1 h-3 rounded-full bg-amber-500/30" />
            </div>
          </div>
        );

      case 'MEDIUM':
        return (
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shadow-xs shadow-indigo-950/40">
            <ChevronUp className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="text-[11px] font-semibold tracking-wider font-mono">MEDIUM</span>
            {/* Visual Priority Meter Bars */}
            <div className="flex items-center gap-0.5 ml-0.5" title="Priority Level: 2/4 (Medium)">
              <span className="w-1 h-3 rounded-full bg-indigo-500" />
              <span className="w-1 h-3 rounded-full bg-indigo-500/30" />
              <span className="w-1 h-3 rounded-full bg-indigo-500/30" />
            </div>
          </div>
        );

      case 'LOW':
      default:
        return (
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-800/80 text-slate-400 border border-slate-700/60 shadow-xs">
            <ArrowDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="text-[11px] font-medium tracking-wider font-mono">LOW</span>
            {/* Visual Priority Meter Bars */}
            <div className="flex items-center gap-0.5 ml-0.5" title="Priority Level: 1/4 (Low)">
              <span className="w-1 h-3 rounded-full bg-slate-500" />
              <span className="w-1 h-3 rounded-full bg-slate-700" />
              <span className="w-1 h-3 rounded-full bg-slate-700" />
            </div>
          </div>
        );
    }
  };

  // Card Left Border Accent according to Priority
  const getCardPriorityAccentClass = (priority: TaskPriority) => {
    switch (priority) {
      case 'CRITICAL':
      case 'URGENT':
        return 'border-l-4 border-l-rose-500 hover:border-l-rose-400';
      case 'HIGH':
        return 'border-l-4 border-l-amber-500 hover:border-l-amber-400';
      case 'MEDIUM':
        return 'border-l-4 border-l-indigo-500 hover:border-l-indigo-400';
      case 'LOW':
      default:
        return 'border-l-4 border-l-slate-700 hover:border-l-slate-600';
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <CheckSquare className="w-6 h-6 text-indigo-400" />
            <span>Task Management & Orchestration Engine</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Governed task lifecycle with visual priority tiers, state transitions, dependency resolution, capability contracts, and approval gates.
          </p>
        </div>
      </div>

      {/* Visual Priority Summary & Quick-Filter Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {/* All Priorities */}
        <button
          type="button"
          onClick={() => setFilterPriority('all')}
          className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-sm relative overflow-hidden group ${
            filterPriority === 'all'
              ? 'bg-slate-900/90 border-indigo-500/50 shadow-md shadow-indigo-950/20 ring-1 ring-indigo-500/30'
              : 'bg-slate-900/40 border-slate-800/60 hover:border-slate-700 hover:bg-slate-900/60'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium">All Priorities</span>
            <Layers className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-white font-mono">{priorityStats.total}</span>
            <span className="text-[11px] text-slate-400">Total Tasks</span>
          </div>
          {filterPriority === 'all' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />
          )}
        </button>

        {/* Critical & Urgent */}
        <button
          type="button"
          onClick={() => setFilterPriority('critical')}
          className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-sm relative overflow-hidden group ${
            filterPriority === 'critical'
              ? 'bg-rose-950/30 border-rose-500/60 shadow-md shadow-rose-950/30 ring-1 ring-rose-500/40'
              : 'bg-slate-900/40 border-slate-800/60 hover:border-rose-500/40 hover:bg-slate-900/60'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-rose-400 mb-1">
            <span className="font-semibold">Critical / Urgent</span>
            <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-rose-300 font-mono">{priorityStats.critical}</span>
            <span className="text-[11px] text-rose-400/80">Immediate</span>
          </div>
          {filterPriority === 'critical' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-500" />
          )}
        </button>

        {/* High */}
        <button
          type="button"
          onClick={() => setFilterPriority('high')}
          className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-sm relative overflow-hidden group ${
            filterPriority === 'high'
              ? 'bg-amber-950/30 border-amber-500/60 shadow-md shadow-amber-950/30 ring-1 ring-amber-500/40'
              : 'bg-slate-900/40 border-slate-800/60 hover:border-amber-500/40 hover:bg-slate-900/60'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-amber-400 mb-1">
            <span className="font-semibold">High Priority</span>
            <ChevronsUp className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-amber-300 font-mono">{priorityStats.high}</span>
            <span className="text-[11px] text-amber-400/80">Elevated</span>
          </div>
          {filterPriority === 'high' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500" />
          )}
        </button>

        {/* Medium */}
        <button
          type="button"
          onClick={() => setFilterPriority('medium')}
          className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-sm relative overflow-hidden group ${
            filterPriority === 'medium'
              ? 'bg-indigo-950/30 border-indigo-500/60 shadow-md shadow-indigo-950/30 ring-1 ring-indigo-500/40'
              : 'bg-slate-900/40 border-slate-800/60 hover:border-indigo-500/40 hover:bg-slate-900/60'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-indigo-400 mb-1">
            <span className="font-semibold">Medium</span>
            <ChevronUp className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-indigo-300 font-mono">{priorityStats.medium}</span>
            <span className="text-[11px] text-indigo-400/80">Standard</span>
          </div>
          {filterPriority === 'medium' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />
          )}
        </button>

        {/* Low */}
        <button
          type="button"
          onClick={() => setFilterPriority('low')}
          className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-sm relative overflow-hidden group ${
            filterPriority === 'low'
              ? 'bg-slate-800/60 border-slate-600 shadow-md ring-1 ring-slate-600'
              : 'bg-slate-900/40 border-slate-800/60 hover:border-slate-700 hover:bg-slate-900/60'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold">Low</span>
            <ArrowDown className="w-3.5 h-3.5 text-slate-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-300 font-mono">{priorityStats.low}</span>
            <span className="text-[11px] text-slate-400">Backlog</span>
          </div>
          {filterPriority === 'low' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-500" />
          )}
        </button>
      </div>

      {/* Advanced Filtering & Controls Bar */}
      <div className="p-4 rounded-3xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-sm space-y-3.5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search input */}
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by title, description, department, or deliverables..."
              className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Dropdown Selectors */}
          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            {/* Department Filter */}
            <div className="relative shrink-0">
              <select
                value={filterDepartment}
                onChange={e => setFilterDepartment(e.target.value)}
                className="pl-3 pr-8 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>

            {/* Sort Filter */}
            <div className="relative shrink-0">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as SortOption)}
                className="pl-7 pr-8 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer"
              >
                <option value="priority_desc">Priority (Highest First)</option>
                <option value="priority_asc">Priority (Lowest First)</option>
                <option value="due_date">Due Date (Earliest)</option>
                <option value="created_recent">Recently Created</option>
                <option value="title_asc">Title (A-Z)</option>
              </select>
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5 pointer-events-none" />
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Status Pills */}
        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 w-full sm:w-auto">
            <span className="text-[11px] text-slate-500 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              <span>Status:</span>
            </span>
            {statusCategories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilterStatus(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 transition-all ${
                  filterStatus === cat.id
                    ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Results count & Clear All */}
          <div className="flex items-center gap-2 text-xs text-slate-400 shrink-0">
            <span>
              Showing <strong className="text-white font-mono">{filteredTasks.length}</strong> of{' '}
              <span className="font-mono">{tasks.length}</span> tasks
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium flex items-center gap-1 transition-colors"
              >
                <X className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center bg-slate-900/30 rounded-3xl border border-slate-800/50 text-xs text-slate-400 backdrop-blur-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/60 flex items-center justify-center mx-auto text-slate-500">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-medium text-slate-300 text-sm">No tasks match your selected filter criteria.</p>
              <p className="text-slate-500">Try loosening your priority, status, or search filters to display tasks.</p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map(t => {
            const assignedEmp = employees.find(e => e.id === t.assignedEmployeeId);
            const parentGoal = goals.find(g => g.id === t.goalId);
            const isExpanded = expandedTaskId === t.id;

            return (
              <div
                key={t.id}
                className={`p-5 sm:p-6 rounded-3xl bg-slate-900/40 border border-slate-800/60 hover:border-slate-700/80 transition-all space-y-3.5 backdrop-blur-sm shadow-sm ${getCardPriorityAccentClass(
                  t.priority
                )}`}
              >
                {/* Header Row: Badges, Priority Meter & Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Priority Indicator Badge */}
                      {renderPriorityIndicator(t.priority)}

                      {/* Status Badge */}
                      {getStatusBadge(t.status)}

                      <span className="text-slate-600 text-xs">•</span>
                      <span className="text-slate-400 text-xs font-medium">{t.department}</span>

                      {parentGoal && (
                        <span
                          onClick={() => onNavigate('goals', parentGoal.id)}
                          className="px-2.5 py-0.5 rounded-full text-[10px] bg-slate-950/80 text-indigo-300 border border-indigo-900/40 hover:border-indigo-500/50 cursor-pointer transition-colors"
                          title={`Parent Goal: ${parentGoal.title}`}
                        >
                          Goal: {parentGoal.title.slice(0, 32)}...
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-base text-slate-100 mt-1">{t.title}</h3>
                  </div>

                  {/* Assigned Employee & Action Buttons */}
                  <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                    {assignedEmp && (
                      <button
                        type="button"
                        onClick={() => onSelectEmployee(assignedEmp)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 cursor-pointer hover:border-indigo-500/50 transition-colors"
                        title={`Assigned to ${assignedEmp.name} (${assignedEmp.codeName})`}
                      >
                        <img
                          src={assignedEmp.avatar}
                          alt={assignedEmp.name}
                          referrerPolicy="no-referrer"
                          className="w-5 h-5 rounded-lg object-cover"
                        />
                        <span className="text-xs font-semibold text-slate-200">{assignedEmp.codeName}</span>
                      </button>
                    )}

                    {/* Status Transition Action Buttons */}
                    {(t.status === 'planned' || t.status === 'queued' || t.status === 'assigned') && (
                      <button
                        type="button"
                        onClick={() => onTransitionTask(t.id, 'in_progress', 'Started execution by Founder directive.')}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Task</span>
                      </button>
                    )}

                    {t.status === 'in_progress' && (
                      <button
                        type="button"
                        onClick={() => onTransitionTask(t.id, 'completed', 'Completed by Founder verification.')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Completed</span>
                      </button>
                    )}

                    {t.status === 'awaiting_approval' && (
                      <button
                        type="button"
                        onClick={() => onNavigate('approvals', t.approvalId)}
                        className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Review Approval</span>
                      </button>
                    )}

                    {t.status === 'failed' && (
                      <button
                        type="button"
                        onClick={() => onTransitionTask(t.id, 'in_progress', 'Retried by Founder override.')}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/70">
                  {t.description}
                </p>

                {/* Deliverables and Footer */}
                <div className="pt-3 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[11px] text-slate-500">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-slate-400">Deliverables:</span>
                    {t.deliverables && t.deliverables.length > 0 ? (
                      t.deliverables.map((d, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-0.5 rounded-full bg-slate-950/80 text-slate-300 border border-slate-800 text-[10px]"
                        >
                          {d}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-600">None specified</span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="flex items-center gap-1 text-slate-400">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      <span>Due: {t.dueDate}</span>
                    </span>

                    {t.performanceResult && (
                      <span className="text-emerald-400 font-medium flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>Score: {t.performanceResult.accuracyScore}%</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpandedTaskId(isExpanded ? null : t.id)}
                      className="text-indigo-400 hover:text-indigo-300 text-[11px] font-sans font-medium transition-colors"
                    >
                      {isExpanded ? 'Hide Details' : 'Details'}
                    </button>
                  </div>
                </div>

                {/* Expandable Details Section */}
                {isExpanded && (
                  <div className="pt-3 mt-2 border-t border-slate-800/60 space-y-3 text-xs bg-slate-950/50 p-3.5 rounded-2xl border border-slate-800/70">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Required Capabilities:</span>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {t.requiredCapabilities && t.requiredCapabilities.length > 0 ? (
                            t.requiredCapabilities.map(cap => (
                              <span key={cap} className="px-2 py-0.5 rounded-md bg-indigo-950/40 text-indigo-300 border border-indigo-900/50 font-mono text-[10px]">
                                {cap}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-500 text-[11px]">No external CONNECT capability required</span>
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Task Inputs:</span>
                        <pre className="mt-1 p-2 rounded-lg bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-300 overflow-x-auto max-h-24">
                          {JSON.stringify(t.inputs || {}, null, 2)}
                        </pre>
                      </div>
                    </div>

                    {t.errorInfo && (
                      <div className="p-2.5 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-[11px] flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                        <div>
                          <strong>Error [{t.errorInfo.code}]:</strong> {t.errorInfo.message}
                          <div className="text-[10px] text-rose-400/70 mt-0.5 font-mono">{t.errorInfo.timestamp}</div>
                        </div>
                      </div>
                    )}

                    {t.performanceResult && (
                      <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                        <strong className="text-slate-300">Execution Summary:</strong> {t.performanceResult.summary} (Elapsed: {t.performanceResult.timeTakenSeconds}s)
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

