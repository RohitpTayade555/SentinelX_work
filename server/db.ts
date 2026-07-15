import * as fs from 'fs';
import * as path from 'path';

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

export interface DataStore {
  employees: Employee[];
  sessions: Session[];
  riskEvents: RiskEvent[];
  incidents: Incident[];
  notifications: Notification[];
  policies: SecurityPolicy[];
  systems: SystemStatus[];
}

const STORE_PATH = path.join(process.cwd(), 'data-store.json');

// Memory store fallback
let store: DataStore = {
  employees: [],
  sessions: [],
  riskEvents: [],
  incidents: [],
  notifications: [],
  policies: [],
  systems: []
};

const IndianFirstNames = [
  'Aarav', 'Vihaan', 'Aditya', 'Sai', 'Arjun', 'Rahul', 'Krishna', 'Rohit', 'Sandeep', 
  'Manoj', 'Sanjay', 'Prakash', 'Rajeev', 'Amit', 'Priyesh', 'Anil', 'Devendra', 'Sunil', 
  'Deepak', 'Alok', 'Vikram', 'Rohan', 'Abhishek', 'Karan', 'Vivek', 'Manish', 'Harish',
  'Ananya', 'Ishita', 'Diya', 'Sneha', 'Priyanka', 'Meera', 'Sunita', 'Pooja', 'Neha', 
  'Ritu', 'Swati', 'Kiran', 'Aarti', 'Shalini', 'Kavita', 'Renu', 'Jyoti', 'Preeti'
];

const IndianLastNames = [
  'Sharma', 'Patel', 'Verma', 'Iyer', 'Nair', 'Gupta', 'Murthy', 'Patil', 'Yadav', 
  'Joshi', 'Rao', 'Deshmukh', 'Kumar', 'Mishra', 'Sinha', 'Kulkarni', 'Prasad', 'Pandey',
  'Mehta', 'Reddy', 'Choudhury', 'Sen', 'Banerjee', 'Chatterjee', 'Dubey', 'Trivedi',
  'Bose', 'Gill', 'Johar', 'Kapoor', 'Malhotra', 'Soni', 'Saxena', 'Acharya', 'Naidu'
];

const Branches = [
  'Mumbai Corporate Head Office',
  'New Delhi Parliament Street Branch',
  'Bengaluru MG Road Retail Hub',
  'Hyderabad Hitech City Cyber Branch',
  'Chennai Anna Salai Treasury',
  'Kolkata Park Street Branch',
  'Pune Shivajinagar Branch',
  'Ahmedabad SG Highway Branch',
  'Kochi MG Road Branch',
  'Nagpur Sadar Regional Office'
];

const Departments = [
  'Loans & Mortgages',
  'Human Resources',
  'Treasury Operations',
  'Core IT Infrastructure',
  'Cyber Security Operations',
  'General Operations',
  'Regulatory Compliance',
  'Risk Management',
  'Audit & Controls',
  'Finance & Accounting'
];

const DesignationsByDept: Record<string, string[]> = {
  'Loans & Mortgages': ['Credit Manager', 'Senior Loan Officer', 'Loan Verifier', 'Underwriter'],
  'Human Resources': ['HR Generalist', 'Recruitment Manager', 'Payroll Administrator', 'HR Associate'],
  'Treasury Operations': ['Treasury FX Trader', 'Treasury Settlement Specialist', 'Liquidity Analyst'],
  'Core IT Infrastructure': ['System Administrator', 'Database Administrator', 'Network Engineer', 'IT Helpdesk Team Lead'],
  'Cyber Security Operations': ['SOC Analyst', 'IAM Security Administrator', 'Threat Intelligence Analyst'],
  'General Operations': ['Branch Vault Custodian', 'Clearing House Officer', 'KYC Verification Lead'],
  'Regulatory Compliance': ['Compliance Auditor', 'AML Transaction Monitoring Lead', 'Risk Advisory Specialist'],
  'Risk Management': ['Market Risk Analyst', 'Credit Risk Specialist', 'Operational Risk Manager'],
  'Audit & Controls': ['Internal IT Auditor', 'Process Risk Auditor', 'Compliance Supervisor'],
  'Finance & Accounting': ['Chief General Ledger Accountant', 'Fixed Assets Supervisor', 'Treasury Accountant']
};

