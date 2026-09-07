import React, { useState } from 'react';
import {
  Target,
  Plus,
  Sparkles,
  Bot,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  Layers,
  ChevronRight
} from 'lucide-react';
import { CompanyGoal, AIEmployee } from '../types';

interface GoalsViewProps {
  goals: CompanyGoal[];
  employees: AIEmployee[];
  onCreateGoal: (data: Partial<CompanyGoal>) => Promise<any>;
  onDecomposeGoal: (directive: string) => Promise<any>;
  onNavigate: (view: string, id?: string) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  employees,
  onCreateGoal,
  onDecomposeGoal,
  onNavigate
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<any>('REVENUE');
  const [newTarget, setNewTarget] = useState('');
  const [newDeadline, setNewDeadline] = useState('2026-10-31');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [decomposingGoalId, setDecomposingGoalId] = useState<string | null>(null);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onCreateGoal({
        title: newTitle,
        description: newDesc,
        category: newCategory,
        targetMetric: newTarget || '100%',
        currentMetric: '0%',
        deadline: newDeadline,
        priority: 'HIGH',
        progress: 0,
        ownerEmployeeId: 'emp-atlas'
      });
      setShowCreateModal(false);
      setNewTitle('');
      setNewDesc('');
      setNewTarget('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDecomposeWithAtlas = async (goal: CompanyGoal) => {
    try {
      setDecomposingGoalId(goal.id);
      await onDecomposeGoal(`Decompose objective: ${goal.title}. Description: ${goal.description}`);
      onNavigate('command_center');
    } catch (err) {
      console.error(err);
    } finally {
      setDecomposingGoalId(null);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <Target className="w-6 h-6 text-indigo-400" />
            <span>Company Goals & Strategic Directives</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Define corporate targets. ATLAS decomposes each goal into measurable sub-goals and assigns tasks to specialized AI Employees.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-xl shadow-indigo-600/20 transition-all active:scale-[0.98] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Corporate Goal</span>
        </button>
      </div>

      {/* Goals Cards */}
      <div className="space-y-5">
        {goals.map(goal => {
          const ownerEmp = employees.find(e => e.id === goal.ownerEmployeeId);
          const isDecomposing = decomposingGoalId === goal.id;

          return (
            <div
              key={goal.id}
              className="p-6 sm:p-7 rounded-3xl bg-slate-900/40 border border-slate-800/50 space-y-4 shadow-sm backdrop-blur-sm hover:border-slate-700/60 transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-mono">
                      {goal.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-slate-800/80 text-slate-300 border border-slate-700 font-mono">
                      {goal.priority} PRIORITY
                    </span>
                    <span className="text-xs text-slate-500 font-mono">Deadline: {goal.deadline}</span>
                  </div>
                  <h3 className="font-bold text-base text-white">{goal.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">{goal.description}</p>
                </div>

                <div className="flex flex-col items-end shrink-0 gap-2.5">
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Current vs Target</div>
                    <div className="text-base font-bold font-mono text-indigo-400">
                      {goal.currentMetric} <span className="text-slate-600 font-normal">/</span> {goal.targetMetric}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDecomposeWithAtlas(goal)}
                    disabled={isDecomposing}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 text-indigo-200 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-[0.98]"
                  >
                    <Bot className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{isDecomposing ? 'Decomposing...' : 'Decompose with ATLAS'}</span>
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-300 font-mono">
                  <span>Progress Velocity</span>
                  <span className="text-indigo-400">{goal.progress}% Completed</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </div>

              {/* Sub-goals list */}
              {goal.subGoals.length > 0 && (
                <div className="pt-3.5 border-t border-slate-800/60 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-300">Tactical Sub-Goals Decomposed by ATLAS</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {goal.subGoals.map(sg => {
                      const emp = employees.find(e => e.id === sg.assignedEmployeeId);
                      return (
                        <div
                          key={sg.id}
                          className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-indigo-400 text-[10px] uppercase font-mono">
                              {emp?.codeName || 'AI Specialist'}
                            </span>
                            <span className="text-emerald-400 font-medium text-[11px] font-mono">{sg.target}</span>
                          </div>
                          <div className="font-medium text-slate-200">{sg.title}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Estimated business impact */}
              {goal.estimatedImpact && (
                <div className="text-xs text-emerald-400 font-medium flex items-center gap-1.5 pt-1">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  <span>Projected Impact: {goal.estimatedImpact}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Create Goal Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-950/95 border border-slate-800 rounded-3xl max-w-lg w-full p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-400" />
                <span>Create Company Strategic Goal</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Goal Headline</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Expand blended ROAS from 3.2x to 4.2x"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Description & Strategic Context</label>
                <textarea
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Describe the business rationale, expected impact, and key constraints..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">Category</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="REVENUE">REVENUE</option>
                    <option value="GROWTH">GROWTH</option>
                    <option value="OPERATIONS">OPERATIONS</option>
                    <option value="PRODUCT">PRODUCT</option>
                    <option value="CUSTOMER">CUSTOMER</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1.5">Target Metric</label>
                  <input
                    type="text"
                    value={newTarget}
                    onChange={e => setNewTarget(e.target.value)}
                    placeholder="e.g. $520,000 GMV"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Target Deadline</label>
                <input
                  type="date"
                  value={newDeadline}
                  onChange={e => setNewDeadline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-3.5 border-t border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-2 shadow-xl shadow-indigo-600/20 transition-all active:scale-[0.98]"
                >
                  {isSubmitting ? 'Creating...' : 'Create Corporate Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
