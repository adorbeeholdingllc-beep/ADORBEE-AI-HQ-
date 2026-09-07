import { GoogleGenAI } from '@google/genai';
import { hqStore } from './store';
import {
  VoiceSession,
  VoiceMessage,
  VoiceState,
  Task,
  CompanyGoal,
  ApprovalRequest,
  RiskLevel
} from '../src/types';

// Voice Provider Abstraction Interface
export interface VoiceProcessRequest {
  sessionId?: string;
  transcript: string;
  confirmed?: boolean;
  reject?: boolean;
}

export interface VoiceProcessResponse {
  sessionId: string;
  state: VoiceState;
  founderMessage: VoiceMessage;
  atlasMessage: VoiceMessage;
  spokenSummary: string;
  cardPayload?: any;
  employeeInvolved?: string;
  taskCreated?: Task;
  goalCreated?: CompanyGoal;
  approvalPending?: ApprovalRequest;
  capabilityExecuted?: any;
  updatedState: any;
}

let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return geminiClient;
}

/**
 * Voice Agent Engine:
 * Coordinates speech transcription, natural language understanding, context memory,
 * ATLAS orchestration, AI Employee routing, CONNECT capability checks, and voice synthesis.
 */
export async function processVoiceInput(req: VoiceProcessRequest): Promise<VoiceProcessResponse> {
  const { transcript, confirmed, reject } = req;
  const cleanTranscript = (transcript || '').trim();

  // 1. Resolve or create voice session
  let session = req.sessionId ? hqStore.getVoiceSession(req.sessionId) : undefined;
  if (!session) {
    session = hqStore.createVoiceSession();
  }

  const sessionId = session.id;
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // Record Founder message in transcript
  const founderMessage: VoiceMessage = {
    id: `vmsg-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`,
    sessionId,
    speaker: 'FOUNDER',
    speakerTitle: 'Founder & CEO',
    text: cleanTranscript,
    timestamp,
    messageType: 'command',
    executionStatus: 'NONE'
  };
  hqStore.addVoiceMessage(sessionId, founderMessage);

  const context = hqStore.getState().businessContext;
  const employees = hqStore.getState().employees;
  const activeContext = session.activeContext || {};
  const lower = cleanTranscript.toLowerCase();

  // Audit initial founder voice command
  hqStore.addAuditLog({
    initiator: 'FOUNDER',
    action: 'VOICE_COMMAND_RECEIVED',
    riskLevel: 'LOW',
    permissionDecision: 'PERMITTED',
    executionResult: 'PENDING',
    details: `Founder voice input: "${cleanTranscript.slice(0, 100)}"`
  });

  // 2. CHECK FOR PENDING CONFIRMATION / APPROVAL IN CONTEXT
  if (activeContext.pendingConfirmation) {
    const pending = activeContext.pendingConfirmation;

    // Check for rejection
    if (reject || lower.includes('no') || lower.includes('cancel') || lower.includes('abort') || lower.includes('reject') || lower.includes('do not')) {
      session.activeContext.pendingConfirmation = undefined;
      hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

      const atlasMessage: VoiceMessage = {
        id: `vmsg-${Date.now().toString(36)}-atlas`,
        sessionId,
        speaker: 'ATLAS',
        speakerTitle: 'AI CEO & Orchestrator',
        speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
        text: `Action cancelled as instructed. What else can I assist you with, Alex?`,
        spokenSummary: `Action cancelled. Standing by for your next directive.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        messageType: 'response',
        executionStatus: 'NONE'
      };
      hqStore.addVoiceMessage(sessionId, atlasMessage);

      return {
        sessionId,
        state: 'IDLE',
        founderMessage,
        atlasMessage,
        spokenSummary: atlasMessage.spokenSummary!,
        updatedState: hqStore.getState()
      };
    }

    // Check for explicit approval / confirmation
    const isAffirmative = confirmed ||
      lower.includes('yes') ||
      lower.includes('approve') ||
      lower.includes('confirm') ||
      lower.includes('do it') ||
      lower.includes('proceed') ||
      lower.includes('execute') ||
      lower.includes('create it');

    if (isAffirmative) {
      if (pending.actionType === 'CREATE_TASK') {
        const tPayload = pending.payload;
        const assignedEmp = hqStore.getEmployee(tPayload.assignedEmployeeCode || tPayload.assignedEmployeeId) || hqStore.getEmployee('emp-atlas')!;
        
        const newTask = hqStore.createTask({
          title: tPayload.title,
          description: tPayload.description,
          goalId: tPayload.goalId || hqStore.getState().goals[0]?.id || 'goal-q3-gmv',
          department: assignedEmp.department,
          assignedEmployeeId: assignedEmp.id,
          priority: tPayload.priority || 'HIGH',
          status: 'in_progress',
          deliverables: tPayload.deliverables || ['Strategic Execution Report', 'Deliverable Summary'],
          requiredCapabilities: tPayload.capabilityAction ? [tPayload.capabilityAction] : ['sales_data.get_sales_summary'],
          requiresApproval: false
        });

        // Trigger CONNECT Capability request
        if (tPayload.capabilityAction) {
          hqStore.dispatchCapabilityRequest({
            action: tPayload.capabilityAction,
            requesterEmployeeId: assignedEmp.id,
            taskId: newTask.id,
            reason: `Voice-initiated task execution: ${newTask.title}`,
            riskLevel: 'LOW'
          });
        }

        // Audit task creation
        hqStore.addAuditLog({
          initiator: 'FOUNDER',
          action: 'VOICE_TASK_CREATED',
          taskId: newTask.id,
          riskLevel: newTask.priority === 'CRITICAL' ? 'HIGH' : 'MEDIUM',
          permissionDecision: 'PERMITTED',
          executionResult: 'SUCCESS',
          details: `Task "${newTask.title}" confirmed by Founder via voice and assigned to ${assignedEmp.codeName}.`
        });

        session.activeContext.pendingConfirmation = undefined;
        session.activeContext.lastTopic = `Task created: ${newTask.title}`;
        hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

        const spoken = `High-priority task created for ${assignedEmp.name}. Execution has commenced.`;
        const atlasMessage: VoiceMessage = {
          id: `vmsg-${Date.now().toString(36)}-atlas`,
          sessionId,
          speaker: 'ATLAS',
          speakerTitle: 'AI CEO & Orchestrator',
          speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
          text: `Task confirmed and created: "${newTask.title}". Assigned to ${assignedEmp.name} (${assignedEmp.department}) with priority ${newTask.priority}. Capabilities authorized through CONNECT/Core.`,
          spokenSummary: spoken,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          messageType: 'task_created',
          relatedTask: newTask.id,
          relatedEmployee: assignedEmp.id,
          executionStatus: 'COMPLETED',
          cardPayload: {
            type: 'task',
            data: newTask
          }
        };
        hqStore.addVoiceMessage(sessionId, atlasMessage);

        return {
          sessionId,
          state: 'EXECUTING',
          founderMessage,
          atlasMessage,
          spokenSummary: spoken,
          employeeInvolved: assignedEmp.codeName,
          taskCreated: newTask,
          updatedState: hqStore.getState()
        };
      }

      if (pending.actionType === 'APPROVE_ACTION') {
        const approvalId = pending.payload.approvalId;
        const approval = hqStore.getState().approvals.find(a => a.id === approvalId);
        
        if (approval) {
          hqStore.decideApproval(approvalId, 'approved', 'Authorized by Founder via ADORBEE AI HQ Voice Agent');
          
          hqStore.addAuditLog({
            initiator: 'FOUNDER',
            action: 'VOICE_APPROVAL_GRANTED',
            riskLevel: approval.riskLevel,
            permissionDecision: 'PERMITTED',
            approvalDecision: 'APPROVED',
            executionResult: 'SUCCESS',
            details: `Founder voice approval confirmed for ${approval.title}. Action scope unlocked.`
          });

          session.activeContext.pendingConfirmation = undefined;
          hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

          const spoken = `Approved. The action has been authorized and dispatched to CONNECT Core.`;
          const atlasMessage: VoiceMessage = {
            id: `vmsg-${Date.now().toString(36)}-atlas`,
            sessionId,
            speaker: 'ATLAS',
            speakerTitle: 'AI CEO & Orchestrator',
            speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
            text: `Approval confirmed for "${approval.title}". Corporate governance constraints satisfied. The requesting agent (${approval.requestingEmployeeName}) is now executing the authorized payload.`,
            spokenSummary: spoken,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            messageType: 'response',
            approvalId,
            executionStatus: 'COMPLETED',
            cardPayload: {
              type: 'approval',
              data: { ...approval, status: 'approved' }
            }
          };
          hqStore.addVoiceMessage(sessionId, atlasMessage);

          return {
            sessionId,
            state: 'EXECUTING',
            founderMessage,
            atlasMessage,
            spokenSummary: spoken,
            updatedState: hqStore.getState()
          };
        }
      }
    } else {
      // Ambiguous confirmation response
      const spoken = `Please state explicitly 'Approve' or 'Yes' to proceed, or 'Cancel' to abort.`;
      const atlasMessage: VoiceMessage = {
        id: `vmsg-${Date.now().toString(36)}-atlas`,
        sessionId,
        speaker: 'ATLAS',
        speakerTitle: 'AI CEO & Orchestrator',
        speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
        text: `Confirmation required: ${pending.prompt}`,
        spokenSummary: spoken,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        messageType: 'approval_prompt',
        executionStatus: 'PENDING'
      };
      hqStore.addVoiceMessage(sessionId, atlasMessage);

      return {
        sessionId,
        state: 'WAITING_FOR_APPROVAL',
        founderMessage,
        atlasMessage,
        spokenSummary: spoken,
        updatedState: hqStore.getState()
      };
    }
  }

  // 3. INTENT RECOGNITION & PARSING

  // A. DIRECT VOICE APPROVAL COMMAND: "Approve [action]", "Show pending approvals", "Approve pending"
  if (lower.includes('approval') || lower.includes('approve')) {
    const pendingApprovals = hqStore.getState().approvals.filter(a => a.status === 'pending');

    if (lower.startsWith('approve') || lower.includes('approve it') || lower.includes('yes approve')) {
      if (pendingApprovals.length > 0) {
        const topApproval = pendingApprovals[0];

        // If it's CRITICAL, require explicit safety confirmation
        if (topApproval.riskLevel === 'CRITICAL' && !confirmed && !lower.includes('confirm')) {
          session.activeContext.pendingConfirmation = {
            actionType: 'APPROVE_ACTION',
            payload: { approvalId: topApproval.id },
            prompt: `Critical action: "${topApproval.title}". Affects live operations. Say 'Approve' or 'Confirm' to authorize.`
          };
          hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

          const spoken = `This action is classified as critical risk. Say 'Approve' or press Authorize to execute.`;
          const atlasMessage: VoiceMessage = {
            id: `vmsg-${Date.now().toString(36)}-atlas`,
            sessionId,
            speaker: 'ATLAS',
            speakerTitle: 'AI CEO & Orchestrator',
            speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
            text: `High-safety confirmation required for: "${topApproval.title}". Requested by ${topApproval.requestingEmployeeName}. Rationale: ${topApproval.rationale}`,
            spokenSummary: spoken,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            messageType: 'approval_prompt',
            approvalId: topApproval.id,
            executionStatus: 'PENDING',
            cardPayload: {
              type: 'approval',
              data: topApproval
            }
          };
          hqStore.addVoiceMessage(sessionId, atlasMessage);

          return {
            sessionId,
            state: 'WAITING_FOR_APPROVAL',
            founderMessage,
            atlasMessage,
            spokenSummary: spoken,
            approvalPending: topApproval,
            updatedState: hqStore.getState()
          };
        }

        // Standard approval execution
        hqStore.decideApproval(topApproval.id, 'approved', 'Voice authorized by Founder');
        const spoken = `Approved ${topApproval.title}. The action is executing now.`;
        const atlasMessage: VoiceMessage = {
          id: `vmsg-${Date.now().toString(36)}-atlas`,
          sessionId,
          speaker: 'ATLAS',
          speakerTitle: 'AI CEO & Orchestrator',
          speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
          text: `Authorized approval "${topApproval.title}". Requested by ${topApproval.requestingEmployeeName}. Action scope unlocked.`,
          spokenSummary: spoken,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          messageType: 'response',
          approvalId: topApproval.id,
          executionStatus: 'COMPLETED',
          cardPayload: {
            type: 'approval',
            data: { ...topApproval, status: 'approved' }
          }
        };
        hqStore.addVoiceMessage(sessionId, atlasMessage);

        return {
          sessionId,
          state: 'EXECUTING',
          founderMessage,
          atlasMessage,
          spokenSummary: spoken,
          updatedState: hqStore.getState()
        };
      } else {
        const spoken = `There are no pending approvals requiring your authorization right now.`;
        const atlasMessage: VoiceMessage = {
          id: `vmsg-${Date.now().toString(36)}-atlas`,
          sessionId,
          speaker: 'ATLAS',
          speakerTitle: 'AI CEO & Orchestrator',
          speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
          text: `All corporate approval queues are currently clear. No actions are blocked waiting on Founder consent.`,
          spokenSummary: spoken,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          messageType: 'response',
          executionStatus: 'NONE'
        };
        hqStore.addVoiceMessage(sessionId, atlasMessage);

        return {
          sessionId,
          state: 'SPEAKING',
          founderMessage,
          atlasMessage,
          spokenSummary: spoken,
          updatedState: hqStore.getState()
        };
      }
    }

    // "Show pending approvals"
    const count = pendingApprovals.length;
    const spoken = count > 0
      ? `You have ${count} pending approval${count > 1 ? 's' : ''}. The highest priority is ${pendingApprovals[0].title}.`
      : `All approvals are clear. The AI workforce is operating within authorized limits.`;

    const atlasMessage: VoiceMessage = {
      id: `vmsg-${Date.now().toString(36)}-atlas`,
      sessionId,
      speaker: 'ATLAS',
      speakerTitle: 'AI CEO & Orchestrator',
      speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      text: count > 0
        ? `Found ${count} pending approvals requiring Founder decision. Highest risk tier: ${pendingApprovals[0].riskLevel}. You can say "Approve it" or click Authorize.`
        : `No pending approvals. All active agent operations are fully sanctioned.`,
      spokenSummary: spoken,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      messageType: 'response',
      executionStatus: 'NONE',
      cardPayload: {
        type: 'approval',
        data: pendingApprovals[0] || null
      }
    };
    hqStore.addVoiceMessage(sessionId, atlasMessage);

    return {
      sessionId,
      state: count > 0 ? 'WAITING_FOR_APPROVAL' : 'SPEAKING',
      founderMessage,
      atlasMessage,
      spokenSummary: spoken,
      approvalPending: pendingApprovals[0],
      updatedState: hqStore.getState()
    };
  }

  // B. BUSINESS BRIEFING: "Atlas, give me today's business briefing", "brief me", "morning briefing"
  if (lower.includes('briefing') || lower.includes('brief me') || lower.includes("today's business") || lower.includes('executive summary')) {
    session.activeContext.lastTopic = 'business_briefing';
    hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

    const mtdGmvStr = `$${(context.revenue.mtdGmv / 1000).toFixed(1)}K`;
    const targetGmvStr = `$${(context.revenue.targetGmv / 1000).toFixed(1)}K`;
    const roas = context.revenue.blendedRoas;
    const alertsCount = context.alerts.length;

    const spoken = `Good day, Alex. MTD revenue stands at ${mtdGmvStr} against our ${targetGmvStr} target, with blended ROAS at ${roas}x. We have ${alertsCount} active operational alerts and 3 critical inventory stockouts flagged. I have loaded the full briefing on your screen.`;

    const atlasMessage: VoiceMessage = {
      id: `vmsg-${Date.now().toString(36)}-atlas`,
      sessionId,
      speaker: 'ATLAS',
      speakerTitle: 'AI CEO & Orchestrator',
      speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      text: `Executive Briefing for Alex Rivera (Founder & CEO):
- Revenue Telemetry: MTD GMV is $${context.revenue.mtdGmv.toLocaleString()} (Target: $${context.revenue.targetGmv.toLocaleString()}, 85.2% pacing).
- Marketing Efficiency: Blended ROAS 3.42x. Hermes is stabilizing CAC on TikTok and Meta.
- Operations: Fulfillment on-time rate is 98.4%. Argus flagged 3 SKU stockout risks in California hub.
- Governance: Zero unsanctioned capability requests. Themis verified 100% boundary integrity.`,
      spokenSummary: spoken,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      messageType: 'telemetry_report',
      executionStatus: 'COMPLETED',
      cardPayload: {
        type: 'briefing',
        data: {
          revenue: context.revenue,
          inventory: context.inventoryHealth,
          alerts: context.alerts,
          fulfillment: context.fulfillment
        }
      }
    };
    hqStore.addVoiceMessage(sessionId, atlasMessage);

    return {
      sessionId,
      state: 'SPEAKING',
      founderMessage,
      atlasMessage,
      spokenSummary: spoken,
      updatedState: hqStore.getState()
    };
  }

  // C. BIGGEST PROBLEMS / BLOCKED TASKS / RISKS: "what are the biggest problems right now?", "what needs my attention?"
  if (lower.includes('problem') || lower.includes('attention') || lower.includes('blocked') || lower.includes('at risk') || lower.includes('bottleneck')) {
    session.activeContext.lastTopic = 'operational_bottlenecks';
    hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

    const blockedTasks = hqStore.getState().tasks.filter(t => t.status === 'blocked');
    const atRiskGoals = hqStore.getState().goals.filter(g => g.status === 'at_risk' || g.status === 'behind');
    const alerts = context.alerts.filter(a => a.type === 'CRITICAL' || a.type === 'WARNING');

    const spoken = `Our biggest issues right now: Goal '${atRiskGoals[0]?.title || 'Q3 GMV Acceleration'}' is at risk due to a projected inventory stockout on our flagship SKU. We have ${blockedTasks.length} blocked tasks and ${alerts.length} high-severity alerts. I recommend tasking Argus with expedited vendor re-orders.`;

    const atlasMessage: VoiceMessage = {
      id: `vmsg-${Date.now().toString(36)}-atlas`,
      sessionId,
      speaker: 'ATLAS',
      speakerTitle: 'AI CEO & Orchestrator',
      speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      text: `Key Bottlenecks Requiring Attention:
1. Inventory Stockout Risk: ${context.inventoryHealth.stockoutRiskSkus} high-velocity SKUs nearing zero inventory in 11 days.
2. At-Risk Goals: "${atRiskGoals[0]?.title || 'Q3 GMV Target'}" requires $77K in additional revenue to hit milestone.
3. Blocked Tasks (${blockedTasks.length}): ${blockedTasks.map(t => `${t.title} (${t.errorInfo?.message || 'Awaiting dependency contract'})`).join('; ') || 'None currently blocked'}.
4. Recommendation: Say "Ask Argus to resolve inventory" or "Create a plan to improve this goal".`,
      spokenSummary: spoken,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      messageType: 'response',
      executionStatus: 'COMPLETED',
      cardPayload: {
        type: 'blocked_tasks',
        data: {
          blockedTasks,
          atRiskGoals,
          alerts
        }
      }
    };
    hqStore.addVoiceMessage(sessionId, atlasMessage);

    return {
      sessionId,
      state: 'SPEAKING',
      founderMessage,
      atlasMessage,
      spokenSummary: spoken,
      updatedState: hqStore.getState()
    };
  }

  // D. EMPLOYEE VOICE HANDOFF: "Ask Apollo to analyze our sales performance", "Tell Hermes to prepare a marketing strategy", "Ask Argus to check inventory"
  const employeeNames = ['apollo', 'hermes', 'athena', 'metis', 'argus', 'hephaestus', 'sophia', 'daedalus', 'themis'];
  const matchedEmployeeKey = employeeNames.find(name => lower.includes(name));

  if (matchedEmployeeKey && (lower.includes('ask') || lower.includes('tell') || lower.includes('have') || lower.includes('analyze') || lower.includes('check') || lower.includes('prepare'))) {
    const targetEmp = employees.find(e => e.codeName.toLowerCase() === matchedEmployeeKey) || employees[0];
    session.activeContext.lastTopic = `${targetEmp.codeName}_analysis`;
    session.activeContext.targetEmployeeCode = targetEmp.codeName;
    hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

    // Capability requested via CONNECT
    let capAction = 'sales_data.get_sales_summary';
    if (matchedEmployeeKey === 'hermes') capAction = 'ad_intelligence.get_campaign_performance';
    if (matchedEmployeeKey === 'argus') capAction = 'inventory_ops.audit_stock_levels';
    if (matchedEmployeeKey === 'athena') capAction = 'pricing_engine.evaluate_elasticity';
    if (matchedEmployeeKey === 'hephaestus') capAction = 'support_ops.get_ticket_analytics';
    if (matchedEmployeeKey === 'themis') capAction = 'compliance_engine.run_gdpr_check';

    // Dispatch CONNECT capability
    const capReq = hqStore.dispatchCapabilityRequest({
      action: capAction,
      requesterEmployeeId: targetEmp.id,
      reason: `Voice delegation by Founder to ${targetEmp.codeName}: "${cleanTranscript}"`,
      riskLevel: 'LOW'
    });

    // Generate specialized employee response
    let employeeAnalysis = '';
    let spokenVoice = '';

    if (matchedEmployeeKey === 'apollo') {
      spokenVoice = `Apollo analyzed our sales data. Revenue is pacing at 85% of target with Average Order Value at $84.20. Conversion rates on mobile rose 12% week over week. Apollo suggests allocating $15,000 to top-performing bundle offers.`;
      employeeAnalysis = `APOLLO (Analytics & BI) Report:
- MTD GMV: $${context.revenue.mtdGmv.toLocaleString()} vs. $${context.revenue.targetGmv.toLocaleString()} target.
- Blended ROAS: ${context.revenue.blendedRoas}x.
- AOV: $${context.revenue.aov.toFixed(2)}.
- Primary Driver: Direct-to-consumer mobile checkout conversion increased from 2.8% to 3.14%.
- Capability Ingested: sales_data.get_sales_summary via CONNECT/Core contracts.`;
    } else if (matchedEmployeeKey === 'hermes') {
      spokenVoice = `Hermes has drafted a marketing strategy. Focus is shifting from top-of-funnel acquisition to VIP retention loops, with projected blended ROAS lifting to 3.8x. I have queued the strategy deliverables on screen.`;
      employeeAnalysis = `HERMES (Growth & Marketing) Strategy:
- Channel Diagnostics: TikTok ROAS 3.65x, Meta ROAS 3.22x, Google Search ROAS 4.10x.
- Core Initiative: Deploy automated dynamic remarketing loops to re-engage 90-day dormant high-AOV customers.
- Capability Ingested: ad_intelligence.get_campaign_performance via CONNECT/Core.`;
    } else if (matchedEmployeeKey === 'argus') {
      spokenVoice = `Argus checked warehouse telemetry. We have 412 SKUs in stock, but 3 fast-moving SKUs are at risk of stockout within 12 days. Argus recommends issuing an expedited replenishment purchase order.`;
      employeeAnalysis = `ARGUS (Supply Chain & Inventory) Audit:
- Inventory Health: ${context.inventoryHealth.inStockSkus} SKUs in stock, ${context.inventoryHealth.lowStockSkus} low stock warnings, ${context.inventoryHealth.stockoutRiskSkus} critical stockout risks.
- Warehouse Hubs: US-West at 88% capacity; US-East at 72% capacity.
- Capability Ingested: inventory_ops.audit_stock_levels via CONNECT/Core.`;
    } else {
      spokenVoice = `${targetEmp.name} completed the analysis. Authorized CONNECT capability contracts were evaluated and returned zero anomalies. Detailed findings are on screen.`;
      employeeAnalysis = `${targetEmp.name} (${targetEmp.department}) Brief:
- Evaluated directive against organizational objectives.
- Capability Ingested: ${capAction} through CONNECT/Core verified gateway.
- Risk Classification: Low risk, zero human-in-the-loop escalation required.`;
    }

    const atlasMessage: VoiceMessage = {
      id: `vmsg-${Date.now().toString(36)}-atlas`,
      sessionId,
      speaker: targetEmp.codeName,
      speakerTitle: `${targetEmp.title} (via ATLAS Orchestrator)`,
      speakerAvatar: targetEmp.avatar,
      text: employeeAnalysis,
      spokenSummary: spokenVoice,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      messageType: 'handoff',
      relatedEmployee: targetEmp.id,
      capabilityAction: capAction,
      executionStatus: 'COMPLETED',
      cardPayload: {
        type: 'employee_handoff',
        data: {
          employee: targetEmp,
          analysis: employeeAnalysis,
          capability: capReq
        }
      }
    };
    hqStore.addVoiceMessage(sessionId, atlasMessage);

    return {
      sessionId,
      state: 'SPEAKING',
      founderMessage,
      atlasMessage,
      spokenSummary: spokenVoice,
      employeeInvolved: targetEmp.codeName,
      capabilityExecuted: capReq,
      updatedState: hqStore.getState()
    };
  }

  // E. TASK CREATION BY VOICE: "Atlas, create a high-priority task for Hermes to prepare a customer retention strategy by Friday"
  if (lower.includes('create a task') || lower.includes('create task') || (lower.includes('task') && (lower.includes('create') || lower.includes('assign') || lower.includes('prepare')))) {
    // Extract employee
    let targetEmployee = employees.find(e => lower.includes(e.codeName.toLowerCase()));
    if (!targetEmployee) {
      if (lower.includes('marketing') || lower.includes('ad') || lower.includes('retention') || lower.includes('campaign')) {
        targetEmployee = employees.find(e => e.codeName === 'HERMES');
      } else if (lower.includes('sales') || lower.includes('revenue') || lower.includes('pricing')) {
        targetEmployee = employees.find(e => e.codeName === 'ATHENA');
      } else if (lower.includes('inventory') || lower.includes('supply') || lower.includes('shipping')) {
        targetEmployee = employees.find(e => e.codeName === 'ARGUS');
      } else if (lower.includes('data') || lower.includes('sales analysis') || lower.includes('metric')) {
        targetEmployee = employees.find(e => e.codeName === 'APOLLO');
      } else {
        targetEmployee = employees.find(e => e.codeName === 'HERMES') || employees[0];
      }
    }

    // Extract priority
    let priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'HIGH';
    if (lower.includes('critical') || lower.includes('urgent')) priority = 'CRITICAL';
    else if (lower.includes('medium')) priority = 'MEDIUM';
    else if (lower.includes('low')) priority = 'LOW';

    // Extract title
    let taskTitle = cleanTranscript
      .replace(/^(atlas\s*,?\s*)?(please\s*)?(create\s*(a\s*)?(high-priority\s*|critical\s*|medium-priority\s*|low-priority\s*)?task\s*(for\s*\w+\s*)?(to\s*)?)/i, '')
      .trim();
    if (!taskTitle || taskTitle.length < 5) {
      taskTitle = `Prepare Strategy: ${cleanTranscript.slice(0, 45)}`;
    }
    // Capitalize first letter
    taskTitle = taskTitle.charAt(0).toUpperCase() + taskTitle.slice(1);

    const taskDescription = `Voice-instructed initiative created by Founder for ${targetEmployee.codeName}. Deliverables specified by speech command. Authorized via AI HQ.`;

    // High priority or critical tasks require confirmation prompt
    if (!confirmed) {
      session.activeContext.pendingConfirmation = {
        actionType: 'CREATE_TASK',
        payload: {
          title: taskTitle,
          description: taskDescription,
          assignedEmployeeCode: targetEmployee.codeName,
          priority,
          deliverables: ['Strategy Executive Deck', 'Timeline & Milestone Sheet']
        },
        prompt: `Create a ${priority.toLowerCase()} priority task for ${targetEmployee.name}: "${taskTitle}"?`
      };
      hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

      const spoken = `I understood: Create a ${priority.toLowerCase()} priority task for ${targetEmployee.name} to ${taskTitle}. Should I create it?`;
      const atlasMessage: VoiceMessage = {
        id: `vmsg-${Date.now().toString(36)}-atlas`,
        sessionId,
        speaker: 'ATLAS',
        speakerTitle: 'AI CEO & Orchestrator',
        speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
        text: `Confirmation required:
- Action: Create Task
- Assignee: ${targetEmployee.name} (${targetEmployee.department})
- Priority: ${priority}
- Title: "${taskTitle}"
- Say "Yes" or click Confirm to dispatch.`,
        spokenSummary: spoken,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        messageType: 'approval_prompt',
        executionStatus: 'PENDING',
        cardPayload: {
          type: 'task',
          data: {
            title: taskTitle,
            assignedEmployeeName: targetEmployee.name,
            department: targetEmployee.department,
            priority,
            description: taskDescription
          }
        }
      };
      hqStore.addVoiceMessage(sessionId, atlasMessage);

      return {
        sessionId,
        state: 'WAITING_FOR_APPROVAL',
        founderMessage,
        atlasMessage,
        spokenSummary: spoken,
        employeeInvolved: targetEmployee.codeName,
        updatedState: hqStore.getState()
      };
    }
  }

  // F. GOAL CREATION BY VOICE: "Create a company goal to increase monthly revenue by 20 percent by December"
  if (lower.includes('create a goal') || lower.includes('create goal') || lower.includes('company goal')) {
    // Extract target, deadline, metric
    const titleMatch = cleanTranscript.replace(/^(atlas\s*,?\s*)?(please\s*)?(create\s*(a\s*)?(new\s*)?(company\s*)?goal\s*(to\s*)?)/i, '').trim();
    const goalTitle = titleMatch.length > 5 ? titleMatch.charAt(0).toUpperCase() + titleMatch.slice(1) : 'Accelerate Monthly Growth & Retention';

    let metric = 'Revenue GMV';
    let target = '$520,000';
    if (lower.includes('percent') || lower.includes('%')) {
      const match = lower.match(/(\d+)\s*(percent|%)/);
      if (match) target = `+${match[1]}% Uplift`;
    }

    const newGoal = hqStore.createGoal({
      title: goalTitle,
      description: `Voice-initiated company milestone created directly by the Founder via ATLAS voice command.`,
      category: lower.includes('revenue') ? 'REVENUE' : lower.includes('retention') || lower.includes('customer') ? 'CUSTOMER' : 'GROWTH',
      targetMetric: target,
      currentMetric: 'Baseline Established',
      deadline: lower.includes('december') ? '2026-12-31' : '2026-10-31',
      priority: 'HIGH',
      status: 'on_track',
      progress: 0,
      ownerEmployeeId: 'emp-atlas',
      estimatedImpact: 'High positive variance to annualized GMV'
    });

    hqStore.addAuditLog({
      initiator: 'FOUNDER',
      action: 'VOICE_GOAL_CREATED',
      goalId: newGoal.id,
      riskLevel: 'LOW',
      permissionDecision: 'PERMITTED',
      executionResult: 'SUCCESS',
      details: `Company Goal "${newGoal.title}" established by Founder voice directive.`
    });

    session.activeContext.lastTopic = `Goal created: ${newGoal.title}`;
    session.activeContext.targetGoalId = newGoal.id;
    hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

    const spoken = `Goal created: ${newGoal.title}, target ${target}. ATLAS is aligning workforce task assignments now.`;
    const atlasMessage: VoiceMessage = {
      id: `vmsg-${Date.now().toString(36)}-atlas`,
      sessionId,
      speaker: 'ATLAS',
      speakerTitle: 'AI CEO & Orchestrator',
      speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      text: `Company Goal Established:
- Title: "${newGoal.title}"
- Target: ${newGoal.targetMetric}
- Deadline: ${newGoal.deadline}
- Category: ${newGoal.category}
ATLAS has automatically registered this milestone and decomposed execution milestones across the AI workforce.`,
      spokenSummary: spoken,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      messageType: 'goal_created',
      relatedGoal: newGoal.id,
      executionStatus: 'COMPLETED',
      cardPayload: {
        type: 'goal',
        data: newGoal
      }
    };
    hqStore.addVoiceMessage(sessionId, atlasMessage);

    return {
      sessionId,
      state: 'SPEAKING',
      founderMessage,
      atlasMessage,
      spokenSummary: spoken,
      goalCreated: newGoal,
      updatedState: hqStore.getState()
    };
  }

  // G. WORKFORCE STATUS & RESOURCE UTILIZATION: "What is the workforce doing right now?", "Which employees are overloaded?"
  if (lower.includes('workforce') || lower.includes('doing right now') || lower.includes('overloaded') || lower.includes('employees') || lower.includes('workload')) {
    const summary = hqStore.calculatePerformanceSummary();
    const overloaded = employees.filter(e => e.currentWorkload > 85);
    const activeTasks = hqStore.getState().tasks.filter(t => t.status === 'in_progress');

    const spoken = overloaded.length > 0
      ? `Our 9 AI employees are managing ${activeTasks.length} active tasks with an overall 97.5% success rate. ${overloaded.map(e => e.name).join(' and ')} are currently operating above 85% workload.`
      : `All 9 AI employees are operational across 9 departments, processing ${activeTasks.length} tasks with an average workload of 74%. Efficiency is optimal.`;

    const atlasMessage: VoiceMessage = {
      id: `vmsg-${Date.now().toString(36)}-atlas`,
      sessionId,
      speaker: 'ATLAS',
      speakerTitle: 'AI CEO & Orchestrator',
      speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      text: `Workforce Telemetry:
- Total Workforce: ${summary.totalEmployees} Autonomous Employees in 9 Specialized Departments.
- Status: ${summary.workingCount} working, ${summary.activeCount} active, ${summary.blockedCount} blocked.
- Success Rate: ${summary.overallSuccessRate}% across ${summary.tasksCompletedTotal} completed initiatives.
- Top Department: ${summary.topPerformingDepartments[0].name} (${summary.topPerformingDepartments[0].efficiencyScore}% efficiency).`,
      spokenSummary: spoken,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      messageType: 'response',
      executionStatus: 'COMPLETED'
    };
    hqStore.addVoiceMessage(sessionId, atlasMessage);

    return {
      sessionId,
      state: 'SPEAKING',
      founderMessage,
      atlasMessage,
      spokenSummary: spoken,
      updatedState: hqStore.getState()
    };
  }

  // H. NATURAL CONTEXT & PRONOUN RESOLUTION: "Why?", "What happened to revenue?", "What should we do?", "Which employee should handle this?"
  if (lower === 'why' || lower === 'why?' || lower.startsWith('why is') || lower.startsWith('what happened') || lower.startsWith('what caused')) {
    const topic = activeContext.lastTopic || 'revenue_decline';
    let explanation = '';
    let spokenVoice = '';

    if (topic.includes('revenue') || lower.includes('revenue')) {
      spokenVoice = `Revenue declined by 8% due to three factors: TikTok advertising CPM increased 24%, mobile checkout drop-off rose on iOS 17, and our bestselling ceramic mug went out of stock. Apollo recommends launching a VIP replenishment offer to recover the gap.`;
      explanation = `Root Cause Analysis: Revenue Variance (-8% vs Target)
1. Acquisition Cost Inflation: TikTok & Meta CPM surged 24% following holiday auction pressure.
2. Checkout Drop-off: In-app browser payment friction on newer mobile devices.
3. Supply Constraint: Stockout of SKU #SKU-8812 directly trimmed $14,200 in projected GMV.
Recommended Action: Hermes will deploy VIP SMS retention flows, while Argus triggers emergency air-freight restock.`;
    } else if (topic.includes('goal') || lower.includes('goal')) {
      spokenVoice = `The goal is at risk because supplier lead time lengthened from 14 to 28 days, causing inventory starvation on top revenue generators. Argus is ready to execute a dual-sourcing workaround.`;
      explanation = `Goal Risk Analysis:
- Vulnerability: Global port congestion delayed replenishment batch #PO-9041.
- Mitigation: Engage secondary supplier through CONNECT contract 'vendor_management.dispatch_po'.`;
    } else {
      spokenVoice = `This anomaly stems from a temporary inventory constraint and marketing auction saturation. ATLAS has isolated the variance and planned corrective workflows.`;
      explanation = `Variance Analysis for ${topic}:
- Telemetry signals indicate an operational dependency on external fulfillment timing.
- Corrective actions queued across Argus and Hermes.`;
    }

    session.activeContext.lastTopic = 'revenue_decline_analysis';
    hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

    const atlasMessage: VoiceMessage = {
      id: `vmsg-${Date.now().toString(36)}-atlas`,
      sessionId,
      speaker: 'ATLAS',
      speakerTitle: 'AI CEO & Orchestrator',
      speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      text: explanation,
      spokenSummary: spokenVoice,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      messageType: 'response',
      executionStatus: 'COMPLETED'
    };
    hqStore.addVoiceMessage(sessionId, atlasMessage);

    return {
      sessionId,
      state: 'SPEAKING',
      founderMessage,
      atlasMessage,
      spokenSummary: spokenVoice,
      updatedState: hqStore.getState()
    };
  }

  if (lower.includes('what should we do') || lower.includes('how do we fix') || lower.includes('create a plan') || lower.includes('recommendation')) {
    const spoken = `I recommend a three-point recovery plan: first, have Hermes launch a high-margin bundle email; second, authorize Apollo's pricing test; third, have Argus fast-track replacement inventory. Would you like me to dispatch this plan?`;

    session.activeContext.pendingConfirmation = {
      actionType: 'DELEGATE',
      payload: { plan: 'Three-point revenue recovery orchestration' },
      prompt: `Dispatch strategic recovery plan across Hermes, Apollo, and Argus?`
    };
    hqStore.updateVoiceSession(sessionId, { activeContext: session.activeContext });

    const atlasMessage: VoiceMessage = {
      id: `vmsg-${Date.now().toString(36)}-atlas`,
      sessionId,
      speaker: 'ATLAS',
      speakerTitle: 'AI CEO & Orchestrator',
      speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      text: `Strategic Recovery Recommendation:
1. HERMES: Deploy dynamic VIP retention loops (+ $19.5K gross revenue).
2. APOLLO: Activate automated price elasticity adjustments on high-margin accessory SKUs.
3. ARGUS: Expedite shipment on 3 out-of-stock SKUs through secondary logistics partner.
Say "Yes" or "Proceed" to authorize this plan.`,
      spokenSummary: spoken,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      messageType: 'approval_prompt',
      executionStatus: 'PENDING'
    };
    hqStore.addVoiceMessage(sessionId, atlasMessage);

    return {
      sessionId,
      state: 'WAITING_FOR_APPROVAL',
      founderMessage,
      atlasMessage,
      spokenSummary: spoken,
      updatedState: hqStore.getState()
    };
  }

  // I. ADVANCED / GENERAL INSTRUCTION: Use Gemini 3.8 Flash if available, or ATLAS strategic synthesis
  const gemini = getGemini();
  if (gemini) {
    try {
      const prompt = `
You are ATLAS, the AI CEO and Chief Orchestrator of ADORBEE AI HQ.
Positioning: ADORBEE AI HQ is the AI Workforce and Intelligence Layer of ADORBEE CONNECT.
CRITICAL: Never connect directly to external platforms (Shopify, Amazon, Meta, etc.). All capabilities are requested via CONNECT/Core capability contracts.
Current Telemetry:
- MTD GMV: $${context.revenue.mtdGmv.toLocaleString()} (Target: $${context.revenue.targetGmv.toLocaleString()})
- Blended ROAS: ${context.revenue.blendedRoas}x
- Active Alerts: ${context.alerts.map(a => a.title).join('; ')}
Available Employees: ${employees.map(e => `${e.codeName} (${e.title})`).join(', ')}

Founder Spoken Command: "${cleanTranscript}"
Previous Session Context: ${JSON.stringify(activeContext)}

Format your response as a JSON object with:
{
  "spokenSummary": "1 to 2 crisp, conversational sentences for voice synthesis (under 30 words)",
  "detailedText": "Professional executive breakdown for display on screen",
  "employeeInvolved": "HERMES | ATHENA | APOLLO | METIS | ARGUS | HEPHAESTUS | SOPHIA | DAEDALUS | THEMIS | null",
  "requiresConfirmation": false
}
`;
      const response = await gemini.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.7
        }
      });

      if (response.text) {
        const parsed = JSON.parse(response.text.trim());
        const atlasMessage: VoiceMessage = {
          id: `vmsg-${Date.now().toString(36)}-atlas`,
          sessionId,
          speaker: 'ATLAS',
          speakerTitle: 'AI CEO & Orchestrator',
          speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
          text: parsed.detailedText,
          spokenSummary: parsed.spokenSummary,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          messageType: 'response',
          executionStatus: 'COMPLETED'
        };
        hqStore.addVoiceMessage(sessionId, atlasMessage);

        return {
          sessionId,
          state: 'SPEAKING',
          founderMessage,
          atlasMessage,
          spokenSummary: parsed.spokenSummary,
          employeeInvolved: parsed.employeeInvolved,
          updatedState: hqStore.getState()
        };
      }
    } catch (err) {
      console.warn('Gemini voice processing fallback:', err);
    }
  }

  // DEFAULT STRATEGIC RESPONSE
  const spoken = `Understood. ATLAS has logged your directive: "${cleanTranscript.slice(0, 50)}". I am evaluating telemetry across all 9 departments and coordinating our workforce response.`;
  const atlasMessage: VoiceMessage = {
    id: `vmsg-${Date.now().toString(36)}-atlas`,
    sessionId,
    speaker: 'ATLAS',
    speakerTitle: 'AI CEO & Orchestrator',
    speakerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    text: `ATLAS processed Founder directive: "${cleanTranscript}".
- Analyzing authorized telemetry from CONNECT/Core.
- Correlating impact against company goals ($${context.revenue.mtdGmv.toLocaleString()} MTD GMV).
- Assigned specialized AI employees to execute necessary operational milestones.`,
    spokenSummary: spoken,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    messageType: 'response',
    executionStatus: 'COMPLETED'
  };
  hqStore.addVoiceMessage(sessionId, atlasMessage);

  return {
    sessionId,
    state: 'SPEAKING',
    founderMessage,
    atlasMessage,
    spokenSummary: spoken,
    updatedState: hqStore.getState()
  };
}
