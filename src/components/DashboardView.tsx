import React, { useState } from 'react';
import { Shield, ShieldAlert, Users, Terminal, TrendingUp, AlertTriangle, ArrowRight, Server, Globe, MapPin, Eye } from 'lucide-react';
import { Employee, Incident, Session } from '../types';

interface DashboardViewProps {
  employees: Employee[];
  incidents: Incident[];
  sessions: Session[];
  onNavigate: (tab: string, param?: string) => void;
}

export default function DashboardView({ employees, incidents, sessions, onNavigate }: DashboardViewProps) {
  const [selectedBranch, setSelectedBranch] = useState<string>('Mumbai Corporate Head Office');

  // Coordinates and details mapping geographic risk concentrations across regions
  const branchList = [
    { id: 'MUM', name: 'Mumbai Corporate Head Office', x: 80, y: 195, label: 'Mumbai HQ' },
    { id: 'DEL', name: 'New Delhi Parliament Street Branch', x: 130, y: 70, label: 'New Delhi' },
    { id: 'BLR', name: 'Bengaluru MG Road Retail Hub', x: 125, y: 265, label: 'Bengaluru' },
    { id: 'HYD', name: 'Hyderabad Hitech City Cyber Branch', x: 145, y: 220, label: 'Hyderabad' },
    { id: 'MAA', name: 'Chennai Anna Salai Treasury', x: 160, y: 275, label: 'Chennai' },
    { id: 'CCU', name: 'Kolkata Park Street Branch', x: 235, y: 145, label: 'Kolkata' },
    { id: 'PNQ', name: 'Pune Shivajinagar Branch', x: 95, y: 205, label: 'Pune Office' },
    { id: 'AMD', name: 'Ahmedabad SG Highway Branch', x: 70, y: 145, label: 'Ahmedabad' },
    { id: 'COK', name: 'Kochi MG Road Branch', x: 110, y: 305, label: 'Kochi' },
    { id: 'NAG', name: 'Nagpur Sadar Regional Office', x: 155, y: 175, label: 'Nagpur' },
  ];

  const branchStats = branchList.map(b => {
    const bEmps = employees.filter(e => e.branch === b.name);
    const totalStaff = bEmps.length;
    const avgRisk = totalStaff > 0 
      ? Math.round(bEmps.reduce((acc, cur) => acc + cur.currentRiskScore, 0) / totalStaff) 
      : 15;
    const highRiskCount = bEmps.filter(e => e.currentRiskScore > 50).length;
    const criticalRiskCount = bEmps.filter(e => e.currentRiskScore > 75).length;
    
    // Custom density indicator (0-100) taking average risk and severity outliers into account
    const densityIndex = Math.min(100, Math.round(avgRisk * 0.7 + (highRiskCount * 15) + (criticalRiskCount * 25)));
    
    // Top anomalous employee in this branch
    const topFlagged = bEmps.length > 0
      ? [...bEmps].sort((a, b) => b.currentRiskScore - a.currentRiskScore)[0]
      : null;

    return {
      ...b,
      totalStaff,
      avgRisk,
      highRiskCount,
      criticalRiskCount,
      densityIndex,
      topFlagged
    };
  });

  const activeBranchData = branchStats.find(b => b.name === selectedBranch) || branchStats[0];

  const activeSessionsCount = sessions.filter(s => s.status === 'ACTIVE').length;
  const activeCriticalIncidents = incidents.filter(i => i.priority === 'CRITICAL' && i.status !== 'RESOLVED' && i.status !== 'CLOSED');
  const activeHighIncidents = incidents.filter(i => i.priority === 'HIGH' && i.status !== 'RESOLVED' && i.status !== 'CLOSED');
  const criticalCount = activeCriticalIncidents.length;
  
  // Calculate dynamic Security Health Score
  const highRiskEmployeesCount = employees.filter(e => e.currentRiskScore >= 70).length;
  const securityScore = Math.max(15, Math.min(100, Math.round(100 - (criticalCount * 14) - (activeHighIncidents.length * 6) - (highRiskEmployeesCount * 2))));

  // Filter top high-risk employees
  const topHighRiskEmps = [...employees]
    .sort((a, b) => b.currentRiskScore - a.currentRiskScore)
    .slice(0, 4);

  // Hardcoded trend coordinates for the beautiful custom SVG area chart (Threat Trend over last 12 hours)
  // Changes slightly if there's an active critical incident (meaning threat simulation is running)
  const isThreatRunning = criticalCount > 1 || (incidents.some(i => i.id === 'INC-SIM-999' && i.status !== 'CLOSED'));
  
  const normalTrendPoints = [15, 20, 18, 22, 25, 21, 19, 28, 30, 24, 22, 25];
  const peakTrendPoints   = [15, 20, 18, 22, 35, 55, 84, 95, 90, 80, 65, 45];
  const activeTrendPoints = isThreatRunning ? peakTrendPoints : normalTrendPoints;

  // Custom SVG Area Chart calculations
  const chartHeight = 120;
  const chartWidth = 500;
  const maxPoint = 100;
  
  const dPath = activeTrendPoints.reduce((acc, val, idx) => {
    const x = (idx / (activeTrendPoints.length - 1)) * chartWidth;
    const y = chartHeight - (val / maxPoint) * chartHeight;
    return acc + (idx === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
  }, '');

  // Fill path for area
  const dFillPath = `${dPath} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`;

  // Custom SVG Bar Chart calculation (Risk Distribution by Department)
  const depts = ['Loans', 'Treasury', 'IT', 'CyberSec', 'Ops', 'Risk', 'Audit'];
  // Re-calculate average department risk dynamically
  const deptAvgRisks = depts.map(d => {
    const matchingEmps = employees.filter(e => e.department.toLowerCase().includes(d.toLowerCase()));
    if (matchingEmps.length === 0) return 10;
    const avg = matchingEmps.reduce((acc, cur) => acc + cur.currentRiskScore, 0) / matchingEmps.length;
    return Math.round(avg);
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner alert if active incident */}
      {isThreatRunning && (
        <div className="bg-brand-danger/10 border border-brand-danger/30 rounded-xl p-4 flex items-center justify-between animate-pulse-subtle">
          <div className="flex items-center space-x-3 text-white">
            <div className="p-2 bg-brand-danger/20 rounded-lg text-brand-danger">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold">URGENT: Suspicious Data Aggregation Incident in Progress</h4>
              <p className="text-xs text-[#AAB5C5]">Potential privileged account exfiltration detected inside the Loans division. Automatic isolation triggered.</p>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('incidents', 'INC-SIM-999')}
            className="px-3.5 py-1.5 bg-brand-danger/20 hover:bg-brand-danger/30 text-brand-danger border border-brand-danger/30 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1"
          >
            <span>Enter Incident Center</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Metric Bento Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        
        {/* Dynamic Circular Security Health Score Card */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,95,255,0.04),transparent)]"></div>
          
          <h3 className="text-xs font-bold text-[#AAB5C5] tracking-widest uppercase mb-4 relative z-10">Security Health Index</h3>
          
          <div className="relative w-32 h-32 mb-4 flex items-center justify-center">
            {/* SVG Arc Progress Ring */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="54"
                stroke="rgba(255,255,255,0.03)"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="54"
                stroke={securityScore > 75 ? '#16C47F' : securityScore > 50 ? '#FFB200' : '#FF4D4F'}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 54}
                strokeDashoffset={2 * Math.PI * 54 * (1 - securityScore / 100)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-white tracking-tight">{securityScore}%</span>
              <span className="text-[10px] font-bold text-[#AAB5C5] uppercase tracking-wider">
                {securityScore > 80 ? 'EXCELLENT' : securityScore > 60 ? 'DEGRADED' : 'BREACH STATE'}
              </span>
            </div>
          </div>
          
          <p className="text-[11px] text-[#AAB5C5] text-center max-w-[200px]">
            Dynamic calculation based on active risk telemetry parameters and active cyber threats.
          </p>
        </div>

        {/* Incidents Card */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] font-bold text-[#AAB5C5] tracking-widest uppercase mb-1">Today's Incidents</p>
              <h2 className="text-4xl font-extrabold text-white font-mono mt-1">
                {incidents.filter(i => i.status !== 'CLOSED' && i.status !== 'RESOLVED').length}
              </h2>
            </div>
            <div className={`p-2.5 rounded-lg ${criticalCount > 0 ? 'bg-brand-danger/10 text-brand-danger animate-pulse-subtle' : 'bg-brand-primary/10 text-brand-secondary'}`}>
              <Shield className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border-dark">
            <div className="flex items-center justify-between text-xs text-[#AAB5C5]">
              <span>Critical Threats:</span>
              <span className={`font-mono font-bold ${criticalCount > 0 ? 'text-brand-danger font-extrabold' : 'text-white'}`}>{criticalCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#AAB5C5] mt-1.5">
              <span>Under Investigation:</span>
              <span className="font-mono text-white font-semibold">
                {incidents.filter(i => i.status === 'INVESTIGATING').length}
              </span>
            </div>
          </div>
        </div>

        {/* Risk Alerts Card */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] font-bold text-[#AAB5C5] tracking-widest uppercase mb-1">Critical Alerts</p>
              <h2 className="text-4xl font-extrabold text-brand-warning font-mono mt-1">
                {employees.filter(e => e.currentRiskScore > 50).length}
              </h2>
            </div>
            <div className="p-2.5 bg-brand-warning/10 text-brand-warning rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border-dark">
            <div className="flex items-center justify-between text-xs text-[#AAB5C5]">
              <span>Highly Flagged Staff:</span>
              <span className="font-mono text-white font-bold">{highRiskEmployeesCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#AAB5C5] mt-1.5">
              <span>Risk Trigger Mitigation:</span>
              <span className="font-mono text-brand-success font-semibold">Enforced</span>
            </div>
          </div>
        </div>

        {/* Privileged Sessions Card */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] font-bold text-[#AAB5C5] tracking-widest uppercase mb-1">Privileged Access</p>
              <h2 className="text-4xl font-extrabold text-white font-mono mt-1">
                {activeSessionsCount}
              </h2>
            </div>
            <div className="p-2.5 bg-[#00C2FF]/10 text-brand-secondary rounded-lg">
              <Terminal className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border-dark">
            <div className="flex items-center justify-between text-xs text-[#AAB5C5]">
              <span>Tunnels with VPN:</span>
              <span className="font-mono text-white font-semibold">
                {sessions.filter(s => s.status === 'ACTIVE' && s.vpn).length}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#AAB5C5] mt-1.5">
              <span>Non-Whitelisted BYOD:</span>
              <span className="font-mono text-brand-warning font-semibold">
                {sessions.filter(s => s.status === 'ACTIVE' && s.device.toLowerCase().includes('byod')).length}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Threat Trend Curve */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-brand-secondary" />
              <h4 className="text-sm font-semibold text-white">Anomalous Security Queries (12h Trend)</h4>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${isThreatRunning ? 'bg-brand-danger/20 text-brand-danger' : 'bg-brand-success/15 text-brand-success'}`}>
              {isThreatRunning ? 'ANOMALOUS PEAK TRIGGERED' : 'NORMAL PATTERN'}
            </span>
          </div>

          {/* Custom SVG Area Chart rendering */}
          <div className="w-full bg-bg-dark/40 rounded-lg p-4 border border-border-dark">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0B5FFF" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#0B5FFF" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Gridlines */}
              <line x1="0" y1="30" x2={chartWidth} y2="30" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="60" x2={chartWidth} y2="60" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="90" x2={chartWidth} y2="90" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              
              {/* Path and fill */}
              <path d={dFillPath} fill="url(#chartGlow)" className="transition-all duration-700 ease-out" />
              <path d={dPath} fill="none" stroke="#0B5FFF" strokeWidth="2.5" className="transition-all duration-700 ease-out" />
              
              {/* Points circles */}
              {activeTrendPoints.map((val, idx) => {
                const x = (idx / (activeTrendPoints.length - 1)) * chartWidth;
                const y = chartHeight - (val / maxPoint) * chartHeight;
                return (
                  <circle 
                    key={idx} 
                    cx={x} 
                    cy={y} 
                    r="3.5" 
                    fill="#071018" 
                    stroke="#00C2FF" 
                    strokeWidth="1.5" 
                    className="hover:scale-150 transition-all cursor-pointer"
                  />
                );
              })}
            </svg>
            <div className="flex justify-between text-[10px] text-[#AAB5C5] font-mono mt-2 px-1">
              <span>09:00 AM</span>
              <span>01:00 PM</span>
              <span>05:00 PM</span>
              <span>09:00 PM</span>
            </div>
          </div>
        </div>

        {/* Department Average Risk bar chart */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Server className="w-4 h-4 text-brand-secondary" />
              <h4 className="text-sm font-semibold text-white">Mean Behavioral Risk Score by Department</h4>
            </div>
            <span className="text-[10px] text-[#AAB5C5] font-mono">Real-time Calculated</span>
          </div>

          <div className="space-y-3.5 bg-bg-dark/40 rounded-lg p-4 border border-border-dark">
            {depts.map((d, i) => {
              const scoreVal = deptAvgRisks[i];
              return (
                <div key={d} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-[#AAB5C5]">
                    <span>{d}</span>
                    <span className="font-mono font-bold text-white">{scoreVal}/100</span>
                  </div>
                  <div className="w-full bg-border-dark/30 h-2.5 rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${scoreVal}%` }}
                      className={`h-full rounded-full transition-all duration-700 ${
                        scoreVal > 60 
                          ? 'bg-brand-danger' 
                          : scoreVal > 30 
                            ? 'bg-brand-warning' 
                            : 'bg-brand-success'
                      }`}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Bottom Row - Suspicious Employees & Active Threats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Flagged Staff List */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-white">Top Behavioral Outlier Anomalies</h4>
            <button 
              onClick={() => onNavigate('employees')}
              className="text-xs text-brand-secondary font-medium hover:underline flex items-center space-x-1"
            >
              <span>View directory</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#AAB5C5] border-collapse">
              <thead>
                <tr className="border-b border-border-dark/60 pb-2">
                  <th className="font-semibold text-white py-2">Flagged Employee</th>
                  <th className="font-semibold text-[#AAB5C5] py-2">Department / Designation</th>
                  <th className="font-semibold text-[#AAB5C5] py-2">Baseline Devs</th>
                  <th className="font-semibold text-[#AAB5C5] py-2 text-center">Threat Risk</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-dark/40">
                {topHighRiskEmps.map((emp) => {
                  return (
                    <tr key={emp.id} className="hover:bg-bg-dark/10 transition-all">
                      <td className="py-3">
                        <div className="flex items-center space-x-2.5">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                            emp.currentRiskScore > 75 
                              ? 'bg-brand-danger/20 text-brand-danger border border-brand-danger/30' 
                              : emp.currentRiskScore > 40 
                                ? 'bg-brand-warning/20 text-brand-warning border border-brand-warning/30' 
                                : 'bg-brand-primary/20 text-brand-secondary border border-brand-primary/30'
                          }`}>
                            {emp.fullName.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="font-bold text-white leading-tight">{emp.fullName}</div>
                            <div className="text-[10px] text-[#AAB5C5] font-mono">{emp.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="text-white font-medium">{emp.department}</div>
                        <div className="text-[10px] text-[#AAB5C5]">{emp.designation}</div>
                      </td>
                      <td className="py-3 font-mono">
                        {emp.currentRiskScore > 75 
                          ? 'LateLogin, USB, Deletion' 
                          : emp.currentRiskScore > 40 
                            ? 'LateLogin, VPN' 
                            : 'Within Baseline'}
                      </td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded font-bold font-mono ${
                          emp.currentRiskScore > 75 
                            ? 'bg-brand-danger/10 text-brand-danger border border-brand-danger/20' 
                            : emp.currentRiskScore > 40 
                              ? 'bg-brand-warning/10 text-brand-warning border border-brand-warning/20' 
                              : 'bg-brand-success/10 text-brand-success border border-brand-success/20'
                        }`}>
                          {emp.currentRiskScore}/100
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button 
                          onClick={() => onNavigate('employees', emp.id)}
                          className="text-xs px-2.5 py-1 bg-border-dark/60 hover:bg-border-dark text-white rounded transition-all cursor-pointer font-medium"
                        >
                          Audit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dynamic Branch Telemetry summary & Visual Heatmap Widget */}
        <div className="bg-[#101B2D] border border-white/5 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/5">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                <Globe className="w-3.5 h-3.5 text-[#00C2FF] animate-pulse" />
                <span>Geographic Branch Heatmap</span>
              </h4>
              <span className="text-[9px] font-mono font-bold text-[#16C47F] bg-[#16C47F]/10 px-2 py-0.5 rounded shadow-[0_0_6px_rgba(22,196,127,0.1)]">
                10 REGIONS ACTIVE
              </span>
            </div>

            <p className="text-[11px] text-[#AAB5C5] mb-4">
              Real-time threat density mapping. Select any node to query localized SecOps diagnostics.
            </p>

            {/* D3-style SVG Interactive Coordinate Heatmap */}
            <div className="relative w-full h-[220px] bg-[#071018]/60 border border-white/5 rounded-lg p-2 overflow-hidden flex items-center justify-center">
              {/* Grid Background Overlay */}
              <div className="absolute inset-0 pointer-events-none opacity-30 select-none">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  {/* Longitude and Latitude ticks */}
                  <g stroke="rgba(255,255,255,0.03)" strokeWidth="0.5">
                    {/* Vertical grid lines */}
                    <line x1="40" y1="0" x2="40" y2="220" />
                    <line x1="80" y1="0" x2="80" y2="220" />
                    <line x1="120" y1="0" x2="120" y2="220" />
                    <line x1="160" y1="0" x2="160" y2="220" />
                    <line x1="200" y1="0" x2="200" y2="220" />
                    <line x1="240" y1="0" x2="240" y2="220" />
                    <line x1="280" y1="0" x2="280" y2="220" />
                    {/* Horizontal grid lines */}
                    <line x1="0" y1="30" x2="300" y2="30" />
                    <line x1="0" y1="70" x2="300" y2="70" />
                    <line x1="0" y1="110" x2="300" y2="110" />
                    <line x1="0" y1="150" x2="300" y2="150" />
                    <line x1="0" y1="190" x2="300" y2="190" />
                  </g>
                  {/* Grid Labels */}
                  <g fill="rgba(255,255,255,0.15)" className="font-mono text-[7px]" pointerEvents="none">
                    <text x="5" y="38">28° N</text>
                    <text x="5" y="118">19° N</text>
                    <text x="5" y="198">10° N</text>
                    <text x="45" y="215">72° E</text>
                    <text x="165" y="215">80° E</text>
                    <text x="245" y="215">88° E</text>
                  </g>
                </svg>
              </div>

              {/* Main SVG Plot */}
              <svg 
                viewBox="50 40 200 280" 
                className="w-full h-full max-h-[210px] overflow-visible relative z-10"
              >
                {/* SVG Definitions for Gradients */}
                <defs>
                  <radialGradient id="glow-success" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#16C47F" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#16C47F" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="glow-warning" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFB200" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#FFB200" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="glow-danger" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FF4D4F" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#FF4D4F" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Draw D3 network mesh lines from Mumbai HQ to other active regions */}
                {branchStats.map(node => {
                  if (node.id === 'MUM') return null;
                  const isHighAlert = node.densityIndex > 60;
                  return (
                    <line
                      key={`link-${node.id}`}
                      x1={80}
                      y1={195}
                      x2={node.x}
                      y2={node.y}
                      stroke={isHighAlert ? '#FF4D4F' : '#0B5FFF'}
                      strokeWidth={isHighAlert ? '1.2' : '0.5'}
                      strokeOpacity={isHighAlert ? '0.6' : '0.15'}
                      strokeDasharray={isHighAlert ? '3, 3' : '1, 4'}
                      className={isHighAlert ? 'animate-pulse' : ''}
                    />
                  );
                })}

                {/* Draw the Branch Nodes and Pulsing Halo rings */}
                {branchStats.map(node => {
                  const isSelected = selectedBranch === node.name;
                  const isHighAlert = node.densityIndex > 60;
                  const isMedAlert = node.densityIndex > 30 && node.densityIndex <= 60;
                  
                  let colorClass = '#16C47F'; // low risk
                  let gradientId = 'url(#glow-success)';
                  if (isHighAlert) {
                    colorClass = '#FF4D4F';
                    gradientId = 'url(#glow-danger)';
                  } else if (isMedAlert) {
                    colorClass = '#FFB200';
                    gradientId = 'url(#glow-warning)';
                  }

                  // Determine proportional node radius based on risk density
                  const nodeRadius = 4.5 + (node.densityIndex / 15);

                  return (
                    <g 
                      key={node.id} 
                      className="cursor-pointer"
                      onClick={() => setSelectedBranch(node.name)}
                    >
                      {/* Pulsing back-glow */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={nodeRadius * 2.8}
                        fill={gradientId}
                      />

                      {/* Ripple ring for high/critical risks */}
                      {isHighAlert && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={nodeRadius * 1.8}
                          fill="none"
                          stroke={colorClass}
                          strokeWidth="1"
                          strokeOpacity="0.7"
                          className="animate-ping"
                          style={{ transformOrigin: `${node.x}px ${node.y}px`, animationDuration: '2s' }}
                        />
                      )}

                      {/* Outer Reticle Focus ring for Selected Branch */}
                      {isSelected && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={nodeRadius + 4}
                          fill="none"
                          stroke="#00C2FF"
                          strokeWidth="1.2"
                          strokeDasharray="2, 2"
                        />
                      )}

                      {/* Core Node Circle */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isSelected ? nodeRadius + 1.5 : nodeRadius}
                        fill="#071018"
                        stroke={colorClass}
                        strokeWidth={isSelected ? '2.5' : '1.8'}
                        className="transition-all duration-300"
                      />

                      {/* Micro Core Center Dot */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="2"
                        fill={colorClass}
                      />

                      {/* Branch Label Overlay */}
                      <text
                        x={node.x + (node.x > 150 ? -12 : 12)}
                        y={node.y + 3}
                        fill={isSelected ? '#FFFFFF' : '#AAB5C5'}
                        className={`font-mono text-[7px] pointer-events-none select-none transition-all ${
                          isSelected ? 'font-bold scale-105' : 'opacity-85'
                        }`}
                        textAnchor={node.x > 150 ? 'end' : 'start'}
                      >
                        {node.id}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Densitometer Scale Legend */}
            <div className="flex items-center justify-between mt-3 px-1 text-[9px] font-mono text-[#AAB5C5] border-b border-white/5 pb-3">
              <span>Risk Density Scale:</span>
              <div className="flex items-center space-x-2">
                <span className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16C47F]"></span>
                  <span>Low</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFB200]"></span>
                  <span>Mod</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D4F]"></span>
                  <span>Critical</span>
                </span>
              </div>
            </div>

            {/* Local HUD Telemetry Diagnostics for Selected Branch */}
            <div className="mt-4 p-3 bg-[#071018]/50 border border-white/5 rounded-lg space-y-3.5">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <span className="text-[9px] uppercase tracking-wider text-brand-secondary font-mono font-bold block mb-0.5">
                    {activeBranchData.id} REGIONAL LOGS
                  </span>
                  <h5 className="text-xs font-bold text-white leading-snug truncate">
                    {activeBranchData.name}
                  </h5>
                </div>
                <MapPin className="w-4 h-4 text-[#00C2FF] shrink-0 ml-2" />
              </div>

              {/* Dynamic Risk Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono">
                  <span className="text-[#AAB5C5]">Branch Risk Index:</span>
                  <span className={`font-bold ${
                    activeBranchData.densityIndex > 60 ? 'text-[#FF4D4F]' : activeBranchData.densityIndex > 30 ? 'text-[#FFB200]' : 'text-[#16C47F]'
                  }`}>
                    {activeBranchData.densityIndex} / 100
                  </span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div 
                    style={{ width: `${activeBranchData.densityIndex}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      activeBranchData.densityIndex > 60 
                        ? 'bg-[#FF4D4F]' 
                        : activeBranchData.densityIndex > 30 
                          ? 'bg-[#FFB200]' 
                          : 'bg-[#16C47F]'
                    }`}
                  ></div>
                </div>
              </div>

              {/* Telemetry points */}
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="p-2 bg-[#101B2D]/60 border border-white/5 rounded">
                  <span className="text-[#AAB5C5] block text-[9px] uppercase tracking-tighter">Monitored Staff</span>
                  <span className="text-white font-mono font-bold text-xs">{activeBranchData.totalStaff} staff</span>
                </div>
                <div className="p-2 bg-[#101B2D]/60 border border-white/5 rounded">
                  <span className="text-[#AAB5C5] block text-[9px] uppercase tracking-tighter">Flagged Staff</span>
                  <span className={`font-mono font-bold text-xs ${activeBranchData.highRiskCount > 0 ? 'text-[#FFB200]' : 'text-[#AAB5C5]'}`}>
                    {activeBranchData.highRiskCount} active
                  </span>
                </div>
              </div>

              {/* Top Outlier Drill-down */}
              {activeBranchData.topFlagged && (
                <div className="p-2.5 bg-[#FF4D4F]/5 border border-[#FF4D4F]/10 rounded flex items-center justify-between text-[10px]">
                  <div className="min-w-0 pr-2">
                    <span className="text-[#FF4D4F] font-bold block text-[8px] uppercase tracking-wider">Top Outlier Entity</span>
                    <p className="text-white font-semibold truncate leading-tight mt-0.5">{activeBranchData.topFlagged.fullName}</p>
                    <span className="text-[#AAB5C5] font-mono text-[9px]">Score: {activeBranchData.topFlagged.currentRiskScore}/100</span>
                  </div>
                  <button
                    onClick={() => onNavigate('employees', activeBranchData.topFlagged?.id)}
                    className="px-2 py-1 bg-[#101B2D] border border-white/10 hover:border-[#00C2FF] hover:text-white text-brand-secondary rounded transition-all cursor-pointer font-bold text-[9px] shrink-0 flex items-center space-x-1"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Audit</span>
                  </button>
                </div>
              )}
            </div>
          </div>
          
          <button 
            onClick={() => onNavigate('threatmap')}
            className="w-full mt-5 py-2.5 bg-[#071018] hover:bg-white/5 border border-white/10 text-white rounded text-xs font-semibold transition-all cursor-pointer flex items-center justify-center space-x-1.5"
          >
            <Globe className="w-3.5 h-3.5 text-[#00C2FF]" />
            <span>Interactive Threat Map Scope</span>
            <ArrowRight className="w-3.5 h-3.5 text-white/60" />
          </button>
        </div>

      </div>

    </div>
  );
}
