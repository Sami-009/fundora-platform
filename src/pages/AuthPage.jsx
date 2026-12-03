import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Mail, User, Briefcase, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';
import { FundoraLogo } from '../components/FundoraLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const AuthPage = ({ defaultMode = 'login' }) => {
  const [mode, setMode] = useState(defaultMode); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('founder');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/platform';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password, role);
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-subtle opacity-60 pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center mb-6">
          <Link to="/" aria-label="Back to Fundora Landing Page">
            <FundoraLogo size="lg" showTagline />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-[#E5E7EB] shadow-preview p-6 sm:p-8"
        >
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'login' ? 'bg-white text-[#111827] shadow-subtle' : 'text-[#667085] hover:text-[#111827]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'register' ? 'bg-white text-[#111827] shadow-subtle' : 'text-[#667085] hover:text-[#111827]'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="text-xl font-bold text-[#111827] tracking-tight">
            {mode === 'login' ? 'Sign in to Fundora Workspace' : 'Launch your Fundraising Workspace'}
          </h1>
          <p className="text-xs text-[#667085] mt-1 mb-5">
            {mode === 'login'
              ? 'Access your startup profile, investor matches, CRM pipeline, and AI agents.'
              : 'Create a founder or investor account backed by PostgreSQL.'}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alexandre Mercer"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="founder@startup.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#667085] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">Account Role</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'founder', label: 'Startup Founder' },
                    { value: 'investor', label: 'Venture Investor' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRole(opt.value)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                        role === opt.value
                          ? 'bg-blue-50 border-[#2563EB] text-[#2563EB]'
                          : 'bg-white border-[#E5E7EB] text-[#667085] hover:text-[#111827]'
                      }`}
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 shadow-elevated transition-all flex items-center justify-center gap-2"
            >
              <span>{submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In to Platform' : 'Create Workspace Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Clearly separated Development Sample Login Helper */}
          <div className="mt-6 pt-5 border-t border-[#E5E7EB]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#667085] uppercase tracking-wider mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Development Seed Accounts</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('founder@fundora.ai', 'Founder@2026!')}
                className="p-2 rounded-xl bg-[#F7F8FA] hover:bg-blue-50 border border-[#E5E7EB] hover:border-blue-200 text-left transition-colors"
              >
                <div className="text-[11px] font-bold text-[#111827]">Founder Demo</div>
                <div className="text-[10px] text-[#667085] truncate">founder@fundora.ai</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('investor@fundora.ai', 'Investor@2026!')}
                className="p-2 rounded-xl bg-[#F7F8FA] hover:bg-purple-50 border border-[#E5E7EB] hover:border-purple-200 text-left transition-colors"
              >
                <div className="text-[11px] font-bold text-[#111827]">Investor Demo</div>
                <div className="text-[10px] text-[#667085] truncate">investor@fundora.ai</div>
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#667085]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>JWT session protected • bcrypt password hashing</span>
          </div>
        </motion.div>

        <div className="mt-4 text-center">
          <Link to="/" className="text-xs font-medium text-[#667085] hover:text-[#111827]">
            &larr; Return to Landing Page
          </Link>
        </div>
      </div>
    </div>
  );
};
