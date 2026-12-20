import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Clapperboard,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from './AuthContext';

export const LoginGate: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    authenticated,
    loading,
    devFallbackActive,
    authConfigured,
    signIn,
  } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#0B0C0F] flex flex-col items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
        <span className="text-xs font-mono tracking-wider uppercase">
          Verifying studio session...
        </span>
      </div>
    );
  }

  if (authenticated) {
    return <>{children}</>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn({ username, password });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Invalid username or password.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="h-screen w-screen studio-stage-grid flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient studio glow */}
      <div
        className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 h-[420px] w-[620px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(124,92,255,0.45) 0%, rgba(251,146,60,0.16) 55%, transparent 75%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28 }}
        className="w-full max-w-[420px] relative z-10"
      >
        <div className="rounded-2xl bg-[#10131B]/95 border border-white/[0.1] shadow-[0_32px_90px_rgba(0,0,0,0.8)] backdrop-blur-xl overflow-hidden">
          {/* Header */}
          <div className="px-7 pt-7 pb-5 border-b border-white/[0.07]">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-amber-400 p-[1px] shadow-[0_0_24px_rgba(124,92,255,0.45)]">
                <div className="h-full w-full rounded-[11px] bg-[#0E1015] flex items-center justify-center">
                  <Clapperboard className="w-5 h-5 text-violet-300" />
                </div>
              </div>
              <div>
                <div className="text-base font-semibold tracking-tight text-white flex items-center gap-2">
                  ReelCraft Studio
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/25">
                    v1.0.0
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  Private creator workspace
                </p>
              </div>
            </div>

            <h1 className="text-lg font-semibold text-white">
              Sign in to continue
            </h1>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Enter your studio credentials to access templates, live preview,
              and local hardware-accelerated exports.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-7 space-y-4">
            {!authConfigured && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Set <code className="font-mono">APP_USERNAME</code> and{' '}
                  <code className="font-mono">APP_PASSWORD</code> in your{' '}
                  <code className="font-mono">.env</code> file to enable login.
                </span>
              </div>
            )}

            {devFallbackActive && (
              <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/25 text-violet-200 text-[11px] leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" />
                <span>
                  Dev mode default active (no <code className="font-mono">.env</code>{' '}
                  found): use <code className="font-mono text-white">admin</code>{' '}
                  /{' '}
                  <code className="font-mono text-white">reelcraft</code>, or
                  configure <code className="font-mono">.env</code> from{' '}
                  <code className="font-mono">.env.example</code>.
                </span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium text-zinc-300">
                Username or Email
              </span>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin or creator@studio.io"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#151822] border border-white/[0.1] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/70 transition-colors"
                />
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium text-zinc-300">
                Password
              </span>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-10 pl-9 pr-10 rounded-xl bg-[#151822] border border-white/[0.1] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/70 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg text-zinc-500 hover:text-zinc-200 flex items-center justify-center cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={submitting || !authConfigured}
              className="w-full h-10 mt-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_8px_28px_rgba(124,92,255,0.42)] border border-violet-400/30 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Enter Studio
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="px-7 py-3.5 bg-[#0C0E14] border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-500">
            <span>Protected by signed HttpOnly session</span>
            <span className="font-mono text-zinc-600">Supabase-ready</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
