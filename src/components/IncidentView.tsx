import React, { useState } from 'react';
import { ShieldAlert, Users, Calendar, AlertTriangle, Play, CheckCircle, ChevronRight, User, CornerDownRight, MessageSquare, Send, Cpu, ShieldCheck } from 'lucide-react';
import { Incident, Employee } from '../types';

interface IncidentViewProps {
  incidents: Incident[];
  employees: Employee[];
  selectedIncidentId: string | null;
  currentUser: any;
  onAddNote: (incidentId: string, text: string, analyst: string) => Promise<void>;
  onUpdateStatus: (incidentId: string, status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED', resolution?: string) => Promise<void>;
  onNavigate: (tab: string, param?: string) => void;
}

export default function IncidentView({
  incidents,
  employees,
  selectedIncidentId,
  currentUser,
  onAddNote,
  onUpdateStatus,
  onNavigate
}: IncidentViewProps) {
  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(selectedIncidentId);
  const [noteText, setNoteText] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [geminiReport, setGeminiReport] = useState<any | null>(null);
  const [isAnalyzingGemini, setIsAnalyzingGemini] = useState(false);
  const [resolveText, setResolveText] = useState('');
  const [showResolveInput, setShowResolveInput] = useState(false);

  // Kanban categorizations
  const openIncidents = incidents.filter(i => i.status === 'OPEN');
  const investigatingIncidents = incidents.filter(i => i.status === 'INVESTIGATING');
  const resolvedIncidents = incidents.filter(i => i.status === 'RESOLVED');
  const closedIncidents = incidents.filter(i => i.status === 'CLOSED');

  const selectedIncident = incidents.find(i => i.id === activeIncidentId);

  const handleSelectIncident = (id: string) => {
    setActiveIncidentId(id);
    setGeminiReport(null);
    setShowResolveInput(false);
  };

  const submitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim() || !activeIncidentId) return;
    setIsSubmittingNote(true);
    await onAddNote(activeIncidentId, noteText, currentUser?.fullName || 'SOC Operator');
    setNoteText('');
    setIsSubmittingNote(false);
  };

  const handleAnalyzeGemini = async () => {
    if (!selectedIncident) return;
    setIsAnalyzingGemini(true);
    setGeminiReport(null);

    try {
      const res = await fetch('/api/recommendations/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: selectedIncident.employeeId,
          sessionId: 'SES-SIM-99'
        })
      });
      const data = await res.json();
      setGeminiReport(data);
    } catch (err) {
      console.error('Gemini audit report request failed:', err);
    } finally {
      setIsAnalyzingGemini(false);
    }
  };

  const handleUpdateStatus = async (status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED', resolution?: string) => {
    if (!activeIncidentId) return;
    await onUpdateStatus(activeIncidentId, status, resolution);
    if (status === 'RESOLVED' || status === 'CLOSED') {
      setShowResolveInput(false);
      setResolveText('');
    }
  };

  // Render Forensic Investigation Split-Screen Screen
  if (selectedIncident) {
    const matchedEmployee = employees.find(e => e.id === selectedIncident.employeeId);
    
    return (
      <div className="space-y-6">
        {/* Navigation back and header */}
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setActiveIncidentId(null)}
            className="px-3.5 py-1.5 bg-bg-dark border border-border-dark hover:border-[#ffffff]/20 text-xs text-[#AAB5C5] rounded-lg transition-all flex items-center space-x-1 cursor-pointer font-semibold"
          >
            <span>← Back to Incident Kanban Board</span>
          </button>
          
          <div className="flex items-center space-x-2">
            <span className="text-xs text-[#AAB5C5]">Operational Status:</span>
            <div className="bg-bg-dark border border-border-dark rounded-lg p-1 flex">
              {(['OPEN', 'INVESTIGATING', 'RESOLVED'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => {
                    if (s === 'RESOLVED') {
                      setShowResolveInput(true);
                    } else {
                      handleUpdateStatus(s);
                    }
                  }}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded cursor-pointer ${
                    selectedIncident.status === s 
                      ? s === 'OPEN' 
                        ? 'bg-brand-warning text-black' 
                        : s === 'INVESTIGATING'
                          ? 'bg-brand-primary text-white'
                          : 'bg-brand-success text-white'
                      : 'text-[#AAB5C5] hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Resolution input drawer */}
        {showResolveInput && (
          <div className="bg-brand-success/10 border border-brand-success/30 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Formal SecOps Incident Resolution Audit:</h4>
            <div className="flex gap-3">
              <input 
                type="text"
                value={resolveText}
                onChange={(e) => setResolveText(e.target.value)}
                placeholder="Enter root cause and mitigation summary (e.g. Cleared credentials, false positive)..."
                className="flex-1 bg-bg-dark border border-border-dark rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-success"
              />
              <button 
                onClick={() => handleUpdateStatus('RESOLVED', resolveText)}
                className="px-4 py-2 bg-brand-success hover:bg-brand-success/90 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Submit Resolution
              </button>
            </div>
          </div>
        )}

        {/* Forensic investigation split-screen columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Forensic Activity Timeline */}
          <div className="bg-card-dark border border-border-dark rounded-xl p-5 lg:col-span-3 flex flex-col h-[580px]">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 pb-2 border-b border-border-dark/60 flex items-center space-x-1.5">
              <Calendar className="w-4 h-4 text-brand-secondary" />
              <span>Forensic Timeline</span>
            </h4>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 relative">
              {/* Timeline line */}
              <div className="absolute left-3 top-2 bottom-2 w-[1px] bg-border-dark"></div>

              {selectedIncident.timeline.map((item, idx) => (
                <div key={idx} className="flex items-start space-x-3 relative z-10">
                  <div className="w-6 h-6 bg-bg-dark border border-border-dark rounded-full flex items-center justify-center shrink-0">
                    <span className="w-1.5 h-1.5 bg-brand-secondary rounded-full"></span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-mono text-brand-secondary">{item.time}</span>
                    <p className="text-[11px] text-[#AAB5C5] mt-0.5 leading-normal">{item.activity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Center Column: Incident Details, Evidences, Analyst notes */}
          <div className="bg-card-dark border border-border-dark rounded-xl p-5 lg:col-span-5 flex flex-col h-[580px]">
            <div className="border-b border-border-dark/60 pb-3 mb-4 shrink-0">
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold font-mono ${
                  selectedIncident.priority === 'CRITICAL' ? 'bg-brand-danger text-white' : 'bg-brand-warning text-black'
                }`}>
                  {selectedIncident.priority}
                </span>
                <span className="text-[10px] text-[#AAB5C5] font-mono">Incident: {selectedIncident.id}</span>
              </div>
              <h3 className="text-base font-bold text-white mt-1.5 leading-snug">{selectedIncident.title}</h3>
            </div>

            <div className="flex-1 overflow-y-auto space-y-5 pr-1 pb-4">
              {/* Employee card summary */}
              {matchedEmployee && (
                <div className="bg-bg-dark/40 border border-border-dark rounded-lg p-3.5">
                  <h4 className="text-[10px] font-bold text-[#AAB5C5] uppercase tracking-wider mb-2.5">Flagged User profile</h4>
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 bg-brand-primary/10 border border-brand-primary/30 rounded-full flex items-center justify-center font-bold text-sm text-brand-secondary">
                      {matchedEmployee.fullName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{matchedEmployee.fullName}</div>
                      <div className="text-[10px] text-[#AAB5C5]">{matchedEmployee.designation} • {matchedEmployee.department}</div>
                    </div>
                    <span className="ml-auto px-2 py-0.5 bg-brand-danger/10 border border-brand-danger/20 text-brand-danger text-[10px] font-bold font-mono rounded">
                      Risk: {matchedEmployee.currentRiskScore}/100
                    </span>
                  </div>
                </div>
              )}

              {/* Evidence details */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center space-x-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-brand-warning" />
                  <span>Collected Evidentiary Artifacts:</span>
                </h4>
                <div className="space-y-1.5">
                  {selectedIncident.evidence.map((ev, i) => (
                    <div key={i} className="flex items-start text-xs text-[#AAB5C5] bg-bg-dark/20 p-2.5 rounded border border-border-dark">
                      <CornerDownRight className="w-3.5 h-3.5 text-brand-secondary shrink-0 mr-1.5 mt-0.5" />
                      <span className="font-mono text-[11px] leading-relaxed">{ev}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resolution if exists */}
              {selectedIncident.resolution && (
                <div className="bg-brand-success/10 border border-brand-success/20 p-3 rounded-lg text-xs">
                  <span className="block font-bold text-brand-success mb-1">MITIGATION AUDIT:</span>
                  <p className="text-[#AAB5C5]">{selectedIncident.resolution}</p>
                </div>
              )}

              {/* Analyst Commentary Board */}
              <div className="space-y-3 pt-3 border-t border-border-dark/40">
                <h4 className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center space-x-1">
                  <MessageSquare className="w-3.5 h-3.5 text-brand-secondary" />
                  <span>Analyst Investigation Notes ({selectedIncident.notes.length})</span>
                </h4>

                <div className="space-y-2.5 max-h-48 overflow-y-auto">
                  {selectedIncident.notes.map((note, idx) => (
                    <div key={idx} className="bg-bg-dark/30 p-2.5 rounded border border-border-dark text-[11px]">
                      <div className="flex justify-between text-[9px] text-[#AAB5C5] mb-1 font-mono">
                        <span className="font-bold text-white">{note.analyst}</span>
                        <span>{new Date(note.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-[#AAB5C5] leading-normal">{note.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Note submission input */}
            <form onSubmit={submitNote} className="pt-3 border-t border-border-dark/60 shrink-0">
              <div className="flex gap-2">
                <input 
                  type="text"
                  required
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Append analyst forensic commentary..."
                  className="flex-1 bg-bg-dark border border-border-dark rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-primary placeholder:text-[#AAB5C5]/70"
                />
                <button 
                  type="submit"
                  disabled={isSubmittingNote}
                  className="px-3 bg-brand-primary hover:bg-brand-primary/95 text-white rounded-lg transition-all cursor-pointer flex items-center justify-center shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: AI Security Recommendations & Playbooks */}
          <div className="bg-card-dark border border-border-dark rounded-xl p-5 lg:col-span-4 flex flex-col h-[580px]">
            <div className="pb-3 border-b border-border-dark/60 mb-4 flex justify-between items-center shrink-0">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                <Cpu className="w-4 h-4 text-brand-secondary" />
                <span>Behaviour Assessment Engine</span>
              </h4>
              <span className="px-1.5 py-0.5 bg-brand-secondary/15 text-brand-secondary rounded text-[9px] font-bold font-mono">
                SEC-OPS ASSIST
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {/* Gemini Trigger panel */}
              <div className="bg-bg-dark/40 border border-brand-primary/20 p-4 rounded-lg relative overflow-hidden text-center space-y-3">
                <h5 className="text-xs font-bold text-white">CISO Automated Forensics</h5>
                <p className="text-[11px] text-[#AAB5C5] leading-normal">
                  Generate instant digital forensic summaries, policy alignment recommendations, and remedial playbook drafts.
                </p>
                <button
                  onClick={handleAnalyzeGemini}
                  disabled={isAnalyzingGemini}
                  className="w-full py-2 bg-brand-primary hover:bg-brand-primary/95 text-white text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-1.5 disabled:opacity-60 shadow-lg shadow-brand-primary/10"
                >
                  {isAnalyzingGemini ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Cpu className="w-3.5 h-3.5" />
                      <span>Analyze Threat Profile</span>
                    </>
                  )}
                </button>
              </div>

              {/* Recommendation results / skeleton loader */}
              {isAnalyzingGemini ? (
                <div className="space-y-2.5 py-4 animate-pulse-subtle">
                  <div className="h-4 bg-border-dark/60 rounded w-1/3"></div>
                  <div className="h-20 bg-border-dark/30 rounded w-full"></div>
                  <div className="h-4 bg-border-dark/60 rounded w-1/2"></div>
                  <div className="h-12 bg-border-dark/30 rounded w-full"></div>
                </div>
              ) : geminiReport ? (
                <div className="space-y-4">
                  
                  {/* Behavioral Summary */}
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold text-brand-secondary uppercase tracking-wider">Executive Summary:</span>
                    <p className="text-xs text-[#AAB5C5] leading-relaxed bg-bg-dark/20 p-3 rounded border border-border-dark">
                      {geminiReport.summary}
                    </p>
                  </div>

                  {/* Threat Assessment */}
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold text-brand-secondary uppercase tracking-wider">Threat Assessment:</span>
                    <p className="text-xs text-[#AAB5C5] leading-relaxed bg-bg-dark/20 p-3 rounded border border-border-dark">
                      {geminiReport.threatAssessment}
                    </p>
                  </div>

                  {/* Actions checklist */}
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-brand-secondary uppercase tracking-wider">Remediation playbooks:</span>
                    <div className="space-y-1 text-xs">
                      {geminiReport.actions.map((act: string, i: number) => (
                        <div key={i} className="flex items-start space-x-2 p-2 bg-bg-dark/10 border border-border-dark rounded">
                          <CheckCircle className="w-3.5 h-3.5 text-brand-success shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Compliance */}
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold text-brand-danger uppercase tracking-wider">Banking Compliance Impact:</span>
                    <p className="text-xs text-[#AAB5C5] leading-relaxed bg-brand-danger/5 p-3 rounded border border-brand-danger/10">
                      {geminiReport.complianceImpact}
                    </p>
                  </div>

                </div>
              ) : (
                <div className="h-60 flex flex-col items-center justify-center text-center p-4">
                  <Cpu className="w-8 h-8 text-border-dark mb-2" />
                  <p className="text-xs text-[#AAB5C5]">Click "Analyze Threat Profile" to invoke SentinelX AI Assist Recommendations.</p>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    );
  }

  // Render Kanban Dashboard
  return (
    <div className="space-y-6">
      
      {/* Kanban headers */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        
        {/* Open column */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-4 flex flex-col min-h-[500px]">
          <div className="flex justify-between items-center pb-2 mb-4 border-b border-border-dark/60 shrink-0">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-brand-danger animate-ping"></span>
              <span>Open Threats</span>
            </h4>
            <span className="px-2 py-0.5 bg-brand-danger/15 text-brand-danger rounded text-[10px] font-mono font-bold">
              {openIncidents.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {openIncidents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <ShieldCheck className="w-8 h-8 text-brand-success/40 mb-1" />
                <p className="text-[10px] text-[#AAB5C5]">No unassigned logs</p>
              </div>
            ) : (
              openIncidents.map(inc => (
                <IncidentCard key={inc.id} incident={inc} onSelect={handleSelectIncident} />
              ))
            )}
          </div>
        </div>

        {/* Investigating column */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-4 flex flex-col min-h-[500px]">
          <div className="flex justify-between items-center pb-2 mb-4 border-b border-border-dark/60 shrink-0">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-brand-primary"></span>
              <span>Investigating</span>
            </h4>
            <span className="px-2 py-0.5 bg-brand-primary/15 text-brand-secondary rounded text-[10px] font-mono font-bold">
              {investigatingIncidents.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {investigatingIncidents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <ShieldCheck className="w-8 h-8 text-brand-success/40 mb-1" />
                <p className="text-[10px] text-[#AAB5C5]">No active forensics</p>
              </div>
            ) : (
              investigatingIncidents.map(inc => (
                <IncidentCard key={inc.id} incident={inc} onSelect={handleSelectIncident} />
              ))
            )}
          </div>
        </div>

        {/* Resolved column */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-4 flex flex-col min-h-[500px]">
          <div className="flex justify-between items-center pb-2 mb-4 border-b border-border-dark/60 shrink-0">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-brand-success"></span>
              <span>Mitigated</span>
            </h4>
            <span className="px-2 py-0.5 bg-brand-success/15 text-brand-success rounded text-[10px] font-mono font-bold">
              {resolvedIncidents.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {resolvedIncidents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <ShieldCheck className="w-8 h-8 text-brand-success/40 mb-1" />
                <p className="text-[10px] text-[#AAB5C5]">No mitigated logs</p>
              </div>
            ) : (
              resolvedIncidents.map(inc => (
                <IncidentCard key={inc.id} incident={inc} onSelect={handleSelectIncident} />
              ))
            )}
          </div>
        </div>

        {/* Closed column */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-4 flex flex-col min-h-[500px]">
          <div className="flex justify-between items-center pb-2 mb-4 border-b border-border-dark/60 shrink-0">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-border-dark"></span>
              <span>Closed Cases</span>
            </h4>
            <span className="px-2 py-0.5 bg-border-dark text-[#AAB5C5] rounded text-[10px] font-mono font-bold">
              {closedIncidents.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {closedIncidents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <p className="text-[10px] text-[#AAB5C5]">No archived audits</p>
              </div>
            ) : (
              closedIncidents.map(inc => (
                <IncidentCard key={inc.id} incident={inc} onSelect={handleSelectIncident} />
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

interface IncidentCardProps {
  key?: string;
  incident: Incident;
  onSelect: (id: string) => void;
}

function IncidentCard({ incident, onSelect }: IncidentCardProps) {
  const isCritical = incident.priority === 'CRITICAL';
  
  return (
    <div 
      onClick={() => onSelect(incident.id)}
      className="bg-bg-dark/40 border border-border-dark hover:border-[#ffffff]/20 rounded-lg p-3.5 cursor-pointer hover:bg-bg-dark/60 transition-all flex flex-col justify-between"
    >
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-1">
          <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold font-mono uppercase ${
            isCritical ? 'bg-brand-danger text-white' : 'bg-brand-warning/20 text-brand-warning'
          }`}>
            {incident.priority}
          </span>
          <span className="text-[9px] text-[#AAB5C5] font-mono">{incident.id}</span>
        </div>
        <h5 className="text-xs font-bold text-white leading-snug hover:text-brand-secondary transition-all">
          {incident.title}
        </h5>
      </div>

      <div className="mt-4 pt-3 border-t border-border-dark/40 flex items-center justify-between text-[10px] text-[#AAB5C5] font-mono">
        <div className="flex items-center space-x-1.5">
          <User className="w-3.5 h-3.5 text-brand-secondary" />
          <span className="text-white font-bold leading-none">{incident.employeeName}</span>
        </div>
        <span>{incident.evidenceCount} Evidences</span>
      </div>
    </div>
  );
}
