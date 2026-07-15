import express from 'express';
import * as path from 'path';
import { createServer as createViteServer } from 'vite';
import { initDB, getDB, saveDB, Employee, Session, Incident, Notification, resetDB } from './server/db';
import { getSimulatorState, registerSseClient, removeSseClient, broadcastToSseClients, startSimulation, stopSimulation, resetSimulator } from './server/simulator';
import { generateSecurityRecommendations } from './server/gemini';

async function startServer() {
  // Initialize the database store (loads from data-store.json or seeds new)
  initDB();

  const app = express();
  const PORT = 3000;

  // Midlewares
  app.use(express.json());

  // API - Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', platform: 'SentinelX', timestamp: new Date().toISOString() });
  });

  // API - Database complete snapshot
  app.get('/api/db', (req, res) => {
    res.json({
      db: getDB(),
      simulator: getSimulatorState()
    });
  });

  // API - Authentication
  app.post('/api/auth/login', (req, res) => {
    const { username, password, role } = req.body;
    
    // Simple mock authentication for prototype purposes
    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required' });
      return;
    }

    const selectedRole = role || 'SOC Analyst';
    
    // Build a realistic administrative profile
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6InNlY29wcyIsImNpc28iOmZhbHNlLCJyb2xlIjoiU09DIEFuYWx5c3QiLCJpYXQiOjE2ODg4NjM2MDAsImV4cCI6MTY4ODg2NzIwMH0';
    
    res.json({
      token,
      user: {
        id: 'USR-771',
        fullName: username === 'admin' ? 'Siddharth Deshpande' : `${username.charAt(0).toUpperCase() + username.slice(1)} Kumar`,
        email: `${username}@sentinelx-bank.com`,
        role: selectedRole,
        branch: 'Mumbai Corporate SOC HQ',
        permissions: ['READ_ALL', 'WRITE_MITIGATIONS', 'EXECUTE_KILLSWITCH']
      }
    });
  });

  // API - Employees
  app.get('/api/employees', (req, res) => {
    const db = getDB();
    const { status, dept, search } = req.query;
    
    let list = [...db.employees];
    
    if (status) {
      list = list.filter(e => e.status === status);
    }
    if (dept) {
      list = list.filter(e => e.department === dept);
    }
    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(e => e.fullName.toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.designation.toLowerCase().includes(q));
    }
    
    // Sort high risk first
    list.sort((a, b) => b.currentRiskScore - a.currentRiskScore);
    
    res.json(list);
  });

  app.get('/api/employees/:id', (req, res) => {
    const db = getDB();
    const employee = db.employees.find(e => e.id === req.params.id);
    if (!employee) {
      res.status(404).json({ error: 'Employee profile not found' });
      return;
    }
    res.json(employee);
  });

  app.post('/api/employees/:id/status', (req, res) => {
    const db = getDB();
    const { status } = req.body;
    const employee = db.employees.find(e => e.id === req.params.id);
    
    if (!employee) {
      res.status(404).json({ error: 'Employee profile not found' });
      return;
    }

    if (!['ACTIVE', 'SUSPENDED', 'MONITORED'].includes(status)) {
      res.status(400).json({ error: 'Invalid status specification' });
      return;
    }

    employee.status = status;
    saveDB();

    // If suspended, terminate all their active sessions
    if (status === 'SUSPENDED') {
      db.sessions.forEach(s => {
        if (s.employeeId === req.params.id && s.status === 'ACTIVE') {
          s.status = 'TERMINATED';
          s.logoutTime = new Date().toISOString();
          s.duration = 'Terminated via Policy';
        }
      });
      saveDB();
    }

    // Notify clients of state change
    const state = getSimulatorState();
    broadcastToSseClients({ type: 'UPDATE', db, simulator: state });
    
    res.json({ message: 'Employee access status updated successfully', employee });
  });

  // API - Sessions
  app.get('/api/sessions', (req, res) => {
    const db = getDB();
    const { status, search } = req.query;
    
    let list = [...db.sessions];
    
    if (status) {
      list = list.filter(s => s.status === status);
    }
    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(s => s.employeeName.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.device.toLowerCase().includes(q));
    }
    
    res.json(list);
  });

  app.post('/api/sessions/:id/terminate', (req, res) => {
    const db = getDB();
    const session = db.sessions.find(s => s.id === req.params.id);
    
    if (!session) {
      res.status(404).json({ error: 'Active session not found' });
      return;
    }

    session.status = 'TERMINATED';
    session.logoutTime = new Date().toISOString();
    session.duration = 'Terminated by Operator';
    
    // Also log a notification about session termination
    const newNotif: Notification = {
      id: `nt-kill-${Date.now()}`,
      title: 'Privileged Access Suspended',
      message: `Active session ${session.id} for ${session.employeeName} was manually killed by SOC Admin.`,
      severity: 'WARNING',
      timestamp: new Date().toISOString(),
      read: false
    };
    db.notifications.unshift(newNotif);

    // Save
    saveDB();

    // Broadcast SSE updates
    const state = getSimulatorState();
    broadcastToSseClients({ type: 'UPDATE', db, simulator: state });

    res.json({ message: 'Privileged session terminated immediately', session });
  });

  // API - Incidents
  app.get('/api/incidents', (req, res) => {
    const db = getDB();
    res.json(db.incidents);
  });

  app.post('/api/incidents/:id/notes', (req, res) => {
    const db = getDB();
    const { text, analyst } = req.body;
    const incident = db.incidents.find(i => i.id === req.params.id);
    
    if (!incident) {
      res.status(404).json({ error: 'Incident file not found' });
      return;
    }

    incident.notes.push({
      analyst: analyst || 'SOC Analyst',
      text,
      time: new Date().toISOString()
    });
    
    saveDB();

    const state = getSimulatorState();
    broadcastToSseClients({ type: 'UPDATE', db, simulator: state });

    res.json(incident);
  });

  app.post('/api/incidents/:id/status', (req, res) => {
    const db = getDB();
    const { status, resolution } = req.body;
    const incident = db.incidents.find(i => i.id === req.params.id);
    
    if (!incident) {
      res.status(404).json({ error: 'Incident file not found' });
      return;
    }

    incident.status = status;
    if (resolution) {
      incident.resolution = resolution;
    }
    
    incident.timeline.push({
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      activity: `Incident status updated to ${status}`
    });

    saveDB();

    const state = getSimulatorState();
    broadcastToSseClients({ type: 'UPDATE', db, simulator: state });

    res.json(incident);
  });

  // API - Risk Events
  app.get('/api/risk-events', (req, res) => {
    const db = getDB();
    res.json(db.riskEvents);
  });

  // API - Notifications
  app.get('/api/notifications', (req, res) => {
    const db = getDB();
    res.json(db.notifications);
  });

  app.post('/api/notifications/read-all', (req, res) => {
    const db = getDB();
    db.notifications.forEach(n => n.read = true);
    saveDB();
    
    const state = getSimulatorState();
    broadcastToSseClients({ type: 'UPDATE', db, simulator: state });
    
    res.json({ message: 'All notifications marked as read' });
  });

  // API - Policies
  app.get('/api/policies', (req, res) => {
    const db = getDB();
    res.json(db.policies);
  });

  app.post('/api/policies/:id/toggle', (req, res) => {
    const db = getDB();
    const policy = db.policies.find(p => p.id === req.params.id);
    if (!policy) {
      res.status(404).json({ error: 'Security policy not found' });
      return;
    }
    policy.status = !policy.status;
    saveDB();

    const state = getSimulatorState();
    broadcastToSseClients({ type: 'UPDATE', db, simulator: state });

    res.json(policy);
  });

  // API - Systems
  app.get('/api/systems', (req, res) => {
    const db = getDB();
    res.json(db.systems);
  });

  // API - Attack Simulator Controls
  app.post('/api/simulator/start', (req, res) => {
    const { speed } = req.body;
    startSimulation(speed || 'NORMAL');
    res.json({ message: 'Cyber attack simulation triggered', state: getSimulatorState() });
  });

  app.post('/api/simulator/trigger', (req, res) => {
    const { speed } = req.body;
    startSimulation(speed || 'NORMAL');
    res.json({ message: 'Cyber attack simulation triggered', state: getSimulatorState() });
  });

  app.post('/api/simulator/reset', (req, res) => {
    resetSimulator();
    res.json({ message: 'SentinelX database and simulator restored successfully', state: getSimulatorState() });
  });

  app.get('/api/simulator/status', (req, res) => {
    res.json(getSimulatorState());
  });

  // API - Investigation assistant recommendations via server-side Gemini
  app.post('/api/recommendations/analyze', async (req, res) => {
    const { employeeId, sessionId } = req.body;
    const db = getDB();
    
    const employee = db.employees.find(e => e.id === employeeId);
    if (!employee) {
      res.status(404).json({ error: 'Employee not found' });
      return;
    }

    const session = db.sessions.find(s => s.id === sessionId) || db.sessions.find(s => s.employeeId === employeeId);
    
    const activities = session?.commandsExecuted || ['System login check', 'View profile dashboard'];
    const files = session?.filesAccessed || ['No sensitive file copies detected'];
    const system = session?.device || 'Admin Workplace Terminal';

    try {
      const report = await generateSecurityRecommendations(
        employee.fullName,
        employee.department,
        employee.designation,
        employee.currentRiskScore,
        activities,
        files,
        system
      );
      res.json(report);
    } catch (e) {
      res.status(500).json({ error: 'Failed to generate behavioral analytics summary' });
    }
  });

  // Server-Sent Events (SSE) Route for live real-time dashboard updates
  app.get('/api/events/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    // Immediately push initial hydration payload
    const initialPayload = {
      type: 'INIT',
      db: getDB(),
      simulator: getSimulatorState()
    };
    res.write('retry: 3000\n\n');
    res.write(`data: ${JSON.stringify(initialPayload)}\n\n`);

    // Register SSE client
    registerSseClient(res);

    // Keep-alive heartbeat every 15 seconds
    const intervalId = setInterval(() => {
      try {
        res.write(': heartbeat\n\n');
      } catch (e) {
        // failed to write, client probably closed
      }
    }, 15000);

    req.on('close', () => {
      clearInterval(intervalId);
      removeSseClient(res);
    });
  });

  // Vite Integration for frontend asset resolution
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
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
    console.log(`=================================================`);
    console.log(` SentinelX Full-Stack Server listening on Port ${PORT}`);
    console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
    console.log(` Ingress reverse proxy routed to: http://localhost:${PORT}`);
    console.log(`=================================================`);
  });
}

startServer().catch(err => {
  console.error('Failed to launch full-stack server instance:', err);
});
