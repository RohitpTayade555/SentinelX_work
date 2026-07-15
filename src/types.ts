export interface Employee {
  id: string;
  fullName: string;
  designation: string;
  department: string;
  branch: string;
  manager: string;
  email: string;
  phone: string;
  role: string;
  accessLevel: string;
  assignedDevices: string[];
  currentRiskScore: number;
  behaviourBaseline: {
    avgWorkingHours: number;
    usualLoginTime: string;
    usualDevices: string[];
    avgDownloadsMb: number;
  };
  lastLogin: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'MONITORED';
}

export interface Session {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  loginTime: string;
  logoutTime: string | null;
  device: string;
  browser: string;
  os: string;
  location: string;
  vpn: boolean;
  duration: string;
  commandsExecuted: string[];
  filesAccessed: string[];
  usbConnected: boolean;
  databaseQueries: string[];
  riskScore: number;
  status: 'ACTIVE' | 'TERMINATED' | 'COMPLETED';
}

export interface RiskEvent {
  id: string;
  type: string;
  severity: 'INFO' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  employeeId: string;
  employeeName: string;
  timestamp: string;
  evidence: string;
  description: string;
  recommendation: string;
  resolved: boolean;
}

export interface Incident {
  id: string;
  incidentId: string;
  title: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED';
  employeeId: string;
  employeeName: string;
  department: string;
  assignedAnalyst: string;
  evidenceCount: number;
  riskScore: number;
  createdTime: string;
  evidence: string[];
  timeline: { time: string; activity: string }[];
  notes: { analyst: string; text: string; time: string }[];
  resolution?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  timestamp: string;
  read: boolean;
}

export interface SecurityPolicy {
  id: string;
  name: string;
  status: boolean;
  scoreWeight: number;
}

export interface SystemStatus {
  id: string;
  name: string;
  category: 'CBS' | 'SWIFT' | 'ATM' | 'INTERNAL_PORTAL' | 'DATABASE';
  ipAddress: string;
  activeSessions: number;
  health: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  cpuUsage: number;
}

export interface SimulatorState {
  isRunning: boolean;
  currentStep: number;
  speed: 'NORMAL' | 'FAST' | 'INSTANT';
  history: { step: number; time: string; title: string; riskScore: number }[];
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  branch: string;
  permissions: string[];
}
