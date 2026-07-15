import React, { useState } from 'react';
import { Terminal, ShieldAlert, Eye, LogOut, ShieldOff, Search, Sliders } from 'lucide-react';
import { Session } from '../types';

interface SessionsViewProps {
  sessions: Session[];
  onTerminateSession: (sessionId: string) => Promise<void>;
  onNavigate: (tab: string, param?: string) => void;
}

export default function SessionsView({ sessions, onTerminateSession, onNavigate }: SessionsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'TERMINATED' | 'COMPLETED'>('ALL');
  const [selectedSessionLogs, setSelectedSessionLogs] = useState<Session | null>(null);
  const [killTargetId, setKillTargetId] = useState<string | null>(null);
  const [isKilling, setIsKilling] = useState(false);

  // Filter sessions
  const filteredSessions = sessions.filter(s => {
    const matchesSearch = s.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.device.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' ? true : s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleKillClick = (id: string) => {
    setKillTargetId(id);
  };

  const confirmKill = async () => {
    if (!killTargetId) return;
    setIsKilling(true);
    await onTerminateSession(killTargetId);
    setIsKilling(false);
    setKillTargetId(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Filters */}
      <div className="bg-card-dark border border-border-dark rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#AAB5C5]">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-bg-dark/60 border border-border-dark rounded-lg py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-brand-primary transition-all placeholder:text-[#AAB5C5]/70"
            placeholder="Search by Operator, Session ID, Workstation name..."
          />
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <Sliders className="w-4 h-4 text-[#AAB5C5]" />
          <span className="text-xs text-[#AAB5C5] font-medium">Session Status:</span>
          <div className="bg-bg-dark border border-border-dark rounded-lg p-1 flex space-x-1">
            {(['ALL', 'ACTIVE', 'TERMINATED', 'COMPLETED'] as const).map(f => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-3 py-1 text-[10px] font-bold rounded cursor-pointer ${
                  statusFilter === f 
                    ? 'bg-brand-primary text-white' 
                    : 'text-[#AAB5C5] hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="bg-card-dark border border-border-dark rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border-dark/60 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Privileged Logins Directory</h3>
          <span className="px-2.5 py-0.5 bg-[#00C2FF]/10 text-brand-secondary border border-brand-secondary/20 rounded text-[10px] font-bold font-mono">
            {sessions.filter(s => s.status === 'ACTIVE').length} CURRENT ACTIVE SESSIONS
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#AAB5C5] border-collapse">
            <thead>
              <tr className="bg-bg-dark/20 border-b border-border-dark/60">
                <th className="font-semibold text-white py-3.5 px-6">Session ID / Operator</th>
                <th className="font-semibold text-white py-3.5 px-4">Workstation / OS</th>
                <th className="font-semibold text-white py-3.5 px-4">Location & IP Address</th>
                <th className="font-semibold text-white py-3.5 px-4 text-center">VPN Tunneled</th>
                <th className="font-semibold text-white py-3.5 px-4 text-center">Threat Risk</th>
                <th className="font-semibold text-white py-3.5 px-4 text-center">Session Status</th>
                <th className="font-semibold text-white py-3.5 px-6 text-right">MITIGATION ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-dark/40">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <ShieldOff className="w-10 h-10 text-brand-warning/30 mx-auto mb-3" />
                    <h5 className="text-sm font-bold text-white">No Matching Access Sessions</h5>
                    <p className="text-xs text-[#AAB5C5] mt-1">Adjust search parameters or reseed the platform logs database.</p>
                  </td>
                </tr>
              ) : (
                filteredSessions.map((session) => {
                  const isActive = session.status === 'ACTIVE';
                  const isTerminated = session.status === 'TERMINATED';
                  const isCritical = session.riskScore > 75;

                  return (
                    <tr key={session.id} className="hover:bg-bg-dark/15 transition-all">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${
                            isActive 
                              ? isCritical 
                                ? 'bg-brand-danger/15 text-brand-danger animate-pulse-subtle' 
                                : 'bg-[#00C2FF]/10 text-brand-secondary'
                              : 'bg-border-dark/30 text-[#AAB5C5]'
                          }`}>
                            <Terminal className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-white">{session.employeeName}</div>
                            <div className="text-[10px] text-[#AAB5C5] font-mono leading-tight">
                              ID: {session.id} • Dept: {session.department}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-medium text-white">{session.device}</div>
                        <div className="text-[10px] text-[#AAB5C5] font-mono leading-tight">{session.os} • {session.browser}</div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-medium text-white">{session.location}</div>
                        <div className="text-[10px] text-[#AAB5C5] font-mono leading-tight">
                          {session.vpn ? 'IP Route: Proxy Bypass 10.22.4.15' : 'Direct Intranet Connection'}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                          session.vpn 
                            ? 'bg-brand-warning/10 text-brand-warning border border-brand-warning/20' 
                            : 'bg-border-dark/40 text-[#AAB5C5]'
                        }`}>
                          {session.vpn ? 'VPN ENABLED' : 'INTRANET'}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded font-bold font-mono text-xs ${
                          session.riskScore > 75 
                            ? 'bg-brand-danger/10 text-brand-danger border border-brand-danger/20' 
                            : session.riskScore > 40 
                              ? 'bg-brand-warning/10 text-brand-warning border border-brand-warning/20' 
                              : 'bg-brand-success/10 text-brand-success border border-brand-success/20'
                        }`}>
                          {session.riskScore}/100
                        </span>
                      </td>

                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-[10px] font-semibold ${
                          isActive 
                            ? 'bg-brand-success/15 text-brand-success' 
                            : isTerminated 
                              ? 'bg-brand-danger/15 text-brand-danger border border-brand-danger/25' 
                              : 'bg-border-dark/60 text-[#AAB5C5]'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-brand-success animate-ping' : isTerminated ? 'bg-brand-danger' : 'bg-gray-500'}`}></span>
                          <span>{session.status}</span>
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => setSelectedSessionLogs(session)}
                            className="p-1.5 bg-bg-dark/50 hover:bg-bg-dark text-brand-secondary rounded border border-border-dark transition-all cursor-pointer flex items-center space-x-1 text-[11px] font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Audit Commands</span>
                          </button>
                          
                          {isActive ? (
                            <button
                              onClick={() => handleKillClick(session.id)}
                              className="p-1.5 bg-brand-danger/15 hover:bg-brand-danger hover:text-white text-brand-danger rounded border border-brand-danger/20 transition-all cursor-pointer flex items-center space-x-1 text-[11px] font-bold"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                              <span>Kill Connection</span>
                            </button>
                          ) : (
                            <button
                              disabled
                              className="p-1.5 bg-bg-dark/30 text-white/20 rounded border border-border-dark/10 text-[11px] cursor-not-allowed font-medium"
                            >
                              Isolated
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Commands Modal */}
      {selectedSessionLogs && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 scanline-effect">
          <div className="w-full max-w-xl bg-card-dark border border-border-dark rounded-xl overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-bg-dark/60 border-b border-border-dark/80 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Terminal className="w-5 h-5 text-brand-secondary" />
                <h4 className="text-sm font-bold text-white">Console Session Audit Log • {selectedSessionLogs.employeeName}</h4>
              </div>
              <button 
                onClick={() => setSelectedSessionLogs(null)}
                className="text-xs text-[#AAB5C5] hover:text-white bg-bg-dark py-1 px-2.5 rounded border border-border-dark cursor-pointer font-medium"
              >
                Close Audit
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-[10px] text-[#AAB5C5] bg-bg-dark/40 p-3 rounded-lg border border-border-dark font-mono">
                <div>Session: <span className="text-white font-bold">{selectedSessionLogs.id}</span></div>
                <div>Status: <span className="text-white font-bold">{selectedSessionLogs.status}</span></div>
                <div>Location: <span className="text-white font-bold">{selectedSessionLogs.location}</span></div>
                <div>Device: <span className="text-white font-bold">{selectedSessionLogs.device}</span></div>
              </div>

              <div>
                <h5 className="text-xs font-semibold text-white mb-2 uppercase tracking-wide">Executed Commands Terminal Stream:</h5>
                <div className="bg-[#03070b] border border-border-dark rounded-lg p-4 font-mono text-[11px] text-brand-secondary h-44 overflow-y-auto">
                  {selectedSessionLogs.commandsExecuted.length === 0 ? (
                    <div className="text-white/40 italic">No terminal command sequences initiated during this active session.</div>
                  ) : (
                    <div className="space-y-1.5">
                      {selectedSessionLogs.commandsExecuted.map((cmd, i) => (
                        <div key={i} className={cmd.includes('rm -rf') || cmd.includes('exfiltration') || cmd.includes('tunnel') ? 'text-brand-danger font-bold border-l border-brand-danger pl-1.5' : 'text-brand-secondary'}>
                          $ {cmd}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h5 className="text-xs font-semibold text-white mb-2 uppercase tracking-wide">Accessed Sensitive Files Ledger:</h5>
                <div className="bg-bg-dark/30 border border-border-dark rounded-lg p-3 max-h-24 overflow-y-auto text-[11px]">
                  {selectedSessionLogs.filesAccessed.length === 0 ? (
                    <div className="text-white/40 italic">No sensitive bank files accessed or staged.</div>
                  ) : (
                    <ul className="list-disc pl-4 text-[#AAB5C5] space-y-1 font-mono">
                      {selectedSessionLogs.filesAccessed.map((f, i) => (
                        <li key={i} className="text-white font-bold">{f}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
            
            <div className="px-6 py-4 bg-bg-dark/60 border-t border-border-dark flex justify-between items-center">
              <span className="text-[10px] text-[#AAB5C5] uppercase font-mono">Telemetry verified via SHA-256 Checksums</span>
              <button
                onClick={() => {
                  setSelectedSessionLogs(null);
                  onNavigate('incidents');
                }}
                className="px-3.5 py-1.5 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-lg text-xs transition-all cursor-pointer"
              >
                Redirect to Incident Center
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kill Confirmation Modal */}
      {killTargetId && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-card-dark border border-brand-danger/30 rounded-xl overflow-hidden shadow-2xl p-6 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-danger/5 rounded-full blur-2xl"></div>
            
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-brand-danger/10 border border-brand-danger/30 rounded-xl flex items-center justify-center mb-4 text-brand-danger">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-white mb-1.5">CONFIRM PRIVILEGED REMOTE KILLSWITCH</h4>
              <p className="text-xs text-[#AAB5C5] leading-relaxed max-w-sm">
                Deploying this digital mitigation will immediately disrupt and terminate access session <strong className="text-white font-mono">{killTargetId}</strong>. Enterprise tokens will be revoked and Active Directory accounts flagged.
              </p>
            </div>

            <div className="mt-6 flex space-x-3">
              <button
                onClick={() => setKillTargetId(null)}
                className="flex-1 py-2.5 bg-transparent border border-border-dark hover:border-[#ffffff]/20 text-[#AAB5C5] font-semibold rounded-lg text-xs transition-all cursor-pointer"
              >
                Cancel Mitigation
              </button>
              <button
                onClick={confirmKill}
                disabled={isKilling}
                className="flex-1 py-2.5 bg-brand-danger hover:bg-brand-danger/95 text-white font-bold rounded-lg text-xs transition-all flex items-center justify-center space-x-1 cursor-pointer"
              >
                {isKilling ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <LogOut className="w-4 h-4" />
                    <span>Deploy Killswitch</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
