import React, { useState } from 'react';
import { Search, Sliders, Users, ShieldAlert, CheckCircle, Mail, MapPin, Phone, Award, ShieldClose, UserX, UserMinus } from 'lucide-react';
import { Employee } from '../types';

interface EmployeeDirectoryViewProps {
  employees: Employee[];
  selectedEmployeeId: string | null;
  onNavigate: (tab: string, param?: string) => void;
}

export default function EmployeeDirectoryView({ employees, selectedEmployeeId, onNavigate }: EmployeeDirectoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [detailEmployeeId, setDetailEmployeeId] = useState<string | null>(selectedEmployeeId);

  // Get unique list of departments
  const departments = ['ALL', ...Array.from(new Set(employees.map(e => e.department)))];

  // Filter list
  const filteredEmployees = employees.filter(e => {
    const matchesSearch = e.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          e.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          e.designation.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDept = deptFilter === 'ALL' ? true : e.department === deptFilter;
    
    let matchesRisk = true;
    if (riskFilter === 'HIGH') matchesRisk = e.currentRiskScore >= 70;
    else if (riskFilter === 'MEDIUM') matchesRisk = e.currentRiskScore >= 30 && e.currentRiskScore < 70;
    else if (riskFilter === 'SAFE') matchesRisk = e.currentRiskScore < 30;

    return matchesSearch && matchesDept && matchesRisk;
  });

  const selectedEmployee = employees.find(e => e.id === detailEmployeeId);

  return (
    <div className="space-y-6 relative">
      
      {/* Search and Filters Bento Row */}
      <div className="bg-card-dark border border-border-dark rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#AAB5C5]">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-bg-dark/60 border border-border-dark rounded-lg py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-brand-primary transition-all placeholder:text-[#AAB5C5]/70"
            placeholder="Search by full name, ID, operational designation..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          
          {/* Department Filter */}
          <div className="flex items-center space-x-2">
            <Sliders className="w-3.5 h-3.5 text-[#AAB5C5]" />
            <span className="text-[#AAB5C5] font-medium">Department:</span>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bg-bg-dark border border-border-dark rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-primary"
            >
              {departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Risk Filter */}
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-3.5 h-3.5 text-[#AAB5C5]" />
            <span className="text-[#AAB5C5] font-medium">Risk Filter:</span>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-bg-dark border border-border-dark rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-primary"
            >
              <option value="ALL">All Risk Profiles</option>
              <option value="HIGH">Flagged High Risks (70+)</option>
              <option value="MEDIUM">Medium Indicators (30-69)</option>
              <option value="SAFE">Baseline Normal (&lt;30)</option>
            </select>
          </div>

        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-card-dark border border-border-dark rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border-dark/60 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Bank Employees Registry</h3>
          <span className="px-2.5 py-0.5 bg-brand-primary/10 text-brand-secondary border border-brand-primary/20 rounded text-[10px] font-bold font-mono">
            {filteredEmployees.length} DIRECTORY RECORDS
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#AAB5C5] border-collapse">
            <thead>
              <tr className="bg-bg-dark/20 border-b border-border-dark/60">
                <th className="font-semibold text-white py-3.5 px-6">Name & ID</th>
                <th className="font-semibold text-white py-3.5 px-4">Operational Role</th>
                <th className="font-semibold text-white py-3.5 px-4">Department / Division</th>
                <th className="font-semibold text-white py-3.5 px-4">Location Branch</th>
                <th className="font-semibold text-white py-3.5 px-4 text-center">Privileged Level</th>
                <th className="font-semibold text-white py-3.5 px-4 text-center">Risk Index</th>
                <th className="font-semibold text-white py-3.5 px-6 text-right">AUDIT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-dark/40">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-white/50">
                    No employees matching the search criteria.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const isHigh = emp.currentRiskScore >= 70;
                  const isMed = emp.currentRiskScore >= 30 && emp.currentRiskScore < 70;

                  return (
                    <tr key={emp.id} className="hover:bg-bg-dark/15 transition-all">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                            isHigh 
                              ? 'bg-brand-danger/20 text-brand-danger border border-brand-danger/30' 
                              : isMed 
                                ? 'bg-brand-warning/20 text-brand-warning border border-brand-warning/30' 
                                : 'bg-brand-success/20 text-brand-success border border-brand-success/30'
                          }`}>
                            {emp.fullName.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="font-bold text-white">{emp.fullName}</div>
                            <div className="text-[10px] text-[#AAB5C5] font-mono">UID: {emp.id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-medium text-white">{emp.designation}</div>
                        <div className="text-[10px] text-[#AAB5C5]">Last active: {emp.lastLogin}</div>
                      </td>

                      <td className="py-4 px-4 font-medium text-white">
                        {emp.department}
                      </td>

                      <td className="py-4 px-4">
                        {emp.branch}
                      </td>

                      <td className="py-4 px-4 text-center">
                        <span className="px-2 py-0.5 bg-bg-dark border border-border-dark rounded text-[10px] font-bold font-mono">
                          {emp.accessLevel}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded font-bold font-mono text-xs ${
                          isHigh 
                            ? 'bg-brand-danger/10 text-brand-danger border border-brand-danger/25' 
                            : isMed 
                              ? 'bg-brand-warning/10 text-brand-warning border border-brand-warning/25' 
                              : 'bg-brand-success/10 text-brand-success border border-brand-success/25'
                        }`}>
                          {emp.currentRiskScore}/100
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => setDetailEmployeeId(emp.id)}
                          className="px-2.5 py-1.5 bg-bg-dark border border-border-dark hover:border-[#ffffff]/20 text-white rounded text-xs transition-all cursor-pointer font-semibold"
                        >
                          Audit Profile
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Flyout Drawer Modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-end z-50">
          <div className="w-full max-w-md bg-card-dark border-l border-border-dark h-full p-6 overflow-y-auto shadow-2xl relative flex flex-col justify-between">
            <div>
              
              {/* Drawer Header */}
              <div className="flex justify-between items-start pb-5 border-b border-border-dark/60 mb-6">
                <div>
                  <span className="text-[10px] text-brand-secondary font-mono tracking-widest uppercase">Personnel Audit Dossier</span>
                  <h3 className="text-lg font-bold text-white mt-1">{selectedEmployee.fullName}</h3>
                  <p className="text-xs text-[#AAB5C5] font-mono">UID Reference: {selectedEmployee.id}</p>
                </div>
                <button 
                  onClick={() => setDetailEmployeeId(null)}
                  className="p-1 text-xs text-[#AAB5C5] hover:text-white bg-bg-dark rounded border border-border-dark cursor-pointer font-medium"
                >
                  ✕ Close
                </button>
              </div>

              {/* Roster profiles */}
              <div className="space-y-5 text-xs text-[#AAB5C5]">
                
                {/* Meta details */}
                <div className="grid grid-cols-2 gap-4 bg-bg-dark/40 p-4 rounded-lg border border-border-dark">
                  <div>
                    <span className="block text-[10px] uppercase font-bold tracking-wider">Designation</span>
                    <strong className="text-white text-xs">{selectedEmployee.designation}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold tracking-wider">Department</span>
                    <strong className="text-white text-xs">{selectedEmployee.department}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold tracking-wider">Clearance Level</span>
                    <strong className="text-brand-secondary text-xs">{selectedEmployee.accessLevel}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold tracking-wider">Current Risk Rating</span>
                    <strong className={`text-xs ${selectedEmployee.currentRiskScore > 70 ? 'text-brand-danger' : 'text-brand-success'}`}>
                      {selectedEmployee.currentRiskScore}/100
                    </strong>
                  </div>
                </div>

                {/* Behavioral Baseline */}
                <div className="space-y-3 pt-3 border-t border-border-dark/40">
                  <h4 className="text-[10px] font-bold text-white uppercase tracking-wider">Normal Behavioral Baselines:</h4>
                  <div className="space-y-2 bg-bg-dark/20 p-3.5 rounded border border-border-dark">
                    <div className="flex justify-between">
                      <span>Daily Operational Hours Mean:</span>
                      <strong className="text-white font-mono">{selectedEmployee.behaviourBaseline.avgWorkingHours} hours/day</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Usual Terminal Access Time:</span>
                      <strong className="text-white font-mono">{selectedEmployee.behaviourBaseline.usualLoginTime}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Permitted Enterprise Devices:</span>
                      <strong className="text-white font-mono text-right">{selectedEmployee.behaviourBaseline.usualDevices.join(', ')}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Average Daily Payload:</span>
                      <strong className="text-white font-mono">{selectedEmployee.behaviourBaseline.avgDownloadsMb} MB/day</strong>
                    </div>
                  </div>
                </div>

                {/* Contact information card */}
                <div className="space-y-3 pt-3 border-t border-border-dark/40">
                  <h4 className="text-[10px] font-bold text-white uppercase tracking-wider">Operational Contacts:</h4>
                  <div className="space-y-2 font-mono text-[11px]">
                    <div className="flex items-center space-x-2">
                      <Mail className="w-3.5 h-3.5 text-brand-secondary" />
                      <span className="text-white">{selectedEmployee.email}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="w-3.5 h-3.5 text-brand-secondary" />
                      <span className="text-white">{selectedEmployee.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-3.5 h-3.5 text-brand-secondary" />
                      <span className="text-white">{selectedEmployee.branch}</span>
                    </div>
                  </div>
                </div>

                {/* Status indicator */}
                <div className="pt-4 border-t border-border-dark/40">
                  <div className="flex items-center justify-between p-3.5 bg-bg-dark rounded-lg border border-border-dark">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider">Account Access:</span>
                      <strong className="text-brand-success">{selectedEmployee.status}</strong>
                    </div>
                    <span className="w-2 h-2 bg-brand-success rounded-full animate-ping"></span>
                  </div>
                </div>

              </div>

            </div>

            {/* Mitigate triggers inside dossier */}
            <div className="mt-8 pt-4 border-t border-border-dark/60 flex space-x-3 shrink-0">
              <button 
                onClick={() => {
                  setDetailEmployeeId(null);
                  onNavigate('live');
                }}
                className="flex-1 py-2.5 bg-bg-dark border border-border-dark hover:border-[#ffffff]/20 text-white rounded-lg text-xs font-semibold transition-all text-center cursor-pointer"
              >
                Inspect Logs
              </button>
              
              <button 
                onClick={() => {
                  setDetailEmployeeId(null);
                  onNavigate('sessions');
                }}
                className="flex-1 py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-white rounded-lg text-xs font-bold transition-all text-center cursor-pointer shadow-lg shadow-brand-primary/10"
              >
                Manage Active Sessions
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
