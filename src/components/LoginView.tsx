import React, { useState } from 'react';
import { Shield, Lock, Eye, CheckCircle2 } from 'lucide-react';
import { User } from '../types';

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [username, setUsername] = useState('neha.kulkarni');
  const [password, setPassword] = useState('••••••••••••');
  const [role, setRole] = useState('SOC Analyst');
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState(['4', '8', '2', '0', '9', '1']);
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate login verification
    setTimeout(() => {
      setIsLoading(false);
      setShowOtp(true);
    }, 1000);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Call server login endpoint
    setTimeout(async () => {
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, role })
        });
        const data = await response.json();
        setIsLoading(false);
        if (data.user) {
          onLoginSuccess(data.user);
        }
      } catch (err) {
        console.error('Login request failed, utilizing client fallback authentication:', err);
        setIsLoading(false);
        onLoginSuccess({
          id: 'USR-771',
          fullName: username === 'neha.kulkarni' ? 'Neha Kulkarni' : 'Siddharth Deshpande',
          email: `${username}@sentinelx-bank.com`,
          role: role,
          branch: 'Mumbai Corporate SOC HQ',
          permissions: ['READ_ALL', 'WRITE_MITIGATIONS', 'EXECUTE_KILLSWITCH']
        });
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-bg-dark flex items-center justify-center p-4 relative scanline-effect">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-secondary/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-card-dark border border-border-dark rounded-xl p-8 shadow-2xl relative z-10">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-brand-primary/15 border border-brand-primary/30 rounded-xl flex items-center justify-center mb-4 text-brand-secondary animate-pulse-subtle">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">SentinelX</h1>
          <p className="text-xs text-[#AAB5C5] tracking-widest uppercase">Predict. Detect. Protect.</p>
        </div>

        {!showOtp ? (
          /* Credentials Form */
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#AAB5C5] uppercase tracking-wider mb-2">
                Operational Staff Role
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['SOC Analyst', 'Security Admin', 'Auditor', 'Branch Manager'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRole(r);
                      if (r === 'SOC Analyst') setUsername('neha.kulkarni');
                      else if (r === 'Security Admin') setUsername('siddharth.d');
                      else if (r === 'Auditor') setUsername('compliance.auditor');
                      else setUsername('manager.pune');
                    }}
                    className={`p-2.5 text-xs font-medium rounded-lg border transition-all text-center ${
                      role === r
                        ? 'bg-brand-primary/15 border-brand-primary text-brand-secondary'
                        : 'bg-bg-dark/40 border-border-dark text-[#AAB5C5] hover:border-[#ffffff]/20'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#AAB5C5] uppercase tracking-wider mb-2">
                User Principal Name (UPN)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#AAB5C5]">
                  @
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-bg-dark/60 border border-border-dark rounded-lg py-2.5 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-brand-primary transition-all font-mono"
                  placeholder="name.surname"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-[#AAB5C5] uppercase tracking-wider">
                  Enterprise Password
                </label>
                <a href="#forgot" className="text-[11px] text-brand-secondary hover:underline">Forgot Key?</a>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#AAB5C5]">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-bg-dark/60 border border-border-dark rounded-lg py-2.5 pl-9 pr-10 text-sm text-white focus:outline-none focus:border-brand-primary transition-all font-mono"
                />
                <button type="button" className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#AAB5C5] hover:text-white">
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-1 text-xs text-[#AAB5C5]">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-border-dark bg-bg-dark text-brand-primary" />
                <span>Enforce hardware token persistent cookie</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-brand-primary hover:bg-brand-primary/95 text-white font-semibold rounded-lg text-sm transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-lg shadow-brand-primary/10"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Initialize Authentication</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* Mock OTP Verification Form */
          <form onSubmit={handleOtpVerify} className="space-y-6">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-white mb-2">Two-Factor Authentication (2FA)</h2>
              <p className="text-xs text-[#AAB5C5] leading-relaxed">
                Enter the security access code generated by your physical <strong className="text-brand-secondary">Sentinel-Key Generator</strong> registered to <span className="font-mono text-white">{username}@sentinelx-bank.com</span>.
              </p>
            </div>

            <div className="flex justify-center space-x-2.5 py-4">
              {otpCode.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const newOtp = [...otpCode];
                    newOtp[idx] = e.target.value;
                    setOtpCode(newOtp);
                  }}
                  className="w-11 h-13 bg-bg-dark border border-brand-primary/30 rounded-lg text-center text-xl font-bold text-brand-secondary font-mono focus:outline-none focus:border-brand-primary transition-all focus:ring-1 focus:ring-brand-primary"
                />
              ))}
            </div>

            <div className="flex flex-col space-y-3">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-brand-success hover:bg-brand-success/95 text-white font-semibold rounded-lg text-sm transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-lg shadow-brand-success/15"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify Security Token</span>
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={() => setShowOtp(false)}
                className="w-full py-2.5 bg-transparent border border-border-dark hover:border-[#ffffff]/20 text-[#AAB5C5] font-medium rounded-lg text-xs transition-all cursor-pointer"
              >
                Back to credentials
              </button>
            </div>
          </form>
        )}

        {/* Info panel */}
        <div className="mt-8 pt-6 border-t border-border-dark text-center">
          <p className="text-[10px] text-[#AAB5C5] uppercase tracking-widest">
            Protected by Bank Cyber Security Protocol Standard v4.11
          </p>
        </div>
      </div>
    </div>
  );
}
