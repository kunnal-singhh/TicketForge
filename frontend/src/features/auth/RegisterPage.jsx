import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Lock, Mail, Sparkles, Ticket, User, Zap } from 'lucide-react';
import { useAuth } from './useAuth';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tenantSlug, setTenantSlug] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({
        name,
        email,
        password,
        ...(tenantSlug.trim() ? { tenantSlug: tenantSlug.trim().toLowerCase() } : {}),
      });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[78vh] items-center justify-center px-2 py-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-2xl shadow-indigo-950/40 backdrop-blur-xl lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-600/30 via-indigo-600/20 to-slate-950 p-8 lg:flex">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">
            <Sparkles className="h-4 w-4" />
            Ticket Forge Member Pass
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white">
              Your gateway to concerts, summits &amp; live arenas.
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Create your account once to browse upcoming lineups, lock seats atomically, and manage digital passes.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                <Zap className="h-4 w-4 text-amber-400" />
                <p className="mt-2 text-xs font-semibold text-white">Zero Oversell</p>
                <p className="text-[11px] text-slate-400">ACID seat locking</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                <Ticket className="h-4 w-4 text-indigo-400" />
                <p className="mt-2 text-xs font-semibold text-white">1-Click Pass</p>
                <p className="text-[11px] text-slate-400">Printable &amp; cancelable</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Instant registration • Price snapshot guarantee
          </p>
        </div>

        <div className="p-8 sm:p-10">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white">Create account</h1>
              <p className="text-sm text-slate-400">Join Ticket Forge to discover and reserve live events</p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-sm font-medium text-slate-300">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-2.5 pr-3 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-slate-300">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-2.5 pr-3 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-2.5 pr-3 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-tenant" className="mb-1.5 block text-sm font-medium text-slate-300">
                Workspace Slug <span className="text-xs text-slate-500">(optional)</span>
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                <input
                  id="reg-tenant"
                  type="text"
                  value={tenantSlug}
                  onChange={(e) => setTenantSlug(e.target.value)}
                  placeholder="e.g. nova-events (leave blank for default)"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-2.5 pr-3 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
