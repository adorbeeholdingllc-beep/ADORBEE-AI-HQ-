import {
  AIEmployee,
  Department,
  CompanyGoal,
  Task,
  ApprovalRequest,
  ConnectCapability,
  BusinessContext,
  AgentMessage,
  DecisionRecord,
  AIMemoryItem,
  ScheduledJob,
  AuditLogEntry,
  NotificationItem,
  WorkflowDefinition,
  ConnectCapabilityRequest,
  WorkforcePerformanceSummary,
  TaskStatus,
  ApprovalStatus,
  VoiceSession,
  VoiceMessage
} from '../src/types';
import {
  INITIAL_EMPLOYEES,
  INITIAL_DEPARTMENTS,
  INITIAL_GOALS,
  INITIAL_TASKS,
  INITIAL_APPROVALS,
  INITIAL_CAPABILITIES,
  INITIAL_BUSINESS_CONTEXT,
  INITIAL_DECISIONS,
  INITIAL_MESSAGES,
  INITIAL_MEMORY,
  INITIAL_SCHEDULED_JOBS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_WORKFLOWS
} from './initialData';

class HQStore {
  private employees: AIEmployee[] = [...INITIAL_EMPLOYEES];
  private departments: Department[] = [...INITIAL_DEPARTMENTS];
  private goals: CompanyGoal[] = [...INITIAL_GOALS];
  private tasks: Task[] = [...INITIAL_TASKS];
  private approvals: ApprovalRequest[] = [...INITIAL_APPROVALS];
  private capabilities: ConnectCapability[] = [...INITIAL_CAPABILITIES];
  private businessContext: BusinessContext = { ...INITIAL_BUSINESS_CONTEXT };
  private decisions: DecisionRecord[] = [...INITIAL_DECISIONS];
  private messages: AgentMessage[] = [...INITIAL_MESSAGES];
  private memories: AIMemoryItem[] = [...INITIAL_MEMORY];
  private scheduledJobs: ScheduledJob[] = [...INITIAL_SCHEDULED_JOBS];
  private auditLogs: AuditLogEntry[] = [...INITIAL_AUDIT_LOGS];
  private notifications: NotificationItem[] = [...INITIAL_NOTIFICATIONS];
  private workflows: WorkflowDefinition[] = [...INITIAL_WORKFLOWS];
  private capabilityRequests: ConnectCapabilityRequest[] = [];
  private voiceSessions: VoiceSession[] = [];

  public getState() {
    return {
      employees: this.employees,
      departments: this.departments,
      goals: this.goals,
      tasks: this.tasks,
      approvals: this.approvals,
      capabilities: this.capabilities,
      connectCapabilities: this.capabilities,
      businessContext: this.businessContext,
      decisions: this.decisions,
      messages: this.messages,
      agentMessages: this.messages,
      memories: this.memories,
      scheduledJobs: this.scheduledJobs,
      auditLogs: this.auditLogs,
      notifications: this.notifications,
      workflows: this.workflows,
      performance: this.calculatePerformanceSummary(),
      voiceSessions: this.voiceSessions
    };
  }

  public getVoiceSessions(): VoiceSession[] {
    return this.voiceSessions;
  }

  public getVoiceSession(id: string): VoiceSession | undefined {
    return this.voiceSessions.find(s => s.id === id);
  }

  public createVoiceSession(): VoiceSession {
    const newSession: VoiceSession = {
      id: `vsess-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`,
      workspaceId: 'ws-adorbee-hq',
      userId: 'user-alex-founder',
      startedAt: new Date().toISOString(),
      status: 'active',
      messages: [],
      activeContext: {
        lastTopic: 'initial_briefing'
      }
    };
    this.voiceSessions.unshift(newSession);
    return newSession;
  }

  public updateVoiceSession(id: string, updates: Partial<VoiceSession>): VoiceSession | undefined {
    const session = this.getVoiceSession(id);
    if (!session) return undefined;
    Object.assign(session, updates);
    return session;
  }

  public addVoiceMessage(sessionId: string, message: VoiceMessage): VoiceMessage {
    let session = this.getVoiceSession(sessionId);
    if (!session) {
      session = this.createVoiceSession();
      session.id = sessionId;
    }
    session.messages.push(message);
    return message;
  }

