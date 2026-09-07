export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type TaskStatus =
  | 'backlog'
  | 'planned'
  | 'assigned'
  | 'queued'
  | 'in_progress'
  | 'waiting'
  | 'blocked'
  | 'awaiting_approval'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'in_review'
  | 'approved'
  | 'rejected';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | 'CRITICAL';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type EmployeeStatus = 'active' | 'working' | 'idle' | 'blocked' | 'offline';

export type PermissionLevel = 'read_only' | 'standard' | 'elevated' | 'executive';

export interface AIEmployee {
  id: string;
  codeName: string;
  name: string;
  avatar: string;
  department: string;
  departmentId: string;
  title: string;
  role: string;
  mission: string;
  responsibilities: string[];
  skills: string[];
  goals: string[];
  kpis: string[];
  personality: string;
  systemInstructions: string;
  allowedCapabilities: string[];
  restrictedCapabilities: string[];
  permissionLevel: PermissionLevel;
  riskLimit: RiskLevel;
  managerId: string | null;
  team: string;
  status: EmployeeStatus;
  currentWorkload: number; // 0-100%
  activeTaskId?: string;
  performanceScore: number; // 0-100
  tasksCompleted: number;
  tasksFailed: number;
  successRate: number; // %
  approvalRate: number; // %
  createdAt: string;
  lastActive: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  headEmployeeId: string;
  mission: string;
  employeeCount: number;
  activeTasks: number;
  completedTasks: number;
  riskTier: RiskLevel;
  color: string;
}

export interface CompanyGoal {
  id: string;
  title: string;
  description: string;
  category: 'REVENUE' | 'GROWTH' | 'OPERATIONS' | 'PRODUCT' | 'CUSTOMER' | 'EFFICIENCY';
  targetMetric: string;
  currentMetric: string;
  numericTarget?: number;
  numericCurrent?: number;
  unit?: string;
  deadline: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'on_track' | 'at_risk' | 'behind' | 'achieved';
  progress: number; // 0-100%
  ownerEmployeeId: string;
  subGoals: {
    id: string;
    title: string;
    target: string;
    progress: number;
    assignedEmployeeId: string;
  }[];
  relatedTaskIds: string[];
  estimatedImpact: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  goalId?: string;
  parentTaskId?: string;
  department: string;
  assignedEmployeeId: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  dependencies: string[]; // task IDs
  inputs: Record<string, any>;
  outputs?: Record<string, any>;
  deliverables?: string[];
  requiredCapabilities: string[];
  requiresApproval: boolean;
  approvalId?: string;
  retryCount: number;
  maxRetries: number;
  errorInfo?: {
    code: string;
    message: string;
    timestamp: string;
    stackPreview?: string;
  };
  performanceResult?: {
    timeTakenSeconds: number;
    accuracyScore: number;
    summary: string;
  };
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  reviewStatus?: 'pending' | 'passed' | 'revision_requested';
}

export interface ApprovalRequest {
  id: string;
  taskId: string;
  taskTitle: string;
  requestingEmployeeId: string;
  requestingEmployeeName: string;
  actionType: string;
  capabilityId: string;
  title: string;
  description: string;
  rationale: string;
  expectedImpact: string;
  riskLevel: RiskLevel;
  payload: Record<string, any>;
  status: ApprovalStatus;
  founderNotes?: string;
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  expiresAt: string;
}

export interface ConnectCapability {
  id: string;
  name: string;
  category: 'COMMERCE_DATA' | 'MARKETING_OPS' | 'INVENTORY_INTEL' | 'FINANCE_SUMMARY' | 'CUSTOMER_SIGNALS' | 'FULFILLMENT_OPS' | 'COMPLIANCE';
  description: string;
  action: string;
  inputSchema: Record<string, string>;
  outputSchema: Record<string, string>;
  permissionRequirement: PermissionLevel;
  approvalRequirement: boolean;
  riskLevel: RiskLevel;
  availability: 'ONLINE' | 'DEGRADED' | 'MAINTENANCE';
  version: string;
  sourceService: 'CONNECT_CORE';
}

export interface ConnectCapabilityRequest {
  requestId: string;
  capabilityId: string;
  action: string;
  parameters: Record<string, any>;
  workspaceId: string;
  requesterEmployeeId: string;
  taskId?: string;
  reason: string;
  requiredPermission: PermissionLevel;
  approvalRequirement: boolean;
  riskLevel: RiskLevel;
  status: 'pending_approval' | 'dispatched' | 'executed' | 'rejected' | 'failed';
  approvalId?: string;
  timestamp: string;
  responseData?: Record<string, any>;
  latencyMs?: number;
}

export interface AgentMessage {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  taskId?: string;
  context: string;
  request: string;
  response?: string;
  status: 'sent' | 'processing' | 'replied' | 'escalated';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  deliverables?: string[];
  timestamp: string;
}

export interface DecisionRecord {
  id: string;
  title: string;
  authorId: string;
  authorName: string;
  category: string;
  recommendation: string;
  reason: string;
  evidence: string[];
  expectedImpact: string;
  confidence: number; // 0-100%
  riskLevel: RiskLevel;
  requiredAction: string;
  requiresApproval: boolean;
  approvalStatus: ApprovalStatus;
  createdAt: string;
}

