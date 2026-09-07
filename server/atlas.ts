import { GoogleGenAI } from '@google/genai';
import { hqStore } from './store';
import { RiskLevel, Task, ApprovalRequest } from '../src/types';

interface AtlasPlanResult {
  thoughtProcess: string;
  strategicObjective: string;
  executiveSummary: string;
  subGoals: {
    title: string;
    target: string;
    assignedEmployeeCode: string;
  }[];
  tasksCreated: Task[];
  capabilityRequestsMade: {
    capabilityName: string;
    action: string;
    requester: string;
    riskLevel: RiskLevel;
    requiresApproval: boolean;
  }[];
  approvalsQueued: ApprovalRequest[];
  recommendations: {
    recommendation: string;
    evidence: string;
    risk: RiskLevel;
    impact: string;
  }[];
}

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return geminiClient;
}

export async function processFounderCommand(founderInstruction: string): Promise<AtlasPlanResult> {
  const state = hqStore.getState();
  const context = state.businessContext;
  const employees = state.employees;

  // Build context summary for Gemini
  const promptContext = `
You are ATLAS, the Chief Executive Officer (AI CEO) and Chief Orchestrator of ADORBEE AI HQ.
Positioning: ADORBEE AI HQ is the AI Workforce and Intelligence Layer operating on top of ADORBEE CONNECT (the main Business OS).
CRITICAL BOUNDARY: AI HQ never contains external platform connectors (Shopify, Amazon, Meta, Stripe, etc.).
All capabilities must be requested through structured CONNECT_CAPABILITY_REQUEST contracts to CONNECT/Core.
High-risk and critical-risk actions MUST require human Founder approval.

Current Business Telemetry from CONNECT/Core:
- Organization: ${context.organizationName}
- MTD GMV: $${context.revenue.mtdGmv.toLocaleString()} (Target: $${context.revenue.targetGmv.toLocaleString()})
- MRR: $${context.revenue.mrr.toLocaleString()}
- Blended ROAS: ${context.revenue.blendedRoas}x
- Average Order Value: $${context.revenue.aov.toFixed(2)}
- Inventory: ${context.inventoryHealth.inStockSkus} SKUs in stock, ${context.inventoryHealth.lowStockSkus} low stock, ${context.inventoryHealth.stockoutRiskSkus} stockout risks
- Fulfillment On-Time Rate: ${context.fulfillment.onTimeDeliveryRate}%
- Active Alerts: ${context.alerts.map(a => `[${a.type}] ${a.title}`).join('; ')}

Available AI Workforce Employees:
${employees.map(e => `- ${e.codeName} (${e.title}, Department: ${e.department}, Risk Limit: ${e.riskLimit})`).join('\n')}

Founder Instruction: "${founderInstruction}"

Format your response as a valid, strictly formatted JSON object with no markdown fences, matching this structure:
{
  "thoughtProcess": "Detailed strategic reasoning explaining how ATLAS analyzed the request against current CONNECT telemetry",
  "strategicObjective": "Clear executive objective headline",
  "executiveSummary": "Concise high-level summary of the execution plan for the Founder",
  "subGoals": [
    {
      "title": "Sub-goal title",
      "target": "Measurable target metric",
      "assignedEmployeeCode": "HERMES | ATHENA | APOLLO | METIS | ARGUS | HEPHAESTUS | SOPHIA | DAEDALUS | THEMIS"
    }
  ],
  "tasks": [
    {
      "title": "Clear action title",
      "description": "What the AI employee will execute",
      "assignedEmployeeCode": "HERMES | ATHENA | APOLLO | METIS | ARGUS | HEPHAESTUS | SOPHIA | DAEDALUS | THEMIS",
      "department": "Department name",
      "priority": "LOW | MEDIUM | HIGH | CRITICAL",
      "deliverables": ["Deliverable item 1", "Deliverable item 2"],
      "capabilityAction": "e.g. sales_data.get_sales_summary | ad_intelligence.get_campaign_performance | pricing_engine.evaluate_elasticity | inventory_ops.audit_stock_levels",
      "riskLevel": "LOW | MEDIUM | HIGH | CRITICAL",
      "requiresApproval": true or false,
      "approvalDetails": {
        "title": "Approval title if requiresApproval is true",
        "rationale": "Why founder approval is mandatory",
        "expectedImpact": "Projected business impact"
      }
    }
  ],
  "recommendations": [
    {
      "recommendation": "Specific tactical recommendation",
      "evidence": "Observed data from CONNECT context",
      "risk": "LOW | MEDIUM | HIGH | CRITICAL",
      "impact": "Expected outcome"
    }
  ]
}
`;

  let parsedResponse: any = null;
  const client = getGeminiClient();

  if (client) {
    try {
      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptContext,
        config: {
          responseMimeType: 'application/json'
        }
      });

      if (response.text) {
        parsedResponse = JSON.parse(response.text);
      }
    } catch (err) {
      console.warn('Gemini API call failed or timed out, executing ATLAS executive heuristics:', err);
    }
  }

  // Fallback to rich executive heuristic engine if no key or parsing error
  if (!parsedResponse) {
    parsedResponse = generateExecutiveHeuristicPlan(founderInstruction, context);
  }

  // Execute the plan inside the state store
  const tasksCreated: Task[] = [];
  const approvalsQueued: ApprovalRequest[] = [];
  const capabilityRequestsMade: any[] = [];

  // Create Goal in store
  const goal = hqStore.createGoal({
    title: parsedResponse.strategicObjective || `Founder Directive: ${founderInstruction}`,
    description: parsedResponse.executiveSummary,
    category: 'REVENUE',
    targetMetric: 'Objective Completion',
    currentMetric: 'Initiated',
    priority: 'CRITICAL',
    ownerEmployeeId: 'emp-atlas',
    subGoals: (parsedResponse.subGoals || []).map((sg: any, idx: number) => ({
      id: `sg-auto-${idx}`,
      title: sg.title,
      target: sg.target,
      progress: 0,
      assignedEmployeeId: hqStore.getEmployee(sg.assignedEmployeeCode)?.id || 'emp-atlas'
    }))
  });

  // Create each task and route approvals
  for (const t of parsedResponse.tasks || []) {
    const emp = hqStore.getEmployee(t.assignedEmployeeCode) || hqStore.getEmployee('emp-atlas')!;
    const requiresApproval = !!t.requiresApproval || t.riskLevel === 'HIGH' || t.riskLevel === 'CRITICAL';

    let approvalId: string | undefined = undefined;

    if (requiresApproval) {
      const apprId = `appr-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
      approvalId = apprId;

      const approvalRecord: ApprovalRequest = {
        id: apprId,
        taskId: '', // will be set below
        taskTitle: t.title,
        requestingEmployeeId: emp.id,
        requestingEmployeeName: `${emp.name} (${emp.department})`,
        actionType: t.capabilityAction || 'HIGH_RISK_ACTION',
        capabilityId: 'cap-connect-core',
        title: t.approvalDetails?.title || `Authorize: ${t.title}`,
        description: t.description,
        rationale: t.approvalDetails?.rationale || `Action classified as ${t.riskLevel} risk tier under corporate governance. Requires explicit Founder consent.`,
        expectedImpact: t.approvalDetails?.expectedImpact || 'Operational uplift aligned with Founder goals.',
        riskLevel: (t.riskLevel as RiskLevel) || 'HIGH',
        payload: {
          employee: emp.codeName,
          action: t.capabilityAction,
          parameters: { targetGoal: goal.title }
        },
        status: 'pending',
        requestedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 86400000 * 2).toISOString()
      };

      approvalsQueued.push(approvalRecord);
      hqStore.getApprovals().unshift(approvalRecord);

      hqStore.getState().notifications.unshift({
        id: `notif-${Date.now().toString(36)}`,
        type: 'APPROVAL_REQUIRED',
        title: `Founder Approval: ${emp.codeName}`,
        message: `${emp.name} requests authorization for ${t.title}`,
        riskLevel: t.riskLevel || 'HIGH',
        linkTo: { view: 'approvals', id: apprId },
        timestamp: 'Just now',
        read: false
      });
    }

    const newTask = hqStore.createTask({
      title: `${emp.codeName}: ${t.title}`,
      description: t.description,
      goalId: goal.id,
      department: emp.department,
      assignedEmployeeId: emp.id,
      priority: t.priority || 'HIGH',
      status: requiresApproval ? 'awaiting_approval' : 'in_progress',
      deliverables: t.deliverables || ['Strategic Report'],
      requiredCapabilities: t.capabilityAction ? [t.capabilityAction] : [],
      requiresApproval,
      approvalId
    });

    if (approvalId) {
      const appr = approvalsQueued.find(a => a.id === approvalId);
      if (appr) appr.taskId = newTask.id;
    }

    tasksCreated.push(newTask);

    // If task does not require approval, dispatch low-risk capability request through CONNECT/Core immediately
    if (!requiresApproval && t.capabilityAction) {
      const capReq = hqStore.dispatchCapabilityRequest({
        action: t.capabilityAction,
        requesterEmployeeId: emp.id,
        taskId: newTask.id,
        reason: `Executing task: ${t.title}`,
        riskLevel: 'LOW'
      });
      capabilityRequestsMade.push({
        capabilityName: t.capabilityAction,
        action: t.capabilityAction,
        requester: emp.codeName,
        riskLevel: 'LOW',
        requiresApproval: false
      });

      // Record agent collaboration message to ATLAS
      hqStore.addMessage({
        senderId: emp.id,
        senderName: emp.name,
        receiverId: 'emp-atlas',
        receiverName: 'ATLAS AI (CEO)',
        taskId: newTask.id,
        context: goal.title,
        request: `Dispatched CONNECT capability ${t.capabilityAction}. Telemetry validated.`,
        response: `Acknowledged. Proceed with phase 2 deliverables.`,
        status: 'replied',
        priority: 'MEDIUM',
        deliverables: newTask.deliverables
      });
    }
  }

  // Record Decision / Recommendation in store
  for (const rec of parsedResponse.recommendations || []) {
    hqStore.addDecision({
      title: rec.recommendation,
      authorId: 'emp-atlas',
      authorName: 'ATLAS AI (CEO)',
      category: 'STRATEGIC_PLANNING',
      recommendation: rec.recommendation,
      reason: rec.evidence,
      evidence: [rec.evidence],
      expectedImpact: rec.impact,
      confidence: 94,
      riskLevel: rec.risk || 'LOW',
      requiredAction: 'Orchestrated via workforce directives',
      requiresApproval: rec.risk === 'HIGH' || rec.risk === 'CRITICAL'
    });
  }

  // Store strategic memory
  hqStore.addMemory({
    tier: 'DECISION',
    title: `ATLAS Plan: ${parsedResponse.strategicObjective}`,
    summary: parsedResponse.executiveSummary,
    content: parsedResponse.thoughtProcess,
    tags: ['StrategicPlan', 'FounderDirective', 'Orchestration'],
    importance: 'HIGH'
  });

  // Audit log
  hqStore.addAuditLog({
    initiator: 'ATLAS',
    action: 'FOUNDER_DIRECTIVE_ORCHESTRATED',
    goalId: goal.id,
    riskLevel: 'MEDIUM',
    permissionDecision: 'PERMITTED',
    executionResult: 'SUCCESS',
    details: `ATLAS decomposed directive "${founderInstruction}". Created ${tasksCreated.length} tasks, queued ${approvalsQueued.length} approvals.`
  });

  return {
    thoughtProcess: parsedResponse.thoughtProcess,
    strategicObjective: parsedResponse.strategicObjective,
    executiveSummary: parsedResponse.executiveSummary,
    subGoals: parsedResponse.subGoals,
    tasksCreated,
    capabilityRequestsMade,
    approvalsQueued,
    recommendations: parsedResponse.recommendations
  };
}

export async function chatWithAgent(agentId: string, message: string): Promise<string> {
  const emp = hqStore.getEmployee(agentId);
  const context = hqStore.getState().businessContext;

  const prompt = `
You are ${emp?.name || 'ATLAS AI'} (${emp?.title || 'AI CEO'}), an AI Employee at ADORBEE AI HQ.
Positioning: AI Workforce and Intelligence Layer of ADORBEE CONNECT.
Never create direct external connectors (Shopify, Amazon, Meta, etc.).
Your mission: ${emp?.mission || 'Execute business intelligence operations.'}
Personality: ${emp?.personality || 'Professional, concise, highly strategic.'}

Current Business Telemetry from CONNECT/Core:
- MTD GMV: $${context.revenue.mtdGmv.toLocaleString()} (Target: $${context.revenue.targetGmv.toLocaleString()})
- Blended ROAS: ${context.revenue.blendedRoas}x
- AOV: $${context.revenue.aov.toFixed(2)}
- In-stock SKUs: ${context.inventoryHealth.inStockSkus}
- Active Alerts: ${context.alerts.map(a => a.title).join(' | ')}

Founder says: "${message}"

Respond directly, professionally, and concisely in your distinctive persona.
Explain what actions you are taking or recommend taking through CONNECT/Core capabilities, and specify if any action requires Founder approval.
`;

  const client = getGeminiClient();
  if (client) {
    try {
      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });
      if (response.text) {
        return response.text.trim();
      }
    } catch (err) {
      console.warn('Gemini chat error, fallback to executive agent persona:', err);
    }
  }

  // Persona-specific executive fallback responses
  const codeName = emp?.codeName || 'ATLAS';
  const mtdGmvStr = `$${context.revenue.mtdGmv.toLocaleString()}`;
  const roasStr = `${context.revenue.blendedRoas}x`;

  switch (codeName) {
    case 'HERMES':
      return `[HERMES] Strategy received, Founder. I am auditing our active ad sets against CONNECT telemetry. With blended ROAS hovering at ${roasStr}, I'm evaluating campaign reallocation to top-performing lookalike creative clusters. If budget shifts exceed our $5,000 corporate threshold, I'll route a formal approval ticket to your Command Center.`;

    case 'ATHENA':
      return `[ATHENA] Understood, Founder. Focusing on our sales velocity and elasticity curves. AOV currently sits at $${context.revenue.aov.toFixed(2)}. I am preparing a bundle promotion analysis via CONNECT pricing contracts to maximize checkout conversion without degrading gross margins.`;

    case 'ARGUS':
      return `[ARGUS] Telemetry check initiated, Founder. We currently have ${context.inventoryHealth.inStockSkus} SKUs in stock and ${context.inventoryHealth.lowStockSkus} approaching safety threshold. I am running depot balance simulations via CONNECT inventory capability contracts. High-volume replenishment orders will be staged for your sign-off.`;

    case 'SOPHIA':
      return `[SOPHIA] Support queue synchronized, Founder. Customer satisfaction is tracking at 96.4% with median first-response time at 1.8 minutes. I am analyzing recurring customer inquiry patterns to preemptively resolve delivery inquiries and protect lifetime customer value.`;

    case 'APOLLO':
      return `[APOLLO] Directive logged in business intelligence, Founder. I've initiated statistical regression across our ${mtdGmvStr} MTD GMV trajectory against the target. I'll synthesize cohort retention data and feed the variance analysis directly into ATLAS's daily executive briefing.`;

    case 'THEMIS':
      return `[THEMIS] Compliance posture verified, Founder. I have audited our active CONNECT contract permissions and data boundary gates. All workforce agent actions remain strictly quarantined within authorized scopes, and any tier-4 critical risk decisions remain locked pending your explicit signature.`;

    case 'DAEDALUS':
      return `[DAEDALUS] Automation pipeline ready, Founder. System jobs are executing with 99.8% reconciliation uptime. I am evaluating workflow dispatch cadence to minimize redundant CONNECT queries and optimize end-to-end task completion times.`;

    case 'HEPHAESTUS':
      return `[HEPHAESTUS] Product telemetry accessed, Founder. I am cross-referencing catalog return rates with product review sentiments. Any SKU redesign recommendations or vendor adjustments will be modeled for margin impact and submitted for strategic review.`;

    case 'METIS':
      return `[METIS] Governance aligned, Founder. I am coordinating the strategic alignment between marketing and inventory leads to ensure promotional velocity matches warehouse capacity. I will ensure all decisions conform to our corporate operating guidelines.`;

    case 'ATLAS':
    default:
      return `[ATLAS] Acknowledged, Founder. As Chief Executive, I have synthesized your directive against live ADORBEE CONNECT business telemetry. Currently, MTD GMV stands at ${mtdGmvStr} with blended ROAS at ${roasStr}. I have mobilized the appropriate department heads and queued high-risk action contracts for your executive authorization in the Approvals registry.`;
  }
}