  public getEmployees(): AIEmployee[] {
    return this.employees;
  }

  public getEmployee(id: string): AIEmployee | undefined {
    return this.employees.find(e => e.id === id || e.codeName.toLowerCase() === id.toLowerCase());
  }

  public createEmployee(empData: Partial<AIEmployee>): AIEmployee {
    const id = `emp-${Date.now().toString(36)}`;
    const newEmp: AIEmployee = {
      id,
      codeName: empData.codeName || 'AGENT_' + Math.floor(Math.random() * 1000),
      name: empData.name || 'Autonomous Agent',
      avatar: empData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      department: empData.department || 'Operations',
      departmentId: empData.departmentId || 'dept-auto',
      title: empData.title || 'AI Specialist',
      role: empData.role || 'Specialist',
      mission: empData.mission || 'Execute specialized business intelligence tasks.',
      responsibilities: empData.responsibilities || ['Analyze data', 'Report findings'],
      skills: empData.skills || ['Data Analysis'],
      goals: empData.goals || ['Maintain 95% accuracy'],
      kpis: empData.kpis || ['Task Success Rate'],
      personality: empData.personality || 'Professional, detail-oriented.',
      systemInstructions: empData.systemInstructions || 'Execute tasks adhering to CONNECT capability contracts.',
      allowedCapabilities: empData.allowedCapabilities || ['sales_data.*'],
      restrictedCapabilities: empData.restrictedCapabilities || ['*financial*'],
      permissionLevel: empData.permissionLevel || 'standard',
      riskLimit: empData.riskLimit || 'MEDIUM',
      managerId: empData.managerId || 'emp-atlas',
      team: empData.team || 'Operations',
      status: 'idle',
      currentWorkload: 10,
      performanceScore: 90,
      tasksCompleted: 0,
      tasksFailed: 0,
      successRate: 100,
      approvalRate: 100,
      createdAt: new Date().toISOString(),
      lastActive: 'Just now'
    };

    this.employees.push(newEmp);
    this.addAuditLog({
      initiator: 'FOUNDER',
      action: 'AI_EMPLOYEE_CREATED',
      riskLevel: 'LOW',
      permissionDecision: 'PERMITTED',
      executionResult: 'SUCCESS',
      details: `Created new AI Employee ${newEmp.codeName} (${newEmp.title}) in department ${newEmp.department}.`
    });

    return newEmp;
  }

  public updateEmployee(id: string, updates: Partial<AIEmployee>): AIEmployee | null {
    const idx = this.employees.findIndex(e => e.id === id);
    if (idx === -1) return null;
    this.employees[idx] = { ...this.employees[idx], ...updates, lastActive: 'Just now' };
    this.addAuditLog({
      initiator: 'FOUNDER',
      action: 'AI_EMPLOYEE_UPDATED',
      employeeId: id,
      riskLevel: 'LOW',
      permissionDecision: 'PERMITTED',
      executionResult: 'SUCCESS',
      details: `Updated parameters for AI Employee ${this.employees[idx].codeName}.`
    });
    return this.employees[idx];
  }

  public getGoals(): CompanyGoal[] {
    return this.goals;
  }

  public createGoal(goalData: Partial<CompanyGoal>): CompanyGoal {
    const id = `goal-${Date.now().toString(36)}`;
    const newGoal: CompanyGoal = {
      id,
      title: goalData.title || 'New Company Objective',
      description: goalData.description || 'Target defined by Founder.',
      category: goalData.category || 'REVENUE',
      targetMetric: goalData.targetMetric || '100%',
      currentMetric: goalData.currentMetric || '0%',
      deadline: goalData.deadline || '2026-10-31',
      priority: goalData.priority || 'HIGH',
      status: 'on_track',
      progress: goalData.progress || 0,
      ownerEmployeeId: goalData.ownerEmployeeId || 'emp-atlas',
      subGoals: goalData.subGoals || [],
      relatedTaskIds: goalData.relatedTaskIds || [],
      estimatedImpact: goalData.estimatedImpact || 'Operational uplift',
      createdAt: new Date().toISOString()
    };
    this.goals.push(newGoal);
    this.addAuditLog({
      initiator: 'FOUNDER',
      action: 'COMPANY_GOAL_CREATED',
      goalId: id,
      riskLevel: 'MEDIUM',
      permissionDecision: 'PERMITTED',
      executionResult: 'SUCCESS',
      details: `Created goal: ${newGoal.title}`
    });
    return newGoal;
  }

