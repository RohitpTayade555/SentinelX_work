import React, { useState } from 'react';
import { Sliders, CheckCircle2, ShieldCheck, AlertTriangle, Play, Cpu, Sparkles, Plus, RefreshCw } from 'lucide-react';
import { SecurityPolicy } from '../types';

interface RecommendationsViewProps {
  policies: SecurityPolicy[];
  onTogglePolicy: (policyId: string) => Promise<void>;
}

export default function RecommendationsView({ policies, onTogglePolicy }: RecommendationsViewProps) {
  const [activePlaybook, setActivePlaybook] = useState<string | null>(null);
  const [actionSuccessText, setActionSuccessText] = useState<string | null>(null);
  const [isExecutingAction, setIsExecutingAction] = useState(false);

  const tacticalMitigations = [
    { id: 'MFA', title: 'Require Enterprise MFA Challenge', desc: 'Forces instant hardware verification codes on all active sessions.', impact: 'Low user disruption' },
    { id: 'IP_BLOCK', title: 'Block Flagged Remote VPN Nodes', desc: 'Adds anomalous geolocations and public proxy routes to block lists.', impact: 'High threat containment' },
    { id: 'TOKEN_REVOKE', title: 'Revoke Privileged Intranet Tokens', desc: 'Instantly logs out inactive directory nodes with elevated clearances.', impact: 'Terminates 3 active sessions' },
    { id: 'DUMP', title: 'Deploy Forensic Memory Dump', desc: 'Saves active cache and RAM payloads from Pune terminal for investigation.', impact: 'Safe analysis staging' }
  ];

  const handleExecuteMitigation = (title: string) => {
    setIsExecutingAction(true);
    setActionSuccessText(null);
    setTimeout(() => {
      setIsExecutingAction(false);
      setActionSuccessText(`✓ Operational directive "${title}" successfully dispatched across all branches.`);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      
      {/* Policy Rules Switchboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Interactive Policies List */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-border-dark/60 mb-5">
            <h4 className="text-sm font-bold text-white flex items-center space-x-1.5">
              <Sliders className="w-4 h-4 text-brand-secondary" />
              <span>SentinelX Security Correlation Engine</span>
            </h4>
            <span className="px-2 py-0.5 bg-[#00C2FF]/10 text-brand-secondary border border-brand-secondary/20 rounded text-[9px] font-bold font-mono">
              REAL-TIME RISK SHAPER
            </span>
          </div>

          <p className="text-xs text-[#AAB5C5] mb-6 leading-relaxed">
            Toggle global correlation policies on the fly. Enabling these rules instantly adjusts the platform’s real-time risk calculations and alters simulated telemetry thresholds.
          </p>

          <div className="space-y-4">
            {policies.map(p => (
              <div 
                key={p.id} 
                className="flex items-center justify-between p-3.5 bg-bg-dark/40 border border-border-dark rounded-xl transition-all hover:bg-bg-dark/60"
              >
                <div className="space-y-1 pr-4">
                  <h5 className="text-xs font-bold text-white leading-none">{p.name}</h5>
                  <p className="text-[10px] text-[#AAB5C5] leading-normal">
                    {p.id === 'POL-01' && 'Triggers an anomaly trigger when any user accesses core systems outside standard bank hours.'}
                    {p.id === 'POL-02' && 'Bans file staging of payroll or SWIFT logs on local BYOD laptop hard drives.'}
                    {p.id === 'POL-03' && 'Intercepts and flags terminal log flushing commands such as rm -rf and shred.'}
                    {p.id === 'POL-04' && 'Restricts core banking administration terminals to physical intranets, rejecting VPN bypass.'}
                  </p>
                </div>

                {/* Switch toggle */}
                <button
                  onClick={() => onTogglePolicy(p.id)}
                  className={`w-11 h-6 shrink-0 rounded-full transition-all relative p-0.5 cursor-pointer flex items-center ${
                    p.status ? 'bg-brand-success' : 'bg-border-dark'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full bg-white shadow-md transition-all ${
                    p.status ? 'translate-x-5' : 'translate-x-0'
                  }`}></span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Action Directives / Playbooks */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-border-dark/60 mb-5 flex justify-between items-center">
              <h4 className="text-sm font-bold text-white flex items-center space-x-1.5">
                <Cpu className="w-4 h-4 text-brand-secondary" />
                <span>Active SeOps Mitigation Directives</span>
              </h4>
            </div>

            <p className="text-xs text-[#AAB5C5] mb-5 leading-relaxed">
              Dispatched by SOC administrators to enforce targeted defensive containment without shutting down the bank’s entire intranet backbone.
            </p>

            {/* Execution message feedback */}
            {actionSuccessText && (
              <div className="mb-4 p-3 bg-brand-success/10 border border-brand-success/30 text-brand-success text-xs font-bold rounded-lg transition-all animate-pulse-subtle">
                {actionSuccessText}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {tacticalMitigations.map(mit => (
                <button
                  key={mit.id}
                  onClick={() => handleExecuteMitigation(mit.title)}
                  disabled={isExecutingAction}
                  className="p-3 bg-bg-dark/40 hover:bg-bg-dark/80 border border-border-dark hover:border-[#ffffff]/20 rounded-lg text-left transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <h5 className="text-xs font-bold text-white mb-1 leading-snug">{mit.title}</h5>
                    <p className="text-[10px] text-[#AAB5C5] leading-relaxed mb-2">{mit.desc}</p>
                  </div>
                  <span className="text-[9px] font-semibold text-brand-secondary">{mit.impact}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 p-3 bg-brand-primary/5 border border-brand-primary/20 rounded-lg flex items-center justify-between text-xs text-[#AAB5C5]">
            <span className="font-medium">All automated directives verified via SecOps Key HSM validation.</span>
            <ShieldCheck className="w-4 h-4 text-brand-secondary" />
          </div>
        </div>

      </div>

      {/* Compliance Checklist */}
      <div className="bg-card-dark border border-border-dark rounded-xl p-6">
        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Enterprise Compliance Checklist Audit</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-bg-dark/40 border border-border-dark rounded-lg flex items-start space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-brand-success shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs text-white block">RBI Annexure-I Guidelines</strong>
              <p className="text-[10px] text-[#AAB5C5]">Fully complies with regulatory mandates for continuous behavioral baseline logs and privilege isolation controls.</p>
            </div>
          </div>

          <div className="p-3 bg-bg-dark/40 border border-border-dark rounded-lg flex items-start space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-brand-success shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs text-white block">PCI-DSS v4.0 Requirement 10</strong>
              <p className="text-[10px] text-[#AAB5C5]">Satisfies requirements for capturing raw administrative system audit files and logging terminal command streams.</p>
            </div>
          </div>

          <div className="p-3 bg-bg-dark/40 border border-border-dark rounded-lg flex items-start space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-brand-success shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs text-white block">ISO/IEC 27001 Annex A.12</strong>
              <p className="text-[10px] text-[#AAB5C5]">Meets operational requirements for preventing unauthorized exfiltration and monitoring operational anomalies in real time.</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
