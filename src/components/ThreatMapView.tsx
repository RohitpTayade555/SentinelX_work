import React, { useState } from 'react';
import { MapPin, ShieldAlert, CheckCircle2, Server, Globe, ArrowRight } from 'lucide-react';
import { Incident } from '../types';

interface ThreatMapViewProps {
  incidents: Incident[];
  onNavigate: (tab: string, param?: string) => void;
}

export default function ThreatMapView({ incidents, onNavigate }: ThreatMapViewProps) {
  const [selectedBranchId, setSelectedBranchId] = useState<string>('MUM');

  // Pune incident status
  const isPuneAttacked = incidents.some(i => i.employeeName === 'Rajeev Kumar' && i.status !== 'RESOLVED' && i.status !== 'CLOSED');

  const branches = [
    { id: 'DEL', name: 'Delhi NCR Hub', x: '45%', y: '25%', activeNodes: 120, health: 'HEALTHY', incidents: 0 },
    { id: 'MUM', name: 'Mumbai Corporate SOC HQ', x: '25%', y: '55%', activeNodes: 450, health: 'HEALTHY', incidents: 0 },
    { id: 'PUN', name: 'Pune Loans Division', x: '28%', y: '61%', activeNodes: 85, health: isPuneAttacked ? 'CRITICAL' : 'HEALTHY', incidents: isPuneAttacked ? 1 : 0 },
    { id: 'BLR', name: 'Bengaluru Tech Center', x: '42%', y: '78%', activeNodes: 280, health: 'HEALTHY', incidents: 0 },
    { id: 'HYD', name: 'Hyderabad Operations Node', x: '45%', y: '65%', activeNodes: 140, health: 'HEALTHY', incidents: 0 },
    { id: 'CCU', name: 'Kolkata Regional Vault', x: '75%', y: '45%', activeNodes: 95, health: 'HEALTHY', incidents: 0 },
    { id: 'MAA', name: 'Chennai Clearing Center', x: '48%', y: '82%', activeNodes: 110, health: 'HEALTHY', incidents: 0 }
  ];

  const selectedBranch = branches.find(b => b.id === selectedBranchId) || branches[1];

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Geometric Threat Map Canvas */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6 lg:col-span-8 flex flex-col items-center justify-center relative min-h-[480px]">
          {/* Futuristic radar circles */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,194,255,0.03),transparent)]"></div>
          
          <div className="absolute top-4 left-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">India SecOps Grid Node Topology</h4>
            <p className="text-[10px] text-[#AAB5C5]">Click any operational marker to verify localized compliance parameters.</p>
          </div>

          {/* Interactive geometric map container */}
          <div className="relative w-full max-w-[400px] h-[360px] bg-bg-dark/15 border border-border-dark/60 rounded-xl p-4 overflow-hidden mt-6 flex items-center justify-center">
            
            {/* Visual grid pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:16px_16px]"></div>

            {/* Simulated abstract outline of India */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-10 text-brand-secondary" stroke="currentColor" strokeWidth="0.5" fill="none">
              <polygon points="40,10 55,20 52,40 80,45 60,60 50,85 45,90 40,80 20,60 25,45 35,30" />
            </svg>

            {/* Render coordinates pins */}
            {branches.map(b => {
              const isActive = selectedBranchId === b.id;
              const isCrit = b.health === 'CRITICAL';
              
              return (
                <button
                  key={b.id}
                  onClick={() => setSelectedBranchId(b.id)}
                  style={{ left: b.x, top: b.y }}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none z-20 group"
                >
                  <span className="relative flex h-5 w-5 items-center justify-center">
                    {/* Ring ping animation */}
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      isCrit ? 'bg-brand-danger' : isActive ? 'bg-brand-secondary' : 'bg-[#00C2FF]/30'
                    }`}></span>
                    {/* Solid core dot */}
                    <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                      isCrit ? 'bg-brand-danger' : isActive ? 'bg-brand-secondary' : 'bg-[#1c2e4a] border border-[#00C2FF]/50'
                    }`}></span>
                  </span>

                  {/* Hover tooltip */}
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 bg-bg-dark border border-border-dark py-1 px-2.5 rounded text-[10px] font-bold text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all pointer-events-none shadow-xl">
                    {b.name}
                  </span>
                </button>
              );
            })}

          </div>
        </div>

        {/* Right Column: Node Details & System Health */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-5 lg:col-span-4 flex flex-col justify-between h-[480px]">
          <div>
            <div className="pb-4 border-b border-border-dark/60 mb-5">
              <span className="text-[9px] text-brand-secondary font-mono tracking-widest uppercase">Target Branch Telemetry</span>
              <h3 className="text-base font-bold text-white mt-1 flex items-center space-x-1.5">
                <Globe className="w-5 h-5 text-brand-secondary" />
                <span>{selectedBranch.name}</span>
              </h3>
            </div>

            <div className="space-y-4 text-xs text-[#AAB5C5]">
              
              {/* Health state */}
              <div className="flex justify-between items-center p-3 bg-bg-dark/40 border border-border-dark rounded-lg">
                <span>Core System Health Status:</span>
                <span className={`px-2 py-0.5 rounded font-extrabold font-mono text-[10px] ${
                  selectedBranch.health === 'HEALTHY' 
                    ? 'bg-brand-success/15 text-brand-success border border-brand-success/20' 
                    : 'bg-brand-danger/15 text-brand-danger border border-brand-danger/25 animate-pulse-subtle'
                }`}>
                  {selectedBranch.health}
                </span>
              </div>

              {/* Connections */}
              <div className="flex justify-between items-center py-2 border-b border-border-dark/40 font-mono">
                <span>Active Core Connections:</span>
                <strong className="text-white text-sm">{selectedBranch.activeNodes}</strong>
              </div>

              {/* Incidents */}
              <div className="flex justify-between items-center py-2 border-b border-border-dark/40 font-mono">
                <span>Unmitigated Inside Incidents:</span>
                <strong className={selectedBranch.incidents > 0 ? 'text-brand-danger font-bold' : 'text-white'}>
                  {selectedBranch.incidents}
                </strong>
              </div>

              {/* Hardware diagnostics */}
              <div className="space-y-2.5 pt-2">
                <span className="block text-[10px] uppercase font-bold tracking-wider text-white">Grid Hardware Diagnostics</span>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="bg-bg-dark p-2 rounded border border-border-dark">
                    CPU Load: <span className="text-brand-success font-bold">12%</span>
                  </div>
                  <div className="bg-bg-dark p-2 rounded border border-border-dark">
                    RAM Usage: <span className="text-brand-success font-bold">45%</span>
                  </div>
                  <div className="bg-bg-dark p-2 rounded border border-border-dark">
                    SSL Ping: <span className="text-brand-success font-bold">8ms</span>
                  </div>
                  <div className="bg-bg-dark p-2 rounded border border-border-dark col-span-2">
                    Crypto Standard: <span className="text-brand-secondary font-bold">ML-KEM-768 (Quantum Secure)</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Prompt banner to direct to Incidents center if branch contains active threat */}
          {selectedBranch.incidents > 0 ? (
            <button
              onClick={() => onNavigate('incidents')}
              className="w-full py-2.5 bg-brand-danger hover:bg-brand-danger/95 text-white text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-1.5 shadow-lg shadow-brand-danger/10 animate-pulse-subtle"
            >
              <span>Isolate Branch Threat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="p-3 bg-brand-success/5 border border-brand-success/20 text-brand-success text-[10px] rounded-lg text-center font-mono">
              ✓ Cryptographic tunnels and firewall hashes active.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
