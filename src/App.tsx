import React, { useState, useEffect } from 'react';
import {
  fetchHQState,
  executeFounderCommand,
  decideApproval,
  transitionTaskStatus,
  createCompanyGoal,
  createAIEmployee,
  dispatchCapability,
  chatWithAgent,
  markNotificationRead
} from './lib/api';
import {
  HQState,
  AIEmployee,
  Task,
  ApprovalRequest,
  CompanyGoal,
  TaskStatus
} from './types';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { CommandCenterView } from './components/CommandCenterView';
import { AtlasCeoView } from './components/AtlasCeoView';
import { WorkforceView } from './components/WorkforceView';
import { DepartmentsView } from './components/DepartmentsView';
import { TasksView } from './components/TasksView';
import { GoalsView } from './components/GoalsView';
import { ApprovalsView } from './components/ApprovalsView';
import { WorkflowsView } from './components/WorkflowsView';
import { DecisionsRecommendationsView } from './components/DecisionsRecommendationsView';
import { ConnectCapabilitiesView } from './components/ConnectCapabilitiesView';
import { AgentActivityView } from './components/AgentActivityView';
import { MemoryBusinessBrainView } from './components/MemoryBusinessBrainView';
import { PerformanceView } from './components/PerformanceView';
import { ScheduledJobsView } from './components/ScheduledJobsView';
import { AuditObservabilityView } from './components/AuditObservabilityView';
import { SettingsView } from './components/SettingsView';
import { VoiceAgentView } from './components/VoiceAgentView';
import { EmployeeWorkspaceModal } from './components/EmployeeWorkspaceModal';
import { ChatModal } from './components/ChatModal';
import { Radio, AlertCircle } from 'lucide-react';

