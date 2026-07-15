import { getDB, saveDB, Employee, Session, RiskEvent, Incident, Notification, resetDB } from './db';

export interface SimStep {
  time: string;
  title: string;
  description: string;
  riskScore: number;
  addedEvent?: string;
  incidentCreated?: boolean;
  actionTaken?: string;
}

export const SIMULATION_STEPS: SimStep[] = [
  {
    time: '09:00 AM',
    title: 'Anomalous Working Hours VPN Login',
    description: 'Rajeev Kumar logged in from remote VPN at 09:00 PM (anomalous hours relative to historical baseline). IP origin flagged as non-standard server hub.',
    riskScore: 35,
    addedEvent: 'Anomalous VPN Connection established outside corporate hours'
  },
  {
    time: '09:02 AM',
    title: 'Unrecognized BYOD Device Flagged',
    description: 'Active session started on an unregistered machine "Personal MacBook (BYOD)" bypass-mapping standard active directory corporate endpoints.',
    riskScore: 50,
    addedEvent: 'BYOD Connection bypass on corporate terminal'
  },
  {
    time: '09:03 AM',
    title: 'Database connection to Core CBS Database',
    description: 'Session bridged shell access to production server "CBS Prod DB" (IP: 10.12.80.25). Standard loan officers have no clearance for direct DB shell access.',
    riskScore: 65,
    addedEvent: 'Privileged database terminal shell opened on 10.12.80.25'
  },
  {
    time: '09:05 AM',
    title: 'Sensitive Customer Payroll Query Issued',
    description: 'Issued high-risk query: "SELECT * FROM customer_payroll_master;". Direct querying of sensitive employee or customer payout profiles is restricted.',
    riskScore: 78,
    addedEvent: 'Restricted Customer Database Payroll query issued'
  },
  {
    time: '09:06 AM',
    title: 'Bulk Database Export Command Executed',
    description: 'Attempted database export command writing 50,000 financial hashes and bank ledger rows into portable cache file "payroll_export_v2.csv".',
    riskScore: 85,
    addedEvent: 'Bulk ledger data exfiltration command detected'
  },
  {
    time: '09:07 AM',
    title: 'Physical USB Mass Storage Insertion',
    description: 'Physical USB Storage device connection detected on targeted terminal (Transcend USB 0x8564). Policy prohibits external hardware drives.',
    riskScore: 90,
    addedEvent: 'Unauthorized USB drive connected to privileged terminal'
  },
  {
    time: '09:08 AM',
    title: 'Core Audit Log Deletion Attempt',
    description: 'Critical host bash command executed: "rm -rf /var/log/audit.log" to erase investigative tracks on server CBS Prod DB.',
    riskScore: 94,
    addedEvent: 'Malicious attempt to destroy server event audit logs'
  },
  {
    time: '09:10 AM',
    title: 'Level 5 Critical Alert Triggered',
    description: 'SentinelX correlation rules matched multiple exfiltration indicators. Threat assessment elevated to CRITICAL. Automatic security dispatch.',
    riskScore: 94,
    addedEvent: 'Insider threat correlation triggered critical alert',
    incidentCreated: true
  },
  {
    time: '09:12 AM',
    title: 'SentinelX Active Response Lockout',
    description: 'SentinelX automated mitigation policies deployed. Active remote killswitch: User Rajeev Kumar suspended, session terminated, IP blocked at proxy gateway.',
    riskScore: 18, // Employee risk reset or goes low because they are isolated/locked
    actionTaken: 'Session Terminated, Account Suspended'
  }
];

export interface SimulatorState {
  isRunning: boolean;
  currentStep: number;
  speed: 'NORMAL' | 'FAST' | 'INSTANT';
  history: { step: number; time: string; title: string; riskScore: number }[];
}

let activeState: SimulatorState = {
  isRunning: false,
  currentStep: -1,
  speed: 'NORMAL',
  history: []
};

// Array of active Server-Sent Event connections
let sseClients: any[] = [];