export interface BusinessContext {
  organizationName: string;
  connectedSince: string;
  connectCoreStatus: 'HEALTHY' | 'SYNCING' | 'OFFLINE';
  lastSyncTimestamp: string;
  revenue: {
    mtdGmv: number;
    targetGmv: number;
    growthMomPercent: number;
    mrr: number;
    aov: number;
    blendedRoas: number;
    currency: string;
  };
  inventoryHealth: {
    inStockSkus: number;
    lowStockSkus: number;
    stockoutRiskSkus: number;
    turnoverRatio: number;
  };
  fulfillment: {
    onTimeDeliveryRate: number; // %
    averageDispatchHours: number;
    carrierDisruptionsCount: number;
  };
  customerSignals: {
    activeNps: number;
    csatScore: number;
    churnRiskAccounts: number;
    repeatPurchaseRate: number; // %
  };
  alerts: {
    id: string;
    type: 'WARNING' | 'OPPORTUNITY' | 'CRITICAL';
    title: string;
    source: string;
    timestamp: string;
  }[];
}

export interface AIMemoryItem {
  id: string;
  tier: 'COMPANY' | 'WORKFORCE' | 'EMPLOYEE' | 'TASK' | 'DECISION';
  employeeId?: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  importance: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
  lastRecalledAt: string;
  recallCount: number;
}

export interface ScheduledJob {
  id: string;
  name: string;
  description: string;
  cadence: string;
  assignedEmployeeId: string;
  lastRun: string;
  nextRun: string;
  status: 'IDLE' | 'RUNNING' | 'COMPLETED' | 'ERROR';
  lastOutputSummary?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  initiator: 'FOUNDER' | 'ATLAS' | 'AGENT' | 'SYSTEM';
  employeeId?: string;
  employeeName?: string;
  action: string;
  taskId?: string;
  goalId?: string;
  capabilityRequested?: string;
  riskLevel: RiskLevel;
  permissionDecision: 'PERMITTED' | 'DENIED' | 'ESCALATED';
  approvalDecision?: 'APPROVED' | 'REJECTED' | 'NOT_REQUIRED';
  executionResult: 'SUCCESS' | 'FAILED' | 'PENDING';
  details: string;
}

export interface NotificationItem {
  id: string;
  type: 'APPROVAL_REQUIRED' | 'TASK_COMPLETED' | 'TASK_BLOCKED' | 'ANOMALY_DETECTED' | 'GOAL_MILESTONE' | 'SYSTEM_ALERT';
  title: string;
  message: string;
  riskLevel: RiskLevel;
  linkTo?: {
    view: string;
    id?: string;
  };
  timestamp: string;
  read: boolean;
}

export interface WorkforcePerformanceSummary {
  totalEmployees: number;
  activeCount: number;
  workingCount: number;
  idleCount: number;
  blockedCount: number;
  tasksCompletedTotal: number;
  tasksFailedTotal: number;
  overallSuccessRate: number;
  averageTaskDurationMinutes: number;
  approvalsProcessed: number;
  approvalAcceptanceRate: number;
  estimatedHoursSavedThisMonth: number;
  topPerformingDepartments: {
    name: string;
    efficiencyScore: number;
  }[];
}

export interface WorkflowStep {
  id: string;
  order: number;
  title: string;
  assignedEmployeeId: string;
  action: string;
  capabilityId?: string;
  requiresApproval: boolean;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'waiting_approval';
}

export interface WorkflowDefinition {
  id: string;
  title: string;
  triggerEvent: string;
  description: string;
  steps: WorkflowStep[];
  isActive: boolean;
  lastRun?: string;
}

export type VoiceState =
  | 'IDLE'
  | 'LISTENING'
  | 'PROCESSING'
  | 'THINKING'
  | 'EXECUTING'
  | 'WAITING_FOR_APPROVAL'
  | 'SPEAKING'
  | 'ERROR';

export interface VoiceMessage {
  id: string;
  sessionId: string;
  speaker: 'FOUNDER' | 'ATLAS' | string;
  speakerTitle?: string;
  speakerAvatar?: string;
  text: string;
  spokenSummary?: string;
  timestamp: string;
  messageType: 'command' | 'response' | 'handoff' | 'approval_prompt' | 'clarification' | 'task_created' | 'goal_created' | 'telemetry_report' | 'error';
  relatedTask?: string;
  relatedGoal?: string;
  relatedEmployee?: string;
  executionStatus?: 'NONE' | 'PENDING' | 'EXECUTING' | 'COMPLETED' | 'FAILED';
  approvalId?: string;
  capabilityAction?: string;
  cardPayload?: {
    type: 'briefing' | 'task' | 'goal' | 'approval' | 'telemetry' | 'employee_handoff' | 'blocked_tasks' | 'recommendation' | 'error';
    data: any;
  };
}

export interface VoiceSession {
  id: string;
  workspaceId: string;
  userId: string;
  startedAt: string;
  endedAt?: string;
  status: 'active' | 'completed' | 'paused';
  relatedEmployee?: string;
  relatedTask?: string;
  relatedGoal?: string;
  messages: VoiceMessage[];
  activeContext?: {
    lastTopic?: string;
    lastMetric?: string;
    targetGoalId?: string;
    targetEmployeeCode?: string;
    pendingConfirmation?: {
      actionType: 'CREATE_TASK' | 'CREATE_GOAL' | 'APPROVE_ACTION' | 'DELEGATE';
      payload: any;
      prompt: string;
    };
  };
}

export interface HQState {
  employees: AIEmployee[];
  departments: Department[];
  goals: CompanyGoal[];
  tasks: Task[];
  approvals: ApprovalRequest[];
  capabilities: ConnectCapability[];
  connectCapabilities: ConnectCapability[];
  businessContext: BusinessContext;
  decisions: DecisionRecord[];
  messages: AgentMessage[];
  agentMessages: AgentMessage[];
  memories: AIMemoryItem[];
  scheduledJobs: ScheduledJob[];
  auditLogs: AuditLogEntry[];
  notifications: NotificationItem[];
  workflows: WorkflowDefinition[];
  performance: WorkforcePerformanceSummary;
  voiceSessions?: VoiceSession[];
}