export default function App() {
  const [state, setState] = useState<HQState | null>(null);
  const [currentView, setCurrentView] = useState<string>('command_center');
  const [selectedEmployee, setSelectedEmployee] = useState<AIEmployee | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initial load
  const loadState = async () => {
    try {
      setIsLoading(true);
      const data = await fetchHQState();
      setState(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to load HQ state:', err);
      setError('Unable to link to ADORBEE AI HQ engine. Dev server may still be initializing.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadState();
  }, []);

  // Handlers
  const handleSendCommand = async (cmd: string) => {
    const res = await executeFounderCommand(cmd);
    await loadState();
    return res;
  };

  const handleDecideApproval = async (id: string, decision: 'approved' | 'rejected', notes?: string) => {
    const res = await decideApproval(id, decision, notes);
    await loadState();
    return res;
  };

  const handleTransitionTask = async (id: string, newStatus: TaskStatus, details?: string) => {
    const res = await transitionTaskStatus(id, newStatus, details);
    await loadState();
    return res;
  };

  const handleCreateGoal = async (data: Partial<CompanyGoal>) => {
    const res = await createCompanyGoal(data);
    await loadState();
    return res;
  };

  const handleCreateEmployee = async (data: Partial<AIEmployee>) => {
    const res = await createAIEmployee(data);
    await loadState();
    return res;
  };

  const handleDispatchCapability = async (capability: string, payload: any) => {
    const res = await dispatchCapability(capability, payload);
    await loadState();
    return res;
  };

  const handleChat = async (agentId: string, message: string) => {
    const res = await chatWithAgent(agentId, message);
    return res.response;
  };

  const handleMarkNotificationRead = async (id: string) => {
    await markNotificationRead(id);
    if (state) {
      setState({
        ...state,
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
      });
    }
  };

  const handleNavigate = (view: string, subId?: string) => {
    setCurrentView(view);
    if (subId && view === 'workforce') {
      const emp = state?.employees.find(e => e.id === subId);
      if (emp) setSelectedEmployee(emp);
    }
  };

  const handleTriggerWorkflow = async (workflowName: string) => {
    await executeFounderCommand(`Execute autonomous workflow: ${workflowName}`);
    await loadState();
  };

  const handleTriggerJob = async (jobName: string) => {
    await executeFounderCommand(`Run scheduled operation: ${jobName}`);
    await loadState();
  };

  if (isLoading && !state) {
    return (
      <div className="min-h-screen bg-[#0b0f17] text-white flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center">
          <Radio className="w-6 h-6 animate-pulse text-indigo-400" />
        </div>
        <div className="text-center space-y-1">
          <div className="font-display font-bold text-lg text-white">ADORBEE AI HQ</div>
          <div className="text-xs text-slate-400">Synchronizing AI Workforce & CONNECT contracts...</div>
        </div>
      </div>
    );
  }

  if (error && !state) {
    return (
      <div className="min-h-screen bg-[#0b0f17] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500" />
        <h2 className="text-lg font-bold">Initialization Exception</h2>
        <p className="text-xs text-slate-400 max-w-md">{error}</p>
        <button
          onClick={loadState}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
        >
          Retry Synchronization
        </button>
      </div>
    );
  }

  if (!state) return null;

  const atlasEmployee = state.employees.find(e => e.id === 'emp-atlas' || e.codeName === 'ATLAS') || state.employees[0];
  const pendingApprovalsCount = state.approvals.filter(a => a.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 flex flex-col font-body antialiased selection:bg-indigo-500/30 selection:text-indigo-200 relative overflow-hidden">
      {/* Top Navbar */}
      <Navbar
        pendingApprovals={state.approvals.filter(a => a.status === 'pending')}
        notifications={state.notifications}
        onNavigate={handleNavigate}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenVoice={() => setCurrentView('voice')}
        onMarkNotificationRead={handleMarkNotificationRead}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Subtle ambient Sleek Interface lighting */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

        {/* Sidebar */}
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          pendingApprovalsCount={pendingApprovalsCount}
        />

        {/* Dynamic Viewport with Sleek Interface radial gradient */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-10 relative z-10 bg-[radial-gradient(circle_at_top_right,_#1e1b4b_0%,_#020617_45%)]">
          <div className="max-w-7xl mx-auto space-y-8">
            {currentView === 'command_center' && (
              <CommandCenterView
                businessContext={state.businessContext}
                employees={state.employees}
                tasks={state.tasks}
                approvals={state.approvals}
                goals={state.goals}
                decisions={state.decisions}
                onSendCommand={handleSendCommand}
                onDecideApproval={handleDecideApproval}
                onNavigate={handleNavigate}
                onSelectEmployee={setSelectedEmployee}
              />
            )}

            {currentView === 'voice' && (
              <VoiceAgentView
                hqState={state}
                onRefreshState={loadState}
                onNavigate={handleNavigate}
              />
            )}

            {currentView === 'atlas' && (
              <AtlasCeoView
                atlas={atlasEmployee}
                employees={state.employees}
                goals={state.goals}
                tasks={state.tasks}
                approvals={state.approvals}
                decisions={state.decisions}
                onSendCommand={handleSendCommand}
                onNavigate={handleNavigate}
              />
            )}

            {currentView === 'workforce' && (
              <WorkforceView
                employees={state.employees}
                departments={state.departments}
                onSelectEmployee={setSelectedEmployee}
                onCreateEmployee={handleCreateEmployee}
                onNavigate={handleNavigate}
              />
            )}

            {currentView === 'departments' && (
              <DepartmentsView
                departments={state.departments}
                employees={state.employees}
                onSelectEmployee={setSelectedEmployee}
                onNavigate={handleNavigate}
              />
            )}

            {currentView === 'tasks' && (
              <TasksView
                tasks={state.tasks}
                employees={state.employees}
                goals={state.goals}
                onTransitionTask={handleTransitionTask}
                onNavigate={handleNavigate}
                onSelectEmployee={setSelectedEmployee}
              />
            )}

            {currentView === 'goals' && (
              <GoalsView
                goals={state.goals}
                employees={state.employees}
                onCreateGoal={handleCreateGoal}
                onDecomposeGoal={handleSendCommand}
                onNavigate={handleNavigate}
              />
            )}

            {currentView === 'approvals' && (
              <ApprovalsView
                approvals={state.approvals}
                onDecideApproval={handleDecideApproval}
              />
            )}

            {currentView === 'workflows' && (
              <WorkflowsView
                employees={state.employees}
                onTriggerWorkflow={handleTriggerWorkflow}
              />
            )}

            {currentView === 'recommendations' && (
              <DecisionsRecommendationsView
                decisions={state.decisions}
                onNavigate={handleNavigate}
              />
            )}

            {currentView === 'capabilities' && (
              <ConnectCapabilitiesView
                capabilities={state.connectCapabilities}
                onDispatchCapability={handleDispatchCapability}
              />
            )}

            {currentView === 'activity' && (
              <AgentActivityView
                messages={state.agentMessages}
                employees={state.employees}
                onSelectEmployee={setSelectedEmployee}
              />
            )}

            {currentView === 'context' && (
              <MemoryBusinessBrainView
                businessContext={state.businessContext}
                memories={state.memories}
              />
            )}

            {currentView === 'performance' && (
              <PerformanceView
                employees={state.employees}
                tasks={state.tasks}
              />
            )}

            {currentView === 'scheduled' && (
              <ScheduledJobsView
                jobs={state.scheduledJobs}
                onTriggerJob={handleTriggerJob}
              />
            )}

            {currentView === 'audit' && (
              <AuditObservabilityView
                logs={state.auditLogs}
              />
            )}

            {currentView === 'settings' && (
              <SettingsView />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      {selectedEmployee && (
        <EmployeeWorkspaceModal
          employee={selectedEmployee}
          tasks={state.tasks}
          approvals={state.approvals}
          memories={state.memories}
          onClose={() => setSelectedEmployee(null)}
          onSendChat={handleChat}
        />
      )}

      <ChatModal
        isOpen={isChatOpen}
        employees={state.employees}
        onClose={() => setIsChatOpen(false)}
        onSendChat={handleChat}
      />
    </div>
  );
}

