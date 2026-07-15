import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Terminal, AlertTriangle, ShieldCheck, Cpu, Database, Server, Wifi } from 'lucide-react';
import { SimulatorState, RiskEvent, Notification, Session } from '../types';

interface LiveMonitoringViewProps {
  simulatorState: SimulatorState;
  riskEvents: RiskEvent[];
  notifications: Notification[];
  sessions: Session[];
  onTriggerSimulation: (speed: 'NORMAL' | 'FAST' | 'INSTANT') => void;
  onResetSimulation: () => void;
}

export default function LiveMonitoringView({
  simulatorState,
  riskEvents,
  notifications,
  sessions,
  onTriggerSimulation,
  onResetSimulation
}: LiveMonitoringViewProps) {
  const [speed, setSpeed] = useState<'NORMAL' | 'FAST' | 'INSTANT'>('NORMAL');
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const consoleEndRef = useRef<HTMLDivElement>(null);

  // Generate realistic, random background system logs that stream when simulation is running or idle
  useEffect(() => {
    const defaultLogs = [
      `[${new Date().toLocaleTimeString()}] [SEC-INFO] Port 443 handshake validated for Branch Terminal Pune-B3.`,
      `[${new Date().toLocaleTimeString()}] [AUD-WARN] SSH remote connection requested from residential node Bangalore.`,
      `[${new Date().toLocaleTimeString()}] [SYS-OK] Core Banking System database replica synchronized successfully.`,
      `[${new Date().toLocaleTimeString()}] [IAM-INFO] Active directory validation successful for Aarav Sharma UPN.`,
      `[${new Date().toLocaleTimeString()}] [SYS-OK] ATM Transaction Switch controller returned zero telemetry exceptions.`,
      `[${new Date().toLocaleTimeString()}] [SEC-WARN] Late hours direct database query intercepted from administrative staff.`
    ];
    setConsoleLogs(defaultLogs);

    const interval = setInterval(() => {
      const logs = [
        `[${new Date().toLocaleTimeString()}] [SEC-INFO] Handshake verified at endpoint gateway: IP 10.12.8.14`,
        `[${new Date().toLocaleTimeString()}] [AUD-OK] Access log checkpoint committed in system audit log store.`,
        `[${new Date().toLocaleTimeString()}] [IAM-INFO] Privileged token refresh requested for IAM user: admin`,
        `[${new Date().toLocaleTimeString()}] [SYS-INFO] SWIFT transaction controller daemon running healthy (CPU: 12%).`,
        `[${new Date().toLocaleTimeString()}] [SEC-INFO] Behavioral baseline recalculated for 120 employees - no variance.`,
        `[${new Date().toLocaleTimeString()}] [SEC-WARN] Outlier database read limit warning for UPN Priyesh Sinha.`
      ];
      const randomLog = logs[Math.floor(Math.random() * logs.length)];
      setConsoleLogs(prev => [...prev.slice(-30), randomLog]);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Monitor simulator steps to append narrative logs to the terminal
  useEffect(() => {
    if (simulatorState.isRunning && simulatorState.currentStep >= 0) {
      const stepMsg = `[${new Date().toLocaleTimeString()}] [THREAT-ALERT-STEP-${simulatorState.currentStep + 1}] >>> ALERT: Rajeev Kumar activity triggered state: ${
        simulatorState.history[simulatorState.currentStep]?.title || 'Behaviour variance flagged'
      } (Calculated Risk Score: ${simulatorState.history[simulatorState.currentStep]?.riskScore}/100)`;
      setConsoleLogs(prev => [...prev, stepMsg]);
    }
    
    if (!simulatorState.isRunning && simulatorState.currentStep === -1) {
      setConsoleLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [SEC-INFO] SentinelX database reseeded. Simulation state: IDLE.`]);
    }
  }, [simulatorState.currentStep, simulatorState.isRunning]);

  // Auto scroll terminal
  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [consoleLogs]);

  const attackPipelineSteps = [
    { label: 'Login', desc: 'Remote login bypass operational schedule', stepId: 0 },
    { label: 'Unregistered Device', desc: 'Connecting Personal BYOD Laptop', stepId: 1 },
    { label: 'Database Access', desc: 'Opening privileged shell on CBS Host', stepId: 2 },
    { label: 'Sensitive Query', desc: 'Requested payroll master tables', stepId: 3 },
    { label: 'Data Export', desc: 'Staging bulk CSV hashes', stepId: 4 },
    { label: 'USB Connected', desc: 'Attaching physical storage drive', stepId: 5 },
    { label: 'Erasing Audit Logs', desc: 'Executing terminal log flush rm -rf', stepId: 6 },
    { label: 'Critical Threat', desc: 'SentinelX correlation match Level 5', stepId: 7 },
    { label: 'Active Killswitch', desc: 'Automated lockout: session killed', stepId: 8 }
  ];

  return (
    <div className="space-y-6">
      
      {/* Simulation Control Panel */}
      <div className="bg-card-dark border border-border-dark rounded-xl p-6 relative overflow-hidden">
        {/* Animated background glow when running */}
        {simulatorState.isRunning && (
          <div className="absolute top-0 right-0 w-80 h-80 bg-brand-danger/5 rounded-full blur-3xl animate-pulse-subtle"></div>
        )}
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border-dark/60">
          <div>
            <h3 className="text-base font-bold text-white mb-1.5 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-brand-success animate-ping"></span>
              <span>Insider Intrusion Simulation Console</span>
            </h3>
            <p className="text-xs text-[#AAB5C5] max-w-xl">
              SentinelX Cyber Attack Simulator enables administrators to reproduce a realistic insider exfiltration scenario. Click "Start Attack Simulation" to monitor threat assessment score metrics in real-time.
            </p>
          </div>
          
          <div className="flex items-center space-x-3.5 shrink-0">
            {/* Speed selection */}
            <div className="bg-bg-dark border border-border-dark rounded-lg p-1 flex">
              {(['NORMAL', 'FAST', 'INSTANT'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  disabled={simulatorState.isRunning}
                  className={`px-3 py-1 text-[10px] font-bold rounded cursor-pointer ${
                    speed === s 
                      ? 'bg-brand-primary text-white' 
                      : 'text-[#AAB5C5] hover:text-white disabled:opacity-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Launch action buttons */}
            <button
              onClick={() => onTriggerSimulation(speed)}
              disabled={simulatorState.isRunning}
              className="px-4 py-2 bg-brand-primary hover:bg-brand-primary/95 text-white rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Simulation</span>
            </button>

            <button
              onClick={onResetSimulation}
              className="px-3.5 py-2 bg-transparent hover:bg-border-dark/30 text-[#AAB5C5] hover:text-white border border-border-dark rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Visual Progress Pipeline */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs text-[#AAB5C5] mb-4">
            <span className="font-semibold">Attack Stage Pipeline Indicators</span>
            <span className="font-mono text-brand-secondary">
              {simulatorState.isRunning 
                ? `Active Simulation Running (Stage ${simulatorState.currentStep + 1}/9)`
                : simulatorState.currentStep === 8 
                  ? 'Simulation Lockout Completed' 
                  : 'System Idle • Waiting for trigger'
              }
            </span>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-9 gap-2">
            {attackPipelineSteps.map((step, idx) => {
              const isActive = simulatorState.isRunning && simulatorState.currentStep === step.stepId;
              const isPassed = simulatorState.currentStep > step.stepId;
              const isNotStarted = simulatorState.currentStep < step.stepId;

              return (
                <div 
                  key={step.label}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    isActive 
                      ? 'bg-brand-danger/10 border-brand-danger text-white animate-pulse-subtle shadow-md shadow-brand-danger/10' 
                      : isPassed 
                        ? 'bg-brand-primary/10 border-brand-primary/40 text-brand-secondary' 
                        : 'bg-bg-dark/40 border-border-dark text-[#AAB5C5]'
                  }`}
                >
                  <div className="text-[10px] font-bold tracking-tight uppercase leading-none truncate mb-1">
                    {step.label}
                  </div>
                  <div className="text-[8px] leading-tight text-[#AAB5C5] hidden md:block">
                    {step.desc}
                  </div>
                  {/* Status badge dot */}
                  <div className="mt-1.5 flex justify-center">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      isActive 
                        ? 'bg-brand-danger animate-ping' 
                        : isPassed 
                          ? 'bg-brand-secondary' 
                          : 'bg-[#1c2e4a]'
                    }`}></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Interactive Logs Terminal & Alert Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Terminal log panel */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-5 lg:col-span-2 flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-brand-secondary" />
              <h4 className="text-sm font-semibold text-white">SentinelX Forensics Log Auditor</h4>
            </div>
            <div className="flex items-center space-x-2 text-[10px] text-[#AAB5C5] font-mono">
              <span className="flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-success"></span>
                <span>Active</span>
              </span>
              <span>• Raw Audit Stream</span>
            </div>
          </div>

          <div className="flex-1 bg-[#03070b] border border-border-dark rounded-lg p-4 font-mono text-[11px] leading-relaxed text-brand-secondary overflow-y-auto max-h-[330px]">
            <div className="space-y-1.5">
              {consoleLogs.map((log, index) => {
                let colorClass = 'text-brand-secondary';
                if (log.includes('[SEC-WARN]')) colorClass = 'text-brand-warning';
                if (log.includes('[AUD-WARN]')) colorClass = 'text-brand-warning font-semibold';
                if (log.includes('[THREAT-ALERT-')) colorClass = 'text-brand-danger font-bold border-l-2 border-brand-danger pl-2';
                if (log.includes('SentinelX database reseeded.')) colorClass = 'text-brand-success font-semibold';

                return (
                  <div key={index} className={`${colorClass} transition-all duration-300`}>
                    {log}
                  </div>
                );
              })}
              <div ref={consoleEndRef} />
            </div>
          </div>
        </div>

        {/* Real-time Alerts Stack */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-5 flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-4 shrink-0">
            <h4 className="text-sm font-semibold text-white">Real-Time Threat Warnings</h4>
            <span className="px-2 py-0.5 bg-brand-danger/10 text-brand-danger rounded text-[9px] font-bold font-mono">
              SEC-OPS ALARMS
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {riskEvents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <ShieldCheck className="w-8 h-8 text-brand-success mb-2" />
                <h5 className="text-xs font-bold text-white">No Threat Indicator Triggered</h5>
                <p className="text-[10px] text-[#AAB5C5] max-w-[200px] mt-1 leading-normal">
                  Behavior parameters matching corporate base baseline metrics.
                </p>
              </div>
            ) : (
              riskEvents.map(evt => {
                const isCritical = evt.severity === 'CRITICAL';
                return (
                  <div 
                    key={evt.id} 
                    className={`p-3 rounded-lg border transition-all ${
                      isCritical 
                        ? 'bg-brand-danger/10 border-brand-danger/30 text-white' 
                        : 'bg-card-dark border-border-dark text-[#AAB5C5]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center space-x-1.5">
                        <AlertTriangle className={`w-4 h-4 ${isCritical ? 'text-brand-danger animate-pulse-subtle' : 'text-brand-warning'}`} />
                        <span className="text-xs font-bold text-white">{evt.type}</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold font-mono uppercase ${
                        isCritical ? 'bg-brand-danger text-white' : 'bg-brand-warning/20 text-brand-warning'
                      }`}>
                        {evt.severity}
                      </span>
                    </div>
                    <p className="text-[10px] leading-relaxed text-[#AAB5C5] mb-1">
                      {evt.description}
                    </p>
                    <div className="flex justify-between text-[9px] text-white/50 font-mono mt-2 pt-2 border-t border-border-dark/40">
                      <span>Operator UPN: {evt.employeeName}</span>
                      <span>{new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