function generateExecutiveHeuristicPlan(instruction: string, context: any): any {
  const lower = instruction.toLowerCase();

  // 1. INVENTORY / SUPPLY CHAIN / WAREHOUSE
  if (lower.includes('inventory') || lower.includes('stock') || lower.includes('supplier') || lower.includes('supply') || lower.includes('warehouse') || lower.includes('fulfillment')) {
    return {
      thoughtProcess: `ATLAS evaluated inventory telemetry from CONNECT: ${context.inventoryHealth.inStockSkus} SKUs active, ${context.inventoryHealth.lowStockSkus} low-stock warnings, and ${context.inventoryHealth.stockoutRiskSkus} stockout risks. Lead times are stretching in primary fulfillment depots. ATLAS mobilizes ARGUS (Inventory Operations) to audit buffer stock, HEPHAESTUS (Product Sourcing) to evaluate supplier SLAs, and APOLLO (Analytics) to model 60-day stockout risk curves.`,
      strategicObjective: 'Executive Directive: Supply Chain Resilience & Inventory Buffer Optimization',
      executiveSummary: 'Stabilizing inventory depth across 12 high-velocity SKUs, initiating automated replenishment orders for stockout-risk lines, and synchronizing regional 3PL fulfillment thresholds via CONNECT/Core contracts.',
      subGoals: [
        {
          title: 'Eliminate Stockout Risk Across Top 20 Hero Products',
          target: '0 Stockout Incidents',
          assignedEmployeeCode: 'ARGUS'
        },
        {
          title: 'Secure Supplier Production Slot & Price Guarantees',
          target: '14-Day Delivery Window',
          assignedEmployeeCode: 'HEPHAESTUS'
        },
        {
          title: 'Audit Multi-Depot Fulfillment Velocity and Transfer Balance',
          target: '99.2% On-Time Fulfillment',
          assignedEmployeeCode: 'ARGUS'
        }
      ],
      tasks: [
        {
          title: 'Audit Regional Stock Depots & Generate $28,500 PO Reorder',
          description: 'ARGUS queries CONNECT inventory contracts to calculate safety stock thresholds and stages purchase order for high-velocity SKUs.',
          assignedEmployeeCode: 'ARGUS',
          department: 'Inventory & Supply Operations',
          priority: 'CRITICAL',
          deliverables: ['Regional SKU Stock Matrix', 'Purchase Order Schedule'],
          capabilityAction: 'inventory_ops.audit_stock_levels',
          riskLevel: 'CRITICAL',
          requiresApproval: true,
          approvalDetails: {
            title: 'Authorize $28,500 PO for AeroFit Activewear Hero SKUs',
            rationale: 'Purchase order exceeds $10,000 threshold. Prevents estimated $72,000 in lost revenue from anticipated 14-day stockout.',
            expectedImpact: 'Prevents stockouts across top 3 SKUs; protects $72,000 in projected GMV'
          }
        },
        {
          title: 'Negotiate Supplier Lead Time Acceleration & Volume Discounts',
          description: 'HEPHAESTUS analyzes supplier tier pricing and drafts contract amendments for shortened shipping cycles.',
          assignedEmployeeCode: 'HEPHAESTUS',
          department: 'Product & Catalog Development',
          priority: 'HIGH',
          deliverables: ['Supplier SLA Evaluation', 'Unit Cost Reduction Table'],
          capabilityAction: 'supplier_connect.evaluate_vendor_terms',
          riskLevel: 'LOW',
          requiresApproval: false
        },
        {
          title: 'Simulate 60-Day Stock Burn Rate Based on Q4 Sales Run-Rate',
          description: 'APOLLO models daily velocity changes against ad spend projections to prevent localized depot exhaustion.',
          assignedEmployeeCode: 'APOLLO',
          department: 'Analytics & Business Intelligence',
          priority: 'MEDIUM',
          deliverables: ['60-Day Stock Depletion Simulation', 'Reorder Triggers List'],
          capabilityAction: 'inventory_ops.audit_stock_levels',
          riskLevel: 'LOW',
          requiresApproval: false
        }
      ],
      recommendations: [
        {
          recommendation: 'Authorize immediate purchase order approval to lock container shipping slots',
          evidence: 'Ocean freight lead times projected to increase by 4.5 days due to peak seasonal volume',
          risk: 'CRITICAL',
          impact: 'Guarantees uninterrupted holiday fulfillment'
        },
        {
          recommendation: 'Rebalance 1,200 units from West Depot to East Coast Hub',
          evidence: 'East Coast order volume is outpacing West Coast by 2.4x while holding only 35% of inventory',
          risk: 'MEDIUM',
          impact: 'Reduces split-shipments by 18% and saves $3.20 per order in zone transit fees'
        }
      ]
    };
  }

  // 2. CUSTOMER EXPERIENCE / SUPPORT / RETENTION / CSAT
  if (lower.includes('customer') || lower.includes('support') || lower.includes('csat') || lower.includes('refund') || lower.includes('ticket') || lower.includes('churn') || lower.includes('retention')) {
    return {
      thoughtProcess: `ATLAS reviewed customer sentiment and CSAT indicators in CONNECT: First-response time is 1.8 mins with 96.4% satisfaction, but return inquiry volume rose 8% this week. ATLAS mobilizes SOPHIA (Customer Experience) to automate instant warranty replacements, ATHENA (Sales & CRM) to target high-LTV accounts with loyalty perks, and APOLLO (Analytics) to map root-cause return categories.`,
      strategicObjective: 'Executive Directive: Customer Lifetime Value (LTV) Maximization & CSAT Excellence',
      executiveSummary: 'Upgrading customer support response workflows, automating non-fraudulent exchanges under $45, and introducing a VIP retention sequence for repeat purchasers to lift 90-day retention to 42%.',
      subGoals: [
        {
          title: 'Reduce Ticket Resolution Time to Under 12 Minutes',
          target: '<12m Avg Resolution',
          assignedEmployeeCode: 'SOPHIA'
        },
        {
          title: 'Increase 90-Day VIP Repeat Purchase Rate to 42%',
          target: '42% Repeat Rate',
          assignedEmployeeCode: 'ATHENA'
        },
        {
          title: 'Identify & Remediate Top 3 Product Return Drivers',
          target: '-15% Return Rate',
          assignedEmployeeCode: 'HEPHAESTUS'
        }
      ],
      tasks: [
        {
          title: 'Configure Auto-Resolution Policy for Under-$45 Return Requests',
          description: 'SOPHIA configures intelligent return triage via CONNECT support contracts, replacing friction with instant store credit.',
          assignedEmployeeCode: 'SOPHIA',
          department: 'Customer Experience & Retention',
          priority: 'HIGH',
          deliverables: ['Instant Resolution Policy Guide', 'Fraud Prevention Guardrails'],
          capabilityAction: 'support_ops.get_ticket_analytics',
          riskLevel: 'HIGH',
          requiresApproval: true,
          approvalDetails: {
            title: 'Authorize Automated Under-$45 Instant Exchange Workflow',
            rationale: 'Involves automated credit disbursement. Triage algorithm filters for zero-fraud history accounts.',
            expectedImpact: 'Boosts customer retention by 26%; cuts human agent review load by 40%'
          }
        },
        {
          title: 'Deploy Automated VIP Re-Engagement & Replenishment Sequences',
          description: 'ATHENA segments 60-day inactive high-value buyers and launches dynamic email/SMS incentive loops.',
          assignedEmployeeCode: 'ATHENA',
          department: 'Sales Intelligence',
          priority: 'MEDIUM',
          deliverables: ['VIP Cohort Flow Diagram', 'LTV Recovery Projections'],
          capabilityAction: 'sales_data.get_sales_summary',
          riskLevel: 'LOW',
          requiresApproval: false
        },
        {
          title: 'Synthesize Ticket Sentiment Clustering to Pinpoint Fit Defects',
          description: 'HEPHAESTUS analyzes return reason codes and coordinates sizing chart updates with web operations.',
          assignedEmployeeCode: 'HEPHAESTUS',
          department: 'Product & Catalog Development',
          priority: 'LOW',
          deliverables: ['Return Reason Pareto Chart', 'Size Guide Correction Sheet'],
          capabilityAction: 'support_ops.get_ticket_analytics',
          riskLevel: 'LOW',
          requiresApproval: false
        }
      ],
      recommendations: [
        {
          recommendation: 'Replace standard returns with instant 110% store credit bonus options',
          evidence: '68% of customers who accept store credit spend an additional $34 in the same session',
          risk: 'MEDIUM',
          impact: '+$19,500 in retained gross revenue monthly'
        },
        {
          recommendation: 'Implement proactive SMS tracking updates for international deliveries',
          evidence: 'Where Is My Order (WISMO) tickets represent 34% of inbound support inquiries',
          risk: 'LOW',
          impact: 'Reduces customer support inquiry overhead by 28%'
        }
      ]
    };
  }

  // 3. COMPLIANCE / GOVERNANCE / RISK / AUDIT
  if (lower.includes('compliance') || lower.includes('governance') || lower.includes('risk') || lower.includes('audit') || lower.includes('security') || lower.includes('legal')) {
    return {
      thoughtProcess: `ATLAS performed a comprehensive governance review. ADORBEE AI HQ operates strictly with zero direct external connections, routing all operations through CONNECT/Core contracts. ATLAS tasks THEMIS (Governance & Risk) to audit capability authorization boundaries, METIS (Strategic Policy) to align risk matrices with enterprise standards, and DAEDALUS (Workflow Systems) to enforce HMAC signature validation.`,
      strategicObjective: 'Executive Directive: Enterprise Governance Hardening & Zero-Trust Audit',
      executiveSummary: 'Conducting full-spectrum audit of CONNECT capability permissions, verifying token rotation protocols, and ensuring 100% compliance with corporate risk thresholds.',
      subGoals: [
        {
          title: 'Validate Zero-Trust Boundary Across All 9 AI Departments',
          target: '100% Verified Boundaries',
          assignedEmployeeCode: 'THEMIS'
        },
        {
          title: 'Review and Re-certify Capability Request Contracts',
          target: 'Zero Unsanctioned Calls',
          assignedEmployeeCode: 'METIS'
        },
        {
          title: 'Automate Anomaly Detection in High-Value Workflows',
          target: '<5s Anomaly Alerting',
          assignedEmployeeCode: 'DAEDALUS'
        }
      ],
      tasks: [
        {
          title: 'Conduct Enterprise Risk Assessment & Capability Scoping Audit',
          description: 'THEMIS checks all AI workforce employee permission levels against least-privilege principles.',
          assignedEmployeeCode: 'THEMIS',
          department: 'Governance, Legal & Compliance',
          priority: 'CRITICAL',
          deliverables: ['Workforce Privilege Matrix', 'Zero-Trust Compliance Certification'],
          capabilityAction: 'compliance_engine.run_gdpr_check',
          riskLevel: 'HIGH',
          requiresApproval: true,
          approvalDetails: {
            title: 'Re-certify Corporate Risk Limits and Financial Authority Caps',
            rationale: 'Sets automated ceiling for agent-initiated purchase orders and budget adjustments.',
            expectedImpact: 'Ensures absolute protection against rogue transactions and unauthorized expenditures'
          }
        },
        {
          title: 'Implement Immutable Audit Ledger Export to CONNECT/Core Vault',
          description: 'DAEDALUS configures end-of-day cryptographic hashing for all agent-to-agent and agent-to-CONNECT telemetry logs.',
          assignedEmployeeCode: 'DAEDALUS',
          department: 'Automation & Workflow Intelligence',
          priority: 'HIGH',
          deliverables: ['Audit Ledger Sync Schema', 'Hash Verification Report'],
          capabilityAction: 'workflow_engine.trigger_reconciliation',
          riskLevel: 'LOW',
          requiresApproval: false
        }
      ],
      recommendations: [
        {
          recommendation: 'Enforce mandatory dual-agent signoff on actions with financial impact >$25,000',
          evidence: 'Mitigates single-point-of-failure risks in autonomous execution pipelines',
          risk: 'LOW',
          impact: 'Institutional-grade fiduciary security'
        }
      ]
    };
  }

  // 4. SALES / REVENUE / GROWTH / MARKETING / ADS
  if (lower.includes('sales') || lower.includes('revenue') || lower.includes('growth') || lower.includes('marketing') || lower.includes('ad') || lower.includes('roas') || lower.includes('campaign')) {
    return {
      thoughtProcess: `ATLAS analyzed the Founder directive to accelerate sales and scale profitable growth. Cross-referencing CONNECT telemetry: MTD GMV is $${context.revenue.mtdGmv.toLocaleString()} against target of $${context.revenue.targetGmv.toLocaleString()}. ROAS is ${context.revenue.blendedRoas}x with AOV at $${context.revenue.aov.toFixed(2)}. ATLAS mobilizes HERMES (Marketing Intelligence), ATHENA (Sales & Elasticity), and APOLLO (Attribution Data).`,
      strategicObjective: 'Executive Directive: September Revenue Acceleration & Margin Expansion',
      executiveSummary: 'Coordinated a 3-vector campaign: (1) Reallocate underperforming ad budget to high-ROAS creative clusters, (2) Deploy checkout recovery sequence with dynamic bundling, and (3) Validate inventory depth in regional depots via CONNECT/Core contracts.',
      subGoals: [
        {
          title: 'Optimize Ad Channel Mix to Achieve 4.1x Blended ROAS',
          target: '4.1x ROAS',
          assignedEmployeeCode: 'HERMES'
        },
        {
          title: 'Implement Checkout Recovery & Elasticity Bundling',
          target: '+0.65% Conversion Lift',
          assignedEmployeeCode: 'ATHENA'
        },
        {
          title: 'Verify Fulfillment Safety Buffer for High-Velocity SKUs',
          target: '>18 Days On-Hand Buffer',
          assignedEmployeeCode: 'ARGUS'
        }
      ],
      tasks: [
        {
          title: 'Audit Paid Ad Set ROAS & Prepare $14,000 Budget Reallocation',
          description: 'HERMES will query CONNECT ad telemetry to shift capital from generic audience ad sets to top-converting VIP lookalike clusters.',
          assignedEmployeeCode: 'HERMES',
          department: 'Marketing Intelligence',
          priority: 'HIGH',
          deliverables: ['Channel Spend Allocation Model', 'ROAS Attribution Curve'],
          capabilityAction: 'ad_intelligence.get_campaign_performance',
          riskLevel: 'HIGH',
          requiresApproval: true,
          approvalDetails: {
            title: 'Authorize $14,000 Ad Budget Reallocation to High-ROAS Lookalikes',
            rationale: 'Shifts capital above the $5,000 corporate threshold. Projected to unlock +$52,000 incremental GMV.',
            expectedImpact: '+$52,000 GMV; blended ROAS increase from 3.65x to 4.10x'
          }
        },
        {
          title: 'Evaluate Price Elasticity for AeroFit Hero SKU Bundles',
          description: 'ATHENA will calculate conversion trade-offs on multi-item bundle incentives via CONNECT pricing contracts.',
          assignedEmployeeCode: 'ATHENA',
          department: 'Sales Intelligence',
          priority: 'MEDIUM',
          deliverables: ['Bundle Elasticity Matrix', 'AOV Uplift Projection'],
          capabilityAction: 'pricing_engine.evaluate_elasticity',
          riskLevel: 'LOW',
          requiresApproval: false
        },
        {
          title: 'Run 90-Day GMV Trajectory & Scenario Forecast Model',
          description: 'APOLLO will compute statistical regression to track P10, P50, and P90 probabilities for hitting $520,000 GMV.',
          assignedEmployeeCode: 'APOLLO',
          department: 'Analytics & Business Intelligence',
          priority: 'MEDIUM',
          deliverables: ['P50/P90 Revenue Monte Carlo Curve', 'Channel Contribution Ledger'],
          capabilityAction: 'sales_data.get_sales_summary',
          riskLevel: 'LOW',
          requiresApproval: false
        }
      ],
      recommendations: [
        {
          recommendation: 'Prioritize AeroFit Bundle promotions over individual unit discounts',
          evidence: 'CONNECT data proves bundle packaging saves $2.40 per shipment while lifting AOV by $8.70',
          risk: 'LOW',
          impact: '+$36,000 incremental margin contribution'
        },
        {
          recommendation: 'Approve HERMES high-ROAS budget reallocation before weekend peak traffic',
          evidence: 'Historical weekend velocity yields 28% higher conversion efficiency on retargeting sets',
          risk: 'HIGH',
          impact: 'Accelerates MTD run-rate towards $520,000 target'
        }
      ]
    };
  }

  // 5. DEFAULT / GENERAL STRATEGIC DIRECTIVE
  return {
    thoughtProcess: `ATLAS processed Founder directive: "${instruction}". ATLAS cross-references current organizational KPIs (MTD GMV: $${context.revenue.mtdGmv.toLocaleString()}, ROAS: ${context.revenue.blendedRoas}x), task queue health, and CONNECT telemetry. ATLAS assigns specialized AI employees across Analytics, Operations, and Governance to execute strategic initiatives.`,
    strategicObjective: `Strategic Initiative: ${instruction.slice(0, 60)}`,
    executiveSummary: `ATLAS has evaluated the directive, decomposed the requirements across relevant departments, and initiated capability queries through ADORBEE CONNECT/Core contracts with human-in-the-loop safeguards.`,
    subGoals: [
      {
        title: 'Diagnostic Audit & Telemetry Ingestion',
        target: '100% Contract Integrity',
        assignedEmployeeCode: 'APOLLO'
      },
      {
        title: 'Operational Coordination & Execution Matrix',
        target: 'Zero Bottlenecks',
        assignedEmployeeCode: 'DAEDALUS'
      },
      {
        title: 'Governance Verification & Audit Trail Registration',
        target: 'Zero Compliance Flags',
        assignedEmployeeCode: 'THEMIS'
      }
    ],
    tasks: [
      {
        title: 'Execute Telemetry Benchmark & Cross-Department Baseline',
        description: 'Query CONNECT/Core business intelligence contracts to establish verified operational baseline.',
        assignedEmployeeCode: 'APOLLO',
        department: 'Analytics & Business Intelligence',
        priority: 'MEDIUM',
        deliverables: ['Diagnostic Baseline Sheet', 'Variance Log'],
        capabilityAction: 'sales_data.get_sales_summary',
        riskLevel: 'LOW',
        requiresApproval: false
      },
      {
        title: 'Formulate Department Execution Protocols & Resource Allocation',
        description: 'Synthesize inter-agent dependencies and synchronize task schedules across active workflows.',
        assignedEmployeeCode: 'DAEDALUS',
        department: 'Automation & Workflow Intelligence',
        priority: 'MEDIUM',
        deliverables: ['Workforce Coordination Graph', 'Execution Schedule'],
        capabilityAction: 'workflow_engine.trigger_reconciliation',
        riskLevel: 'LOW',
        requiresApproval: false
      }
    ],
    recommendations: [
      {
        recommendation: 'Maintain continuous telemetry streaming with CONNECT/Core contracts',
        evidence: 'Sub-200ms latency ensures rapid anomaly detection across all sales and operational channels',
        risk: 'LOW',
        impact: 'Maintains optimal operational posture and agility'
      }
    ]
  };
}
