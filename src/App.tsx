import React, { useState, useEffect } from 'react';
import { 
  Shield, Activity, Terminal, UserCheck, Globe, AlertTriangle, 
  FileText, Users, MapPin, Sliders, Settings, LogOut, Bell, 
  Cpu, Lock, Layers, RefreshCw, X
} from 'lucide-react';

import { User, Employee, Session, RiskEvent, Incident, Notification, SecurityPolicy, SimulatorState } from './types';

// Import subcomponents
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import LiveMonitoringView from './components/LiveMonitoringView';
import SessionsView from './components/SessionsView';
import ThreatMapView from './components/ThreatMapView';
import IncidentView from './components/IncidentView';
import QuantumReadinessView from './components/QuantumReadinessView';
import EmployeeDirectoryView from './components/EmployeeDirectoryView';
import RecommendationsView from './components/RecommendationsView';

interface Toast {
  id: string;
  title: string;
  desc: string;
  type: 'INFO' | 'WARNING' | 'CRITICAL';
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedParam, setSelectedParam] = useState<string | null>(null);
  
  // Platform Database States
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [riskEvents, setRiskEvents] = useState<RiskEvent[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [policies, setPolicies] = useState<SecurityPolicy[]>([]);
  const [simulator, setSimulator] = useState<SimulatorState>({
    isRunning: false,
    currentStep: -1,
    speed: 'NORMAL',
    history: []
  });

  // Global UI states
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Add toast helper
  const addToast = (title: string, desc: string, type: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO') => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, title, desc, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // 1. Initial State Load
  const fetchState = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch('/api/db');
      const data = await response.json();
      if (data.db) {
        setEmployees(data.db.employees || []);
        setSessions(data.db.sessions || []);
        setRiskEvents(data.db.riskEvents || []);
        setIncidents(data.db.incidents || []);
        setNotifications(data.db.notifications || []);
        setPolicies(data.db.policies || []);
      }
      if (data.simulator) {
        setSimulator(data.simulator);
      }
    } catch (err) {
      console.error('Failed to load SentinelX data baseline:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // 2. Real-Time Server Sent Events Sync Listener
  useEffect(() => {
    // Only connect if the user is authenticated
    if (!user) return;

    fetchState();

    const eventSource = new EventSource('/api/events/stream');
    
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'INIT' || data.type === 'UPDATE' || data.type === 'STEP' || data.type === 'RESET' || data.type === 'COMPLETE') {
          if (data.db) {
            setEmployees(data.db.employees || []);
            setSessions(data.db.sessions || []);
            setRiskEvents(data.db.riskEvents || []);
            setIncidents(data.db.incidents || []);
            setNotifications(data.db.notifications || []);
            setPolicies(data.db.policies || []);
          }
          if (data.simulator) {
            setSimulator(data.simulator);
          }
          
          if (data.type === 'STEP' && data.stepDetails) {
            addToast(
              `SIM STEP: ${data.stepDetails.title}`,
              `Calculated Threat Risk is now ${data.stepDetails.riskScore}/100.`,
              data.stepDetails.riskScore > 75 ? 'CRITICAL' : 'WARNING'
            );
          }
          
          if (data.type === 'COMPLETE') {
            addToast(
              'MITIGATION COMPLETED',
              'Pune terminal isolated. Privileged access tokens revoked successfully.',
              'INFO'
            );
          }
        }
      } catch (err) {
        console.error('Failed to process incoming telemetry stream packet:', err);
      }
    };

    eventSource.onerror = (err) => {
      if (eventSource.readyState === EventSource.CONNECTING) {
        console.log('SSE Stream connection re-establishing...');
      } else {
        console.log('SSE Stream connection closed, auto-reconnecting...');
      }
    };

    return () => {
      eventSource.close();
    };
  }, [user]);

  // Handler functions for dispatching action commands
  const handleTriggerSimulation = async (speed: 'NORMAL' | 'FAST' | 'INSTANT') => {
    try {
      addToast('Simulator Command Sent', 'Deploying interactive exfiltration timeline simulation...', 'INFO');
      await fetch('/api/simulator/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ speed })
      });
    } catch (err) {
      console.error('Failed to trigger cyber attack simulation:', err);
    }
  };

  const handleResetSimulation = async () => {
    try {
      addToast('Simulator Reset Sent', 'Database seeded. Systems initialized to corporate baseline.', 'INFO');
      await fetch('/api/simulator/reset', { method: 'POST' });
    } catch (err) {
      console.error('Failed to reset simulation state:', err);
    }
  };

  const handleTerminateSession = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/terminate`, { method: 'POST' });
      if (res.ok) {
        addToast('Mitigation Executed', `Privileged session ${sessionId} successfully aborted.`, 'INFO');
        fetchState();
      }
    } catch (err) {
      console.error('Failed to dispatch terminal isolation:', err);
    }
  };

  const handleTogglePolicy = async (policyId: string) => {
    try {
      const res = await fetch(`/api/policies/${policyId}/toggle`, { method: 'POST' });
      if (res.ok) {
        addToast('Policy Updated', `Security policy shaper rules recalculated.`, 'INFO');
        fetchState();
      }
    } catch (err) {
      console.error('Failed to toggle correlation policy:', err);
    }
  };

  const handleAddNote = async (incidentId: string, text: string, analyst: string) => {
    try {
      const res = await fetch(`/api/incidents/${incidentId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, analyst })
      });
      if (res.ok) {
        addToast('Analyst Note Committed', 'Incident commentary log updated.', 'INFO');
        fetchState();
      }
    } catch (err) {
      console.error('Failed to record commentary:', err);
    }
  };

  const handleUpdateStatus = async (
    incidentId: string, 
    status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED',
    resolution?: string
  ) => {
    try {
      const res = await fetch(`/api/incidents/${incidentId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, resolution })
      });
      if (res.ok) {
        addToast('Incident Status Updated', `Case ${incidentId} transitioned to ${status}.`, 'INFO');
        fetchState();
      }
    } catch (err) {
      console.error('Failed to transition case state:', err);
    }
  };

  // Nav routing callback
  const handleNavigate = (tab: string, param?: string) => {
    setActiveTab(tab);
    if (param) {
      setSelectedParam(param);
    } else {
      setSelectedParam(null);
    }
  };

  // Login authentication check
  if (!user) {
    return <LoginView onLoginSuccess={(u) => setUser(u)} />;
  }

  // Sidebar navigation elements
  const sidebarItems = [
    { id: 'dashboard', label: 'SOC Dashboard', icon: Activity },
    { id: 'live', label: 'Live Monitoring', icon: Terminal },
    { id: 'sessions', label: 'Privileged Access', icon: Lock },
    { id: 'threatmap', label: 'Threat Intelligence', icon: Globe },
    { id: 'incidents', label: 'Incident Center', icon: Shield },
    { id: 'employees', label: 'Staff Directory', icon: Users },
    { id: 'policies', label: 'Compliance Policy', icon: Sliders },
    { id: 'quantum', label: 'Quantum Readiness', icon: Layers }
  ];

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-bg-dark text-white flex font-sans antialiased relative">
      
      {/* Dynamic Slide Toasts */}
      <div className="fixed bottom-6 right-6 space-y-3 z-50 w-full max-w-sm pointer-events-none">
        {toasts.map(toast => {
          let typeColor = 'border-brand-primary text-white';
          if (toast.type === 'WARNING') typeColor = 'border-brand-warning text-brand-warning';
          if (toast.type === 'CRITICAL') typeColor = 'border-brand-danger text-brand-danger animate-pulse-subtle';

          return (
            <div 
              key={toast.id}
              className={`p-4 bg-card-dark border rounded-xl shadow-2xl flex items-start space-x-3 pointer-events-auto transition-all transform translate-y-0`}
            >
              <div className="flex-1">
                <h5 className={`text-xs font-bold ${typeColor} uppercase tracking-wider`}>{toast.title}</h5>
                <p className="text-[11px] text-[#AAB5C5] mt-1 leading-normal">{toast.desc}</p>
              </div>
              <button 
                onClick={() => removeToast(toast.id)}
                className="text-[#AAB5C5] hover:text-white shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Persistent Left Sidebar Wrapper */}
      <aside className="w-64 bg-[#0A1420] border-r border-white/5 shrink-0 flex flex-col justify-between hidden md:flex">
        
        {/* Core application header */}
        <div className="p-6">
          <div className="flex items-center space-x-3 pb-6 border-b border-white/5">
            <div className="w-8 h-8 rounded bg-[#0B5FFF] flex items-center justify-center shrink-0">
              <div className="w-4 h-4 border-2 border-white rounded-sm"></div>
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white leading-tight flex items-center">
                <span>SENTINEL</span>
                <span className="text-[#00C2FF]">X</span>
              </h2>
              <span className="text-[9px] text-brand-secondary font-mono font-semibold uppercase tracking-widest leading-none block mt-0.5">BANK SECOPS</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 space-y-1">
            {sidebarItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-xs font-medium tracking-tight transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-[#0B5FFF]/10 text-[#00C2FF] border border-l-2 border-l-[#0B5FFF] border-white/5 font-bold' 
                      : 'bg-transparent text-[#AAB5C5] hover:text-white hover:bg-white/5 border border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.id === 'incidents' && incidents.filter(i => i.status !== 'CLOSED' && i.status !== 'RESOLVED').length > 0 && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-brand-danger animate-ping"></span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* System Status and Profile Card */}
        <div className="border-t border-white/5">
          <div className="p-4">
            <div className="bg-[#101B2D] p-3 rounded-lg border border-white/5">
              <p className="text-[9px] uppercase tracking-widest opacity-50 mb-1 font-mono">System Status</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#16C47F] shadow-[0_0_8px_#16C47F]"></div>
                <span className="text-[11px] text-white font-medium">Fully Operational</span>
              </div>
            </div>
          </div>

          <div className="p-4 pt-0 bg-bg-dark/10">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-bold text-xs text-[#00C2FF] shrink-0">
                {user.fullName.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-white leading-tight truncate">{user.fullName}</h4>
                <span className="text-[9px] text-[#00C2FF] font-bold uppercase tracking-tighter block truncate">{user.role}</span>
              </div>
            </div>
            <button 
              onClick={() => setUser(null)}
              className="w-full py-2 bg-transparent hover:bg-brand-danger/10 text-[#AAB5C5] hover:text-brand-danger border border-white/5 hover:border-brand-danger/20 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center space-x-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Terminate Session</span>
            </button>
          </div>
        </div>

      </aside>

      {/* Main workspace container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Navbar */}
        <header className="h-16 border-b border-white/5 bg-[#071018] shrink-0 px-8 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <h1 className="text-sm font-bold tracking-tight text-white uppercase hidden md:block">
              {sidebarItems.find(i => i.id === activeTab)?.label || 'Platform'}
            </h1>
            <div className="md:hidden flex items-center space-x-2">
              <Shield className="w-5 h-5 text-[#00C2FF]" />
              <span className="text-xs font-bold text-white">SentinelX</span>
            </div>

            {/* Network Scope Selector - Technical Dashboard signature element */}
            <div className="hidden lg:flex items-center space-x-2 border-l border-white/10 pl-6 py-1">
              <span className="text-xs text-white/50">Network Scope:</span>
              <select className="bg-transparent text-white text-xs font-medium focus:outline-none cursor-pointer hover:text-[#00C2FF] transition-all">
                <option className="bg-[#101B2D]" value="mumbai">All Mumbai Branches</option>
                <option className="bg-[#101B2D]" value="pune">Pune Branch Offices</option>
                <option className="bg-[#101B2D]" value="central">Central Data Center</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Status light - Neon success badge */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#16C47F]/10 border border-[#16C47F]/20 text-[#16C47F] text-[10px] font-mono font-bold rounded shadow-[0_0_8px_rgba(22,196,127,0.15)] uppercase">
              <span className="w-1.5 h-1.5 bg-[#16C47F] rounded-full animate-pulse shadow-[0_0_8px_#16C47F]"></span>
              <span>Audit Connection: Live</span>
            </div>

            {/* Refresh database trigger */}
            <button
              onClick={fetchState}
              disabled={isRefreshing}
              className="p-2 bg-[#101B2D] border border-white/5 rounded hover:border-white/20 text-[#AAB5C5] hover:text-white transition-all cursor-pointer"
              title="Refresh baseline metrics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>

            {/* Notifications counter */}
            <div className="relative">
              <button className="p-2 bg-[#101B2D] border border-white/5 rounded text-[#AAB5C5] hover:text-white transition-all cursor-pointer">
                <Bell className="w-3.5 h-3.5" />
              </button>
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF4D4F] text-white rounded-full flex items-center justify-center text-[8px] font-bold border border-[#071018]">
                  {unreadNotificationsCount}
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Inner views router */}
        <main className="flex-1 p-6">
          {activeTab === 'dashboard' && (
            <DashboardView 
              employees={employees} 
              incidents={incidents} 
              sessions={sessions}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'live' && (
            <LiveMonitoringView 
              simulatorState={simulator}
              riskEvents={riskEvents}
              notifications={notifications}
              sessions={sessions}
              onTriggerSimulation={handleTriggerSimulation}
              onResetSimulation={handleResetSimulation}
            />
          )}

          {activeTab === 'sessions' && (
            <SessionsView 
              sessions={sessions}
              onTerminateSession={handleTerminateSession}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'threatmap' && (
            <ThreatMapView 
              incidents={incidents}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'incidents' && (
            <IncidentView 
              incidents={incidents}
              employees={employees}
              selectedIncidentId={selectedParam}
              currentUser={user}
              onAddNote={handleAddNote}
              onUpdateStatus={handleUpdateStatus}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'employees' && (
            <EmployeeDirectoryView 
              employees={employees}
              selectedEmployeeId={selectedParam}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'policies' && (
            <RecommendationsView 
              policies={policies}
              onTogglePolicy={handleTogglePolicy}
            />
          )}

          {activeTab === 'quantum' && (
            <QuantumReadinessView />
          )}
        </main>
      </div>

    </div>
  );
}
