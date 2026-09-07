import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { hqStore } from './server/store';
import { processFounderCommand, chatWithAgent } from './server/atlas';
import { processVoiceInput } from './server/voice';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes FIRST
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      product: 'ADORBEE AI HQ',
      positioning: 'AI Workforce & Intelligence Layer of ADORBEE CONNECT',
      timestamp: new Date().toISOString()
    });
  });

  // Full HQ State
  app.get('/api/hq/state', (req, res) => {
    try {
      const state = hqStore.getState();
      res.json({ success: true, data: state });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Founder Command Dispatch to ATLAS AI CEO
  app.post('/api/hq/founder-command', async (req, res) => {
    try {
      const { instruction } = req.body;
      if (!instruction || typeof instruction !== 'string') {
        return res.status(400).json({ success: false, error: 'Instruction string is required' });
      }

      const result = await processFounderCommand(instruction.trim());
      const updatedState = hqStore.getState();

      res.json({
        success: true,
        data: {
          plan: result,
          updatedState
        }
      });
    } catch (err: any) {
      console.error('Founder command execution error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // AI Chat (Founder <-> ATLAS or Founder <-> AI Employee)
  app.post('/api/hq/chat', async (req, res) => {
    try {
      const { agentId, message } = req.body;
      if (!agentId || !message) {
        return res.status(400).json({ success: false, error: 'agentId and message are required' });
      }

      const reply = await chatWithAgent(agentId, message);
      res.json({ success: true, data: { reply } });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // ADORBEE AI HQ Voice Agent Processing
  app.post('/api/hq/voice/process', async (req, res) => {
    try {
      const { sessionId, transcript, confirmed, reject } = req.body;
      if (!transcript && !confirmed && !reject) {
        return res.status(400).json({ success: false, error: 'Voice transcript or decision parameter is required' });
      }

      const result = await processVoiceInput({
        sessionId,
        transcript: transcript || '',
        confirmed: !!confirmed,
        reject: !!reject
      });

      res.json({
        success: true,
        data: result
      });
    } catch (err: any) {
      console.error('Voice processing exception:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Get active or historical voice sessions
  app.get('/api/hq/voice/sessions', (req, res) => {
    try {
      const sessions = hqStore.getVoiceSessions();
      res.json({ success: true, data: sessions });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Create new voice session
  app.post('/api/hq/voice/sessions/new', (req, res) => {
    try {
      const session = hqStore.createVoiceSession();
      res.json({ success: true, data: session });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Decide on an Approval Request (Approve / Reject)
  app.post('/api/hq/approvals/:id/decide', (req, res) => {
    try {
      const { id } = req.params;
      const { decision, founderNotes } = req.body;

      if (decision !== 'approved' && decision !== 'rejected') {
        return res.status(400).json({ success: false, error: 'Decision must be "approved" or "rejected"' });
      }

      const result = hqStore.decideApproval(id, decision, founderNotes);
      if (!result.approval) {
        return res.status(404).json({ success: false, error: 'Approval request not found' });
      }

      res.json({ success: true, data: result, updatedState: hqStore.getState() });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Task Status Transition
  app.post('/api/hq/tasks/:id/transition', (req, res) => {
    try {
      const { id } = req.params;
      const { status, details } = req.body;

      const updated = hqStore.updateTaskStatus(id, status, details);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Task not found' });
      }

      res.json({ success: true, data: updated, updatedState: hqStore.getState() });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Create Goal
  app.post('/api/hq/goals', (req, res) => {
    try {
      const goal = hqStore.createGoal(req.body);
      res.json({ success: true, data: goal, updatedState: hqStore.getState() });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Create AI Employee
  app.post('/api/hq/employees', (req, res) => {
    try {
      const emp = hqStore.createEmployee(req.body);
      res.json({ success: true, data: emp, updatedState: hqStore.getState() });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Update AI Employee configuration
  app.patch('/api/hq/employees/:id', (req, res) => {
    try {
      const { id } = req.params;
      const emp = hqStore.updateEmployee(id, req.body);
      if (!emp) {
        return res.status(404).json({ success: false, error: 'Employee not found' });
      }
      res.json({ success: true, data: emp, updatedState: hqStore.getState() });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Dispatch CONNECT Capability Request
  app.post('/api/hq/capabilities/request', (req, res) => {
    try {
      const capReq = hqStore.dispatchCapabilityRequest(req.body);
      res.json({ success: true, data: capReq, updatedState: hqStore.getState() });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Trigger Scheduled Job
  app.post('/api/hq/scheduled/:id/run', (req, res) => {
    try {
      const { id } = req.params;
      const job = hqStore.executeScheduledJob(id);
      if (!job) {
        return res.status(404).json({ success: false, error: 'Scheduled job not found' });
      }
      res.json({ success: true, data: job, updatedState: hqStore.getState() });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Mark notification read
  app.post('/api/hq/notifications/:id/read', (req, res) => {
    try {
      const { id } = req.params;
      hqStore.markNotificationRead(id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Vite Middleware for Development / Static serving for Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ADORBEE AI HQ] Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