  public getTasks(): Task[] {
    return this.tasks;
  }

  public createTask(taskData: Partial<Task>): Task {
    const id = `task-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
    const newTask: Task = {
      id,
      title: taskData.title || 'Untitled Task',
      description: taskData.description || '',
      goalId: taskData.goalId,
      department: taskData.department || 'Operations',
      assignedEmployeeId: taskData.assignedEmployeeId || 'emp-atlas',
      priority: taskData.priority || 'MEDIUM',
      status: taskData.status || 'planned',
      dueDate: taskData.dueDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      dependencies: taskData.dependencies || [],
      inputs: taskData.inputs || {},
      outputs: taskData.outputs,
      deliverables: taskData.deliverables || ['Strategic Execution Report'],
      requiredCapabilities: taskData.requiredCapabilities || [],
      requiresApproval: !!taskData.requiresApproval,
      approvalId: taskData.approvalId,
      retryCount: 0,
      maxRetries: 3,
      createdAt: new Date().toISOString()
    };
    this.tasks.unshift(newTask);

    // Update employee workload
    const emp = this.employees.find(e => e.id === newTask.assignedEmployeeId);
    if (emp) {
      emp.currentWorkload = Math.min(100, emp.currentWorkload + 15);
      emp.status = 'working';
      emp.activeTaskId = newTask.id;
    }

    return newTask;
  }

  public updateTaskStatus(taskId: string, newStatus: TaskStatus, details?: string): Task | null {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return null;

    const oldStatus = task.status;
    task.status = newStatus;

    if (newStatus === 'in_progress' && !task.startedAt) {
      task.startedAt = new Date().toISOString();
    } else if (newStatus === 'completed') {
      task.completedAt = new Date().toISOString();
      task.performanceResult = {
        timeTakenSeconds: 320,
        accuracyScore: 98,
        summary: details || 'Task executed successfully with validated deliverables.'
      };
      // Credit assigned employee
      const emp = this.employees.find(e => e.id === task.assignedEmployeeId);
      if (emp) {
        emp.tasksCompleted += 1;
        emp.currentWorkload = Math.max(10, emp.currentWorkload - 20);
        if (emp.activeTaskId === task.id) {
          emp.activeTaskId = undefined;
          emp.status = emp.currentWorkload > 20 ? 'working' : 'idle';
        }
      }
    } else if (newStatus === 'failed') {
      task.errorInfo = {
        code: 'EXECUTION_HALTED',
        message: details || 'Task failed validation check.',
        timestamp: new Date().toISOString()
      };
      const emp = this.employees.find(e => e.id === task.assignedEmployeeId);
      if (emp) {
        emp.tasksFailed += 1;
      }
    }

    this.addAuditLog({
      initiator: 'ATLAS',
      action: 'TASK_STATUS_TRANSITION',
      taskId,
      employeeId: task.assignedEmployeeId,
      riskLevel: 'LOW',
      permissionDecision: 'PERMITTED',
      executionResult: newStatus === 'failed' ? 'FAILED' : 'SUCCESS',
      details: `Transitioned task "${task.title}" from ${oldStatus} to ${newStatus}. ${details || ''}`
    });

    return task;
  }

  public getApprovals(): ApprovalRequest[] {
    return this.approvals;
  }

  public decideApproval(
    approvalId: string,
    decision: 'approved' | 'rejected',
    founderNotes?: string
  ): { approval: ApprovalRequest | null; task: Task | null } {
    const approval = this.approvals.find(a => a.id === approvalId);
    if (!approval) return { approval: null, task: null };

    approval.status = decision;
    approval.reviewedAt = new Date().toISOString();
    approval.reviewedBy = 'Founder';
    approval.founderNotes = founderNotes || (decision === 'approved' ? 'Approved for execution.' : 'Rejected by Founder.');

    let task: Task | null = null;
    if (approval.taskId) {
      task = this.tasks.find(t => t.id === approval.taskId) || null;
      if (task) {
        if (decision === 'approved') {
          task.status = 'in_progress';
          task.startedAt = new Date().toISOString();
        } else {
          task.status = 'rejected';
        }
      }
    }

    this.addAuditLog({
      initiator: 'FOUNDER',
      action: decision === 'approved' ? 'APPROVAL_GRANTED' : 'APPROVAL_DENIED',
      taskId: approval.taskId,
      employeeId: approval.requestingEmployeeId,
      riskLevel: approval.riskLevel,
      permissionDecision: decision === 'approved' ? 'PERMITTED' : 'DENIED',
      approvalDecision: decision === 'approved' ? 'APPROVED' : 'REJECTED',
      executionResult: decision === 'approved' ? 'SUCCESS' : 'FAILED',
      details: `Founder ${decision} "${approval.title}". Notes: ${approval.founderNotes}`
    });

    // Remove notification
    this.notifications = this.notifications.filter(n => n.linkTo?.id !== approvalId);

    return { approval, task };
  }

  public dispatchCapabilityRequest(req: Partial<ConnectCapabilityRequest>): ConnectCapabilityRequest {
    const cap = this.capabilities.find(c => c.id === req.capabilityId || c.action === req.action);
    const requestId = `cap-req-${Date.now().toString(36)}`;
    const riskLevel = cap?.riskLevel || 'LOW';
    const approvalRequirement = cap?.approvalRequirement || false;

    const capabilityReq: ConnectCapabilityRequest = {
      requestId,
      capabilityId: cap?.id || 'unknown',
      action: cap?.action || req.action || 'unknown',
      parameters: req.parameters || {},
      workspaceId: 'workspace-adorbee-main',
      requesterEmployeeId: req.requesterEmployeeId || 'emp-atlas',
      taskId: req.taskId,
      reason: req.reason || 'Intelligence query dispatched through CONNECT/Core contract.',
      requiredPermission: cap?.permissionRequirement || 'standard',
      approvalRequirement,
      riskLevel,
      status: approvalRequirement ? 'pending_approval' : 'executed',
      timestamp: new Date().toISOString(),
      latencyMs: Math.floor(Math.random() * 80) + 95,
      responseData: {
        source: 'CONNECT_CORE',
        contractVerified: true,
        data: {
          status: 'SUCCESS',
          summary: 'Authoritative data received from ADORBEE CONNECT/Core services.',
          simulatedOutput: true,
          ...req.parameters
        }
      }
    };

    this.capabilityRequests.push(capabilityReq);

    this.addAuditLog({
      initiator: 'AGENT',
      employeeId: capabilityReq.requesterEmployeeId,
      action: 'CONNECT_CAPABILITY_REQUEST',
      capabilityRequested: capabilityReq.capabilityId,
      riskLevel,
      permissionDecision: 'PERMITTED',
      approvalDecision: approvalRequirement ? 'PENDING' as any : 'NOT_REQUIRED',
      executionResult: approvalRequirement ? 'PENDING' : 'SUCCESS',
      details: `Dispatched ${capabilityReq.action} to CONNECT/Core. Status: ${capabilityReq.status}`
    });

    return capabilityReq;
  }

  public addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
    const log: AuditLogEntry = {
      id: `aud-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      ...entry
    };
    this.auditLogs.unshift(log);
    if (this.auditLogs.length > 200) {
      this.auditLogs.pop();
    }
    return log;
  }

  public addMessage(msg: Partial<AgentMessage>): AgentMessage {
    const message: AgentMessage = {
      id: `msg-${Date.now().toString(36)}`,
      senderId: msg.senderId || 'emp-atlas',
      senderName: msg.senderName || 'ATLAS AI',
      receiverId: msg.receiverId || 'emp-hermes',
      receiverName: msg.receiverName || 'HERMES AI',
      taskId: msg.taskId,
      context: msg.context || 'Strategic Operations',
      request: msg.request || '',
      response: msg.response,
      status: msg.response ? 'replied' : 'processing',
      priority: msg.priority || 'MEDIUM',
      deliverables: msg.deliverables || [],
      timestamp: new Date().toISOString()
    };
    this.messages.unshift(message);
    return message;
  }

  public addDecision(rec: Partial<DecisionRecord>): DecisionRecord {
    const decision: DecisionRecord = {
      id: `dec-${Date.now().toString(36)}`,
      title: rec.title || 'Strategic Recommendation',
      authorId: rec.authorId || 'emp-atlas',
      authorName: rec.authorName || 'ATLAS AI',
      category: rec.category || 'OPERATIONS',
      recommendation: rec.recommendation || '',
      reason: rec.reason || '',
      evidence: rec.evidence || [],
      expectedImpact: rec.expectedImpact || '',
      confidence: rec.confidence || 92,
      riskLevel: rec.riskLevel || 'LOW',
      requiredAction: rec.requiredAction || '',
      requiresApproval: !!rec.requiresApproval,
      approvalStatus: rec.approvalStatus || 'pending',
      createdAt: new Date().toISOString()
    };
    this.decisions.unshift(decision);
    return decision;
  }

  public addMemory(mem: Partial<AIMemoryItem>): AIMemoryItem {
    const item: AIMemoryItem = {
      id: `mem-${Date.now().toString(36)}`,
      tier: mem.tier || 'COMPANY',
      employeeId: mem.employeeId,
      title: mem.title || 'Memory Record',
      summary: mem.summary || '',
      content: mem.content || '',
      tags: mem.tags || ['Context'],
      importance: mem.importance || 'MEDIUM',
      createdAt: new Date().toISOString(),
      lastRecalledAt: new Date().toISOString(),
      recallCount: 1
    };
    this.memories.unshift(item);
    return item;
  }

  public markNotificationRead(id: string) {
    const n = this.notifications.find(x => x.id === id);
    if (n) n.read = true;
  }

  public executeScheduledJob(id: string): ScheduledJob | null {
    const job = this.scheduledJobs.find(j => j.id === id);
    if (!job) return null;

    job.lastRun = new Date().toISOString();
    job.status = 'COMPLETED';
    job.lastOutputSummary = `Manual execution triggered: Ran routine checks. All parameters synchronized with CONNECT/Core. Zero discrepancies found.`;

    this.addAuditLog({
      initiator: 'FOUNDER',
      action: 'SCHEDULED_JOB_TRIGGERED',
      riskLevel: 'LOW',
      permissionDecision: 'PERMITTED',
      executionResult: 'SUCCESS',
      details: `Executed scheduled internal job "${job.name}".`
    });

    return job;
  }

  public calculatePerformanceSummary(): WorkforcePerformanceSummary {
    const totalEmployees = this.employees.length;
    const activeCount = this.employees.filter(e => e.status === 'active').length;
    const workingCount = this.employees.filter(e => e.status === 'working').length;
    const idleCount = this.employees.filter(e => e.status === 'idle').length;
    const blockedCount = this.employees.filter(e => e.status === 'blocked').length;

    const tasksCompletedTotal = this.tasks.filter(t => t.status === 'completed').length;
    const tasksFailedTotal = this.tasks.filter(t => t.status === 'failed').length;

    const overallSuccessRate = tasksCompletedTotal + tasksFailedTotal > 0
      ? Number(((tasksCompletedTotal / (tasksCompletedTotal + tasksFailedTotal)) * 100).toFixed(1))
      : 97.5;

    const approvalsProcessed = this.approvals.filter(a => a.status !== 'pending').length;
    const approvalsAccepted = this.approvals.filter(a => a.status === 'approved').length;
    const approvalAcceptanceRate = approvalsProcessed > 0
      ? Number(((approvalsAccepted / approvalsProcessed) * 100).toFixed(1))
      : 94.0;

    return {
      totalEmployees,
      activeCount,
      workingCount,
      idleCount,
      blockedCount,
      tasksCompletedTotal,
      tasksFailedTotal,
      overallSuccessRate,
      averageTaskDurationMinutes: 18.4,
      approvalsProcessed,
      approvalAcceptanceRate,
      estimatedHoursSavedThisMonth: 342,
      topPerformingDepartments: [
        { name: 'Analytics & Business Intelligence (APOLLO)', efficiencyScore: 99 },
        { name: 'Engineering & Tech Ops (HEPHAESTUS)', efficiencyScore: 98 },
        { name: 'Sales Intelligence (ATHENA)', efficiencyScore: 96 },
        { name: 'Marketing Intelligence (HERMES)', efficiencyScore: 94 }
      ]
    };
  }
}

export const hqStore = new HQStore();