export function seedData(): DataStore {
  const employees: Employee[] = [];
  const sessions: Session[] = [];
  const riskEvents: RiskEvent[] = [];
  const incidents: Incident[] = [];
  const notifications: Notification[] = [];
  
  const policies: SecurityPolicy[] = [
    { id: 'pol-1', name: 'Disable External USB Drive Connections', status: true, scoreWeight: 15 },
    { id: 'pol-2', name: 'MFA Enforcement on Privileged Shell Sessions', status: true, scoreWeight: 30 },
    { id: 'pol-3', name: 'Flag Late Night Database Core Access (11 PM - 5 AM)', status: true, scoreWeight: 20 },
    { id: 'pol-4', name: 'Flag VPN Connection from Multi-Session Geolocations', status: true, scoreWeight: 35 },
    { id: 'pol-5', name: 'Restrict Mass Customer Document Downloads (> 100 Files)', status: true, scoreWeight: 40 },
    { id: 'pol-6', name: 'Prevent Direct Audit Log Cleansing Attempts', status: true, scoreWeight: 50 }
  ];

  const systems: SystemStatus[] = [
    { id: 'sys-1', name: 'Core Banking System (CBS) Prod DB', category: 'DATABASE', ipAddress: '10.12.80.25', activeSessions: 42, health: 'HEALTHY', cpuUsage: 28 },
    { id: 'sys-2', name: 'SWIFT Gateway Transaction Controller', category: 'SWIFT', ipAddress: '10.12.80.12', activeSessions: 8, health: 'HEALTHY', cpuUsage: 14 },
    { id: 'sys-3', name: 'ATM Switch Terminal Daemon', category: 'ATM', ipAddress: '10.12.94.10', activeSessions: 112, health: 'HEALTHY', cpuUsage: 35 },
    { id: 'sys-4', name: 'Internal Employee Payroll Portal', category: 'INTERNAL_PORTAL', ipAddress: '10.12.82.40', activeSessions: 18, health: 'HEALTHY', cpuUsage: 19 },
    { id: 'sys-5', name: 'Internet Banking Web Server Farm', category: 'CBS', ipAddress: '10.12.80.5', activeSessions: 380, health: 'HEALTHY', cpuUsage: 45 },
    { id: 'sys-6', name: 'HDFC-Co-Branded Loan Origination System', category: 'INTERNAL_PORTAL', ipAddress: '10.12.84.14', activeSessions: 33, health: 'WARNING', cpuUsage: 78 }
  ];

  // Seed 150 Employees
  for (let i = 1; i <= 150; i++) {
    const fName = IndianFirstNames[Math.floor(Math.random() * IndianFirstNames.length)];
    const lName = IndianLastNames[Math.floor(Math.random() * IndianLastNames.length)];
    const fullName = `${fName} ${lName}`;
    const dept = Departments[Math.floor(Math.random() * Departments.length)];
    const designations = DesignationsByDept[dept];
    const designation = designations[Math.floor(Math.random() * designations.length)];
    const branch = Branches[Math.floor(Math.random() * Branches.length)];
    
    const empId = `EMP-${1000 + i}`;
    const email = `${fName.toLowerCase()}.${lName.toLowerCase()}@sentinelx-bank.com`;
    const phone = `+91 98${Math.floor(10000000 + Math.random() * 90000000)}`;
    
    // Level is higher for IT/Security, Traders and Vault custodians
    let accessLevel = 'Level 2 - Confidential Access';
    if (dept === 'Core IT Infrastructure' || dept === 'Cyber Security Operations' || dept === 'Treasury Operations') {
      accessLevel = 'Level 4 - Privileged Access';
    } else if (designation.includes('Manager') || designation.includes('Lead') || designation.includes('Custodian')) {
      accessLevel = 'Level 3 - Sensitive Administrative';
    } else {
      accessLevel = 'Level 1 - General Read-Only';
    }

    // Baseline behaviors
    const workingHrs = 8 + Math.floor(Math.random() * 3);
    const usualIn = `${9 + Math.floor(Math.random() * 2)}:00 AM`;
    const usualDevs = [`WS-IN-${empId}`, `MOBILE-IN-${empId}`];
    
    // Safe standard score
    const currentRiskScore = Math.floor(Math.random() * 22);

    // Initial Status
    let status: 'ACTIVE' | 'SUSPENDED' | 'MONITORED' = 'ACTIVE';
    if (currentRiskScore > 18) status = 'MONITORED';

    employees.push({
      id: empId,
      fullName,
      designation,
      department: dept,
      branch,
      manager: `Sanjay Deshpande (Regional Operations Director)`,
      email,
      phone,
      role: designation.includes('Manager') ? 'Manager' : designation.includes('Admin') || designation.includes('Analyst') ? 'Admin' : 'Auditor',
      accessLevel,
      assignedDevices: usualDevs,
      currentRiskScore,
      behaviourBaseline: {
        avgWorkingHours: workingHrs,
        usualLoginTime: usualIn,
        usualDevices: usualDevs,
        avgDownloadsMb: Math.floor(10 + Math.random() * 190)
      },
      lastLogin: new Date(Date.now() - Math.random() * 86400000 * 3).toISOString(),
      status
    });
  }

  // Inject a few "Monitored / Suspicious" employees with higher risk profiles
  const badEmployeeList = [
    { name: 'Rajeev Kumar', dept: 'Loans & Mortgages', desig: 'Senior Loan Officer', score: 94, status: 'MONITORED' as const },
    { name: 'Priyesh Sinha', dept: 'Treasury Operations', desig: 'Treasury FX Trader', score: 72, status: 'MONITORED' as const },
    { name: 'Karan Saxena', dept: 'Core IT Infrastructure', desig: 'Database Administrator', score: 55, status: 'MONITORED' as const }
  ];

  badEmployeeList.forEach((bad, idx) => {
    // Find matching employee or replace first 3 employees
    const target = employees[idx];
    target.fullName = bad.name;
    target.department = bad.dept;
    target.designation = bad.desig;
    target.currentRiskScore = bad.score;
    target.status = bad.status;
    target.email = `${bad.name.split(' ')[0].toLowerCase()}.${bad.name.split(' ')[1].toLowerCase()}@sentinelx-bank.com`;
  });

  // Seed 40 historical and 5 active Sessions
  const activeDeviceTypes = ['Corporate HP ZBook', 'Personal MacBook Pro', 'Secure ATM Shell Console', 'Admin Terminal Server'];
  const locations = ['Mumbai Main SOC', 'Pune Regional Hub', 'Delhi HQ Server Room', 'Home Office (VPN)', 'Unknown IP (Kolkata/External)'];
  const browsers = ['Chrome v112.5', 'Firefox Enterprise v110', 'Safari CoreService v16.3', 'PowerShell v7.2'];
  const osList = ['Windows 11 Enterprise', 'RedHat Enterprise Linux 9', 'macOS Sonoma Enterprise', 'Windows Server 2022'];

  for (let s = 1; s <= 45; s++) {
    const emp = employees[s % employees.length];
    const isVpn = Math.random() > 0.6;
    const isToday = s <= 10;
    
    const loginTime = isToday 
      ? new Date(Date.now() - Math.random() * 12 * 3600000).toISOString()
      : new Date(Date.now() - (s * 86400000) - Math.random() * 3600000).toISOString();
      
    const isCompleted = s > 5; // First 5 are active sessions
    const logoutTime = isCompleted 
      ? new Date(new Date(loginTime).getTime() + (3 + Math.floor(Math.random() * 6)) * 3600000).toISOString()
      : null;

    const device = emp.assignedDevices[0] || `WS-IN-${emp.id}`;
    const location = isVpn ? 'Home Office (VPN)' : locations[s % locations.length];
    
    sessions.push({
      id: `SES-${5000 + s}`,
      employeeId: emp.id,
      employeeName: emp.fullName,
      department: emp.department,
      loginTime,
      logoutTime,
      device,
      browser: browsers[s % browsers.length],
      os: osList[s % osList.length],
      location,
      vpn: isVpn,
      duration: isCompleted ? `${4 + Math.floor(Math.random() * 4)}h 12m` : 'Active Now',
      commandsExecuted: isVpn ? ['ssh root@10.12.80.25', 'query_vault_secrets', 'export_payroll_csv'] : ['select * from loan_accounts', 'update_scorecard_details'],
      filesAccessed: ['payroll_summary_2026.csv', 'customer_kyc_bulk_export.zip', 'internal_swift_transit.pdf'],
      usbConnected: s % 8 === 0,
      databaseQueries: ['SELECT * FROM customers LIMIT 100', 'UPDATE loan_applications SET credit_rating = 950 WHERE id = 4221'],
      riskScore: emp.currentRiskScore,
      status: isCompleted ? 'COMPLETED' : 'ACTIVE'
    });
  }

  // Ensure Rajeev Kumar has a highly active suspicious session
  const rajeev = employees.find(e => e.fullName === 'Rajeev Kumar')!;
  sessions.unshift({
    id: 'SES-9999',
    employeeId: rajeev.id,
    employeeName: rajeev.fullName,
    department: rajeev.department,
    loginTime: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    logoutTime: null,
    device: 'Personal MacBook (BYOD)',
    browser: 'PowerShell Terminal Connection',
    os: 'Windows Server / macOS Terminal Bridge',
    location: 'Remote IP (Location: Eastern Border IP Proxy)',
    vpn: true,
    duration: 'Active Now',
    commandsExecuted: [
      'connect --tunnel-bypass --port 443',
      'ssh root@10.12.80.25', 
      'rm -rf /var/log/audit.log',
      'cat /etc/passwd'
    ],
    filesAccessed: ['payroll_export_v2.csv', 'customer_hashes_salted.db', 'vault_keys_encrypted.pem'],
    usbConnected: true,
    databaseQueries: [
      'SELECT * FROM customer_payroll_master LIMIT 50000;',
      'DROP TABLE IF EXISTS audit_trails_temp;'
    ],
    riskScore: 94,
    status: 'ACTIVE'
  });

  // Seed 10 Risk Events
  riskEvents.push(
    {
      id: 'EVT-101',
      type: 'USB Drive Connection',
      severity: 'HIGH',
      employeeId: rajeev.id,
      employeeName: rajeev.fullName,
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      evidence: 'USB Vendor Code: 0x8564 (Transcend JetFlash), Volume Name: BACKUP_DB',
      description: 'An unauthorized USB flash drive connection was detected on a corporate workstation.',
      recommendation: 'Instantly lock the machine, disable USB mass storage protocol, and audit file transfers.',
      resolved: false
    },
    {
      id: 'EVT-102',
      type: 'Late Night Privileged Database Query',
      severity: 'CRITICAL',
      employeeId: rajeev.id,
      employeeName: rajeev.fullName,
      timestamp: new Date(Date.now() - 3400000).toISOString(),
      evidence: 'Target Database: Core Banking System (CBS) Prod DB (10.12.80.25), Action: Mass Export',
      description: 'User initiated an bulk database retrieval matching 50,000 sensitive records outside operational banking hours.',
      recommendation: 'Revoke database session, suspend IAM access token, and verify query clearance policy.',
      resolved: false
    },
    {
      id: 'EVT-103',
      type: 'Attempted Audit Log Deletion',
      severity: 'CRITICAL',
      employeeId: rajeev.id,
      employeeName: rajeev.fullName,
      timestamp: new Date(Date.now() - 3200000).toISOString(),
      evidence: 'Host: CBS Controller Server, Command: rm -rf /var/log/audit.log',
      description: 'An attempt to erase the primary host operating system security logs was intercepted by SentinelX Monitor.',
      recommendation: 'Terminate user terminal process immediately, dispatch CISO Notification, initiate forensic recovery.',
      resolved: false
    },
    {
      id: 'EVT-104',
      type: 'Anomalous Working Hours Login',
      severity: 'LOW',
      employeeId: 'EMP-1022',
      employeeName: 'Ananya Rao',
      timestamp: new Date(Date.now() - 10000000).toISOString(),
      evidence: 'Login Time: 03:14 AM (Normal Schedule: 9:00 AM - 5:30 PM)',
      description: 'User logged in from remote VPN during highly anomalous hours for their business department role.',
      recommendation: 'Trigger automated OTP Verification flow to confirm employee identity.',
      resolved: true
    },
    {
      id: 'EVT-105',
      type: 'Multi-Location Session Correlation',
      severity: 'MEDIUM',
      employeeId: 'EMP-1045',
      employeeName: 'Priyesh Sinha',
      timestamp: new Date(Date.now() - 15000000).toISOString(),
      evidence: 'Active Session 1: Mumbai HQ Desktop IP 10.1.14.88. Active Session 2: Remote VPN IP Bangalore (0.4s later).',
      description: 'Impossible physical travel threat detected. Credentials active concurrently in two geographically separated locations.',
      recommendation: 'Terminate secondary VPN session and require immediate hardware-token MFA check.',
      resolved: false
    }
  );

  // Seed Incidents (Kanban Structure)
  incidents.push(
    {
      id: 'INC-2026-001',
      incidentId: 'INC-2026-001',
      title: 'Potential Core Database Exfiltration Attempt',
      priority: 'CRITICAL',
      status: 'OPEN',
      employeeId: rajeev.id,
      employeeName: rajeev.fullName,
      department: rajeev.department,
      assignedAnalyst: 'Neha Kulkarni',
      evidenceCount: 4,
      riskScore: 94,
      createdTime: new Date(Date.now() - 3200000).toISOString(),
      evidence: [
        'Anomalous Late Night VPN Login (Eastern Border Proxy)',
        'Core Payroll Master Query (50,000 entries extracted)',
        'Banned USB Device Connected with Volume BACKUP_DB',
        'Command: rm -rf /var/log/audit.log'
      ],
      timeline: [
        { time: '09:00 PM', activity: 'User logged in from remote VPN bypass' },
        { time: '09:03 PM', activity: 'Triggered database export protocol matching payroll system' },
        { time: '09:06 PM', activity: 'Connected physical USB mass storage device' },
        { time: '09:08 PM', activity: 'Erase logs command issued but blocked by SentinelX kernel extension' }
      ],
      notes: [
        { analyst: 'Neha Kulkarni', text: 'This looks like an active insider data theft attempt. Employee is currently logged in. Initiating security mitigation protocol.', time: new Date().toISOString() }
      ]
    },
    {
      id: 'INC-2026-002',
      incidentId: 'INC-2026-002',
      title: 'Concurrent Physical & Remote Access',
      priority: 'HIGH',
      status: 'INVESTIGATING',
      employeeId: 'EMP-1045',
      employeeName: 'Priyesh Sinha',
      department: 'Treasury Operations',
      assignedAnalyst: 'Amit Mishra',
      evidenceCount: 2,
      riskScore: 72,
      createdTime: new Date(Date.now() - 14400000).toISOString(),
      evidence: [
        'Active desktop session at Mumbai Terminal B-14',
        'Simultaneous VPN authentication via Android mobile endpoint in Bangalore'
      ],
      timeline: [
        { time: '11:15 AM', activity: 'Physical card access recorded at Mumbai Treasury Gate' },
        { time: '11:18 AM', activity: 'Login to Treasury FX trading system' },
        { time: '11:19 AM', activity: 'VPN Session established from residential network in Bangalore' }
      ],
      notes: [
        { analyst: 'Amit Mishra', text: 'Contacting Priyesh at the desk to verify if he left his VPN session active on a personal mobile while traveling.', time: new Date(Date.now() - 7200000).toISOString() }
      ]
    },
    {
      id: 'INC-2026-003',
      incidentId: 'INC-2026-003',
      title: 'Privileged Command Execution Anomalies',
      priority: 'MEDIUM',
      status: 'RESOLVED',
      employeeId: 'EMP-1102',
      employeeName: 'Karan Saxena',
      department: 'Core IT Infrastructure',
      assignedAnalyst: 'Siddharth Sen',
      evidenceCount: 1,
      riskScore: 55,
      createdTime: new Date(Date.now() - 86400000).toISOString(),
      evidence: [
        'PowerShell commands executed: Get-Service | where status -eq Running'
      ],
      timeline: [
        { time: 'Yesterday 04:30 PM', activity: 'Logged in from server-management workspace' },
        { time: 'Yesterday 04:45 PM', activity: 'Executed script commands seeking system service status check' }
      ],
      notes: [
        { analyst: 'Siddharth Sen', text: 'User verified that this commands sequence was a routine maintenance monitoring script. Closed as true-positive routine.', time: new Date(Date.now() - 36000000).toISOString() }
      ],
      resolution: 'Verified routine server inspection activity. False threat correlation.'
    }
  );

  // Notifications
  notifications.push(
    {
      id: 'nt-1',
      title: 'Active Insider Intrusion Threat Detected',
      message: 'Critical session detected for Employee Rajeev Kumar. Risk Score has hit 94/100 due to suspected exfiltration commands.',
      severity: 'CRITICAL',
      timestamp: new Date().toISOString(),
      read: false
    },
    {
      id: 'nt-2',
      title: 'Impossible Travel Alert Triggered',
      message: 'Priyesh Sinha active session flagged. Mumbai Main and Bangalore residential IPs verified simultaneously.',
      severity: 'WARNING',
      timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
      read: false
    }
  );

  return {
    employees,
    sessions,
    riskEvents,
    incidents,
    notifications,
    policies,
    systems
  };
}

// Load DB from file, or seed new and save
export function initDB() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const dataStr = fs.readFileSync(STORE_PATH, 'utf-8');
      store = JSON.parse(dataStr);
      console.log('Loaded SentinelX local storage JSON database successfully.');
    } else {
      console.log('No existing data-store.json. Creating seed data...');
      store = seedData();
      saveDB();
    }
  } catch (error) {
    console.error('Error loading data store, seeding new state:', error);
    store = seedData();
    saveDB();
  }
}

export function saveDB() {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving data store to file system:', error);
  }
}

export function getDB(): DataStore {
  return store;
}

export function resetDB() {
  console.log('Resetting database and seeding fresh default SentinelX assets...');
  store = seedData();
  saveDB();
  return store;
}
