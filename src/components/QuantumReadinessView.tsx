import React from 'react';
import { ShieldCheck, Layers, Cpu, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export default function QuantumReadinessView() {
  return (
    <div className="space-y-6">
      
      {/* CISO Quantum Readiness Index Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Completion Ring */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
          <h3 className="text-xs font-bold text-[#AAB5C5] tracking-widest uppercase mb-4 text-center">PQC Readiness Index</h3>
          
          <div className="relative w-32 h-32 mb-4 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r="54" stroke="rgba(255,255,255,0.03)" strokeWidth="8" fill="transparent" />
              <circle
                cx="64"
                cy="64"
                r="54"
                stroke="#00C2FF"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 54}
                strokeDashoffset={2 * Math.PI * 54 * (1 - 0.65)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-white">65%</span>
              <span className="text-[10px] font-bold text-brand-secondary tracking-widest">MIGRATED</span>
            </div>
          </div>
          
          <p className="text-[11px] text-[#AAB5C5] text-center">
            Overall percentage of branch terminals, web endpoints, and database switches upgraded to NIST Post-Quantum standards.
          </p>
        </div>

        {/* Tactical Recommendation 1 */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-5 flex flex-col justify-between">
          <div>
            <span className="px-2 py-0.5 bg-brand-success/15 text-brand-success text-[9px] font-mono font-bold rounded">
              COMPLETED ACTIONS
            </span>
            <h4 className="text-sm font-bold text-white mt-3 mb-1.5">NIST Transport Layer Upgraded</h4>
            <p className="text-xs text-[#AAB5C5] leading-relaxed">
              All Mumbai corporate VPN tunnels successfully migrated to **ML-KEM-768 (Kyber)** key encapsulation protocols, blocking intercept threats.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-border-dark flex items-center justify-between text-[11px] text-brand-success font-semibold">
            <span>SHA-256 Validated</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        {/* Tactical Recommendation 2 */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-5 flex flex-col justify-between">
          <div>
            <span className="px-2 py-0.5 bg-brand-warning/15 text-brand-warning text-[9px] font-mono font-bold rounded">
              UPGRADE IN PROGRESS
            </span>
            <h4 className="text-sm font-bold text-white mt-3 mb-1.5">Signatures Upgrades (ML-DSA)</h4>
            <p className="text-xs text-[#AAB5C5] leading-relaxed">
              Migration of SWIFT payment validation layers to **ML-DSA-65 (Dilithium)** digital signatures. Current coverage sits at 40%.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-border-dark flex items-center justify-between text-[11px] text-brand-warning font-semibold">
            <span>Eta: Q3 2026</span>
            <span className="w-2 h-2 rounded-full bg-brand-warning animate-ping"></span>
          </div>
        </div>

      </div>

      {/* Legacy vs Quantum Resistance Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="bg-card-dark border border-border-dark rounded-xl p-6">
          <h4 className="text-sm font-bold text-white mb-4 flex items-center space-x-1.5">
            <Cpu className="w-4 h-4 text-brand-secondary" />
            <span>Cryptographic Standards Migration Blueprint</span>
          </h4>
          
          <div className="space-y-3">
            
            {/* Row 1 */}
            <div className="grid grid-cols-12 gap-2 bg-bg-dark/40 p-3.5 rounded-lg border border-border-dark items-center">
              <div className="col-span-4 text-xs font-bold text-white">Bulk Data Transit</div>
              <div className="col-span-4 text-[11px] font-mono text-brand-danger">RSA-2048 (Legacy)</div>
              <div className="col-span-4 text-[11px] font-mono text-brand-success font-bold flex items-center space-x-1">
                <span>Kyber-768 / AES-256</span>
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-12 gap-2 bg-bg-dark/40 p-3.5 rounded-lg border border-border-dark items-center">
              <div className="col-span-4 text-xs font-bold text-white">Payment Validation</div>
              <div className="col-span-4 text-[11px] font-mono text-brand-danger">SHA-256 / RSA</div>
              <div className="col-span-4 text-[11px] font-mono text-brand-success font-bold">Dilithium-85</div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-12 gap-2 bg-bg-dark/40 p-3.5 rounded-lg border border-border-dark items-center">
              <div className="col-span-4 text-xs font-bold text-white">Mobile Intranet</div>
              <div className="col-span-4 text-[11px] font-mono text-brand-warning">ECDSA-P384</div>
              <div className="col-span-4 text-[11px] font-mono text-[#AAB5C5]">FALCON-512 (Planned)</div>
            </div>

          </div>
        </div>

        {/* Harvest Now Decrypt Later Explainer */}
        <div className="bg-card-dark border border-border-dark rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-44 h-44 bg-brand-warning/5 rounded-full blur-2xl"></div>
          
          <h4 className="text-sm font-bold text-white mb-3 flex items-center space-x-1.5">
            <AlertTriangle className="w-4 h-4 text-brand-warning" />
            <span>Defense: "Harvest Now, Decrypt Later" Threats</span>
          </h4>
          
          <p className="text-xs text-[#AAB5C5] leading-relaxed mb-4">
            State-sponsored adversaries are actively recording enciphered bank file transfers and bulk SQL exports today. While modern hardware cannot break RSA-2048, they intend to preserve this data until commercial-grade quantum computers arrive, bypassing compliance structures retroactively.
          </p>

          <div className="p-3.5 bg-brand-warning/5 border border-brand-warning/20 rounded-lg text-xs leading-normal text-brand-warning">
            <strong>SentinelX Countermeasure:</strong> By deploying hybrid Post-Quantum Cryptography tunnels today, we double-encapsulate all transaction streams. Even if recorded, transport keys remain quantum-secure.
          </div>
        </div>

      </div>

    </div>
  );
}