export function getSimulatorState(): SimulatorState {
  return activeState;
}

export function registerSseClient(res: any) {
  sseClients.push(res);
}

export function removeSseClient(res: any) {
  sseClients = sseClients.filter(c => c !== res);
}

export function broadcastToSseClients(data: any) {
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  const activeClients: any[] = [];
  sseClients.forEach(client => {
    try {
      client.write(payload);
      activeClients.push(client);
    } catch (e) {
      // client disconnected, filter it out
    }
  });
  sseClients = activeClients;
}

let timeoutId: NodeJS.Timeout | null = null;

export function stopSimulation() {
  if (timeoutId) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
  activeState.isRunning = false;
  activeState.currentStep = -1;
  activeState.history = [];
}

export function resetSimulator() {
  stopSimulation();
  resetDB();
  broadcastToSseClients({ type: 'RESET', db: getDB(), simulator: activeState });
}

export function runNextSimulationStep() {
  const db = getDB();
  const nextStepIdx = activeState.currentStep + 1;

  if (nextStepIdx >= SIMULATION_STEPS.length) {
    // Done with simulation
    activeState.isRunning = false;
    broadcastToSseClients({ type: 'COMPLETE', db, simulator: activeState });
    return;
  }

  activeState.currentStep = nextStepIdx;
  const step = SIMULATION_STEPS[nextStepIdx];
  
  // Apply changes to database
  const rajeev = db.employees.find(e => e.fullName === 'Rajeev Kumar');
  
  // Find/create active session for Rajeev Kumar
  let session = db.sessions.find(s => s.employeeName === 'Rajeev Kumar' && s.status === 'ACTIVE');
  if (!session) {
    session = {
      id: 'SES-SIM-99',
      employeeId: rajeev?.id || 'EMP-1013',
      employeeName: 'Rajeev Kumar',
      department: 'Loans & Mortgages',
      loginTime: new Date().toISOString(),
      logoutTime: null,
      device: 'Personal MacBook (BYOD)',
      browser: 'Termius Console SSH v8.0',
      os: 'macOS Sonoma Enterprise',
      location: 'Remote IP (Location: Eastern Border IP Proxy)',
      vpn: true,
      duration: 'Active Now',
      commandsExecuted: [],
      filesAccessed: [],
      usbConnected: false,
      databaseQueries: [],
      riskScore: 18,
      status: 'ACTIVE'
    };
    db.sessions.unshift(session);
  }

  // Update Rajeev profile and active session
  if (rajeev) {
    rajeev.currentRiskScore = step.riskScore;
    if (nextStepIdx === SIMULATION_STEPS.length - 1) {
      rajeev.status = 'SUSPENDED';
    } else {
      rajeev.status = 'MONITORED';
    }
  }
  session.riskScore = step.riskScore;

  // Add commands/actions to the session based on step
  if (step.addedEvent) {
    session.commandsExecuted.push(step.addedEvent);
  }

  if (nextStepIdx === 1) {
    session.device = 'Personal MacBook (BYOD) - Tagged Unknown';
  }
  if (nextStepIdx === 3) {
    session.databaseQueries.push('SELECT COUNT(*) FROM customer_payroll_master;');
  }
  if (nextStepIdx === 4) {
    session.filesAccessed.push('customer_payroll_master.db');
  }
  if (nextStepIdx === 5) {
    session.filesAccessed.push('payroll_export_v2.csv');
  }
  if (nextStepIdx === 6) {
    session.usbConnected = true;
  }

  // Create real risk events
  if (nextStepIdx > 0 && step.addedEvent) {
    const isCritical = step.riskScore >= 90;
    const isHigh = step.riskScore >= 70 && step.riskScore < 90;
    const severity = isCritical ? 'CRITICAL' : isHigh ? 'HIGH' : 'MEDIUM';

    const newEvent: RiskEvent = {
      id: `EVT-SIM-${100 + nextStepIdx}`,
      type: step.title,
      severity,
      employeeId: rajeev?.id || 'EMP-1013',
      employeeName: 'Rajeev Kumar',
      timestamp: new Date().toISOString(),
      evidence: step.description,
      description: step.addedEvent,
      recommendation: SIMULATION_STEPS[nextStepIdx + 1]?.title || 'Lock user sessions and invoke MFA.',
      resolved: false
    };
    db.riskEvents.unshift(newEvent);

    // Create a real Notification
    const newNotif: Notification = {
      id: `nt-sim-${nextStepIdx}`,
      title: `${severity} Security Indicator Met`,
      message: `${step.title} flagged for Rajeev Kumar. Risk Score at ${step.riskScore}.`,
      severity: isCritical ? 'CRITICAL' : 'WARNING',
      timestamp: new Date().toISOString(),
      read: false
    };
    db.notifications.unshift(newNotif);
  }

  // Create real Incident in Kanban
  if (step.incidentCreated) {
    const newInc: Incident = {
      id: 'INC-SIM-999',
      incidentId: 'INC-SIM-999',
      title: 'Potential Core Banking Ledger Theft',
      priority: 'CRITICAL',
      status: 'OPEN',
      employeeId: rajeev?.id || 'EMP-1013',
      employeeName: 'Rajeev Kumar',
      department: 'Loans & Mortgages',
      assignedAnalyst: 'SecOps Threat Response',
      evidenceCount: 6,
      riskScore: 94,
      createdTime: new Date().toISOString(),
      evidence: [
        'Anomalous Night VPN Connection',
        'Direct core payroll DB shell access',
        'Physical transcend flash storage drive detected',
        'System audit trail log cleansing command issued'
      ],
      timeline: SIMULATION_STEPS.slice(0, nextStepIdx + 1).map((s, idx) => ({
        time: s.time,
        activity: s.title
      })),
      notes: [
        { analyst: 'SentinelX Engine', text: 'Automated threat correlation rules triggered Level 5 Critical Alert. Cross-referencing database query hashes.', time: new Date().toISOString() }
      ]
    };
    db.incidents.unshift(newInc);
  }

  // Handle final lockout step
  if (nextStepIdx === SIMULATION_STEPS.length - 1) {
    session.status = 'TERMINATED';
    session.logoutTime = new Date().toISOString();
    session.duration = 'Terminated via Policy';
    
    // Add note to incident
    const inc = db.incidents.find(i => i.id === 'INC-SIM-999');
    if (inc) {
      inc.status = 'INVESTIGATING';
      inc.notes.push({
        analyst: 'Automated Playbook Responder',
        text: 'Deploying mitigation script Sentinel-Shield-Kill. Session disconnected and user credentials disabled in AD database.',
        time: new Date().toISOString()
      });
      inc.timeline.push({
        time: '09:12 AM',
        activity: 'Active Mitigation: Terminal Locked and Active Token Revoked'
      });
    }
  }

  // Save changes
  saveDB();

  // Save history
  activeState.history.push({
    step: nextStepIdx,
    time: step.time,
    title: step.title,
    riskScore: step.riskScore
  });

  // Broadcast
  broadcastToSseClients({
    type: 'STEP',
    step: nextStepIdx,
    stepDetails: step,
    db,
    simulator: activeState
  });

  // Schedule next step if running
  if (activeState.isRunning) {
    let delay = 6000; // Normal: 6s
    if (activeState.speed === 'FAST') delay = 2500; // Fast: 2.5s
    if (activeState.speed === 'INSTANT') delay = 100; // Instant: 100ms

    timeoutId = setTimeout(() => {
      runNextSimulationStep();
    }, delay);
  }
}

export function startSimulation(speed: 'NORMAL' | 'FAST' | 'INSTANT' = 'NORMAL') {
  stopSimulation();
  // Ensure DB is fresh on start
  resetDB();

  activeState.isRunning = true;
  activeState.currentStep = -1;
  activeState.speed = speed;
  activeState.history = [];

  runNextSimulationStep();
}
