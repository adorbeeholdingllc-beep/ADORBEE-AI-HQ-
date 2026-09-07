export async function fetchHQState() {
  const res = await fetch('/api/hq/state');
  if (!res.ok) throw new Error(`Failed to fetch state: ${res.statusText}`);
  const json = await res.json();
  return json.data;
}

export async function sendFounderCommand(instruction: string) {
  const res = await fetch('/api/hq/founder-command', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ instruction })
  });
  if (!res.ok) throw new Error(`Command failed: ${res.statusText}`);
  const json = await res.json();
  return json.data;
}

export const executeFounderCommand = sendFounderCommand;

export async function sendAgentChat(agentId: string, message: string) {
  const res = await fetch('/api/hq/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agentId, message })
  });
  if (!res.ok) throw new Error(`Chat failed: ${res.statusText}`);
  const json = await res.json();
  return json.data?.reply || json.data;
}

export async function chatWithAgent(agentId: string, message: string) {
  const reply = await sendAgentChat(agentId, message);
  return { response: typeof reply === 'string' ? reply : reply?.reply || String(reply) };
}

export async function decideApproval(id: string, decision: 'approved' | 'rejected', founderNotes?: string) {
  const res = await fetch(`/api/hq/approvals/${id}/decide`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision, founderNotes })
  });
  if (!res.ok) throw new Error(`Decision failed: ${res.statusText}`);
  return res.json();
}

export async function transitionTaskStatus(id: string, status: string, details?: string) {
  const res = await fetch(`/api/hq/tasks/${id}/transition`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, details })
  });
  if (!res.ok) throw new Error(`Transition failed: ${res.statusText}`);
  return res.json();
}

export async function createCompanyGoal(goalData: any) {
  const res = await fetch('/api/hq/goals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(goalData)
  });
  if (!res.ok) throw new Error(`Goal creation failed: ${res.statusText}`);
  return res.json();
}

export async function createAIEmployee(empData: any) {
  const res = await fetch('/api/hq/employees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(empData)
  });
  if (!res.ok) throw new Error(`Employee creation failed: ${res.statusText}`);
  return res.json();
}

export async function updateAIEmployee(id: string, updates: any) {
  const res = await fetch(`/api/hq/employees/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  if (!res.ok) throw new Error(`Employee update failed: ${res.statusText}`);
  return res.json();
}

export async function dispatchCapability(capabilityOrObj: any, payloadArg?: any) {
  const body = typeof capabilityOrObj === 'string'
    ? { capability: capabilityOrObj, payload: payloadArg }
    : capabilityOrObj;

  const res = await fetch('/api/hq/capabilities/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`Capability request failed: ${res.statusText}`);
  return res.json();
}

export async function triggerScheduledJob(id: string) {
  const res = await fetch(`/api/hq/scheduled/${id}/run`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error(`Job execution failed: ${res.statusText}`);
  return res.json();
}

export async function markNotificationAsRead(id: string) {
  await fetch(`/api/hq/notifications/${id}/read`, { method: 'POST' });
}

export const markNotificationRead = markNotificationAsRead;

export async function processVoiceCommand(params: {
  sessionId?: string;
  transcript: string;
  confirmed?: boolean;
  reject?: boolean;
  timeoutMs?: number;
}) {
  const timeoutMs = params.timeoutMs || 25000;
  const controller = new AbortController();
  const timeoutTimer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const res = await fetch('/api/hq/voice/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal
    });
    clearTimeout(timeoutTimer);

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      if (res.status === 504 || res.status === 408) {
        throw new Error(`MODEL_TIMEOUT: ATLAS neural orchestration took too long to complete (${res.statusText || 'Gateway Timeout'}).`);
      }
      throw new Error(err.error || `Voice request failed: ${res.statusText}`);
    }
    return res.json();
  } catch (err: any) {
    clearTimeout(timeoutTimer);
    if (err.name === 'AbortError') {
      throw new Error(`MODEL_TIMEOUT: ATLAS AI response timed out after ${Math.round(timeoutMs / 1000)} seconds. The neural reasoning engine or CONNECT capability service is currently busy.`);
    }
    if (!navigator.onLine) {
      throw new Error('NETWORK_OFFLINE: Network connection is offline. Please check your internet connectivity.');
    }
    throw err;
  }
}

export async function fetchVoiceSessions() {
  const res = await fetch('/api/hq/voice/sessions');
  if (!res.ok) throw new Error(`Failed to load voice sessions: ${res.statusText}`);
  const json = await res.json();
  return json.data;
}

export async function createNewVoiceSession() {
  const res = await fetch('/api/hq/voice/sessions/new', { method: 'POST' });
  if (!res.ok) throw new Error(`Failed to create voice session: ${res.statusText}`);
  const json = await res.json();
  return json.data;
}

