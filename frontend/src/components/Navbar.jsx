import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Calendar, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { useAuth } from '../features/auth/useAuth';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-500/25'
        : 'text-slate-300 hover:bg-white/5 hover:text-white'
    }`;

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070913]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="group flex items-center gap-3 text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 transition group-hover:scale-105">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight">Ticket Forge</span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-300/80 sm:block">
              Live Pass Studio
            </span>
          </div>
        </Link>

        {isAuthenticated ? (
          <nav className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
              <NavLink to="/" end className={linkClass}>
                <Calendar className="h-4 w-4" />
                Events
              </NavLink>
              <NavLink to="/bookings" className={linkClass}>
                <Ticket className="h-4 w-4" />
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </NavLink>
              )}
            </div>

            <div className="flex items-center gap-2.5 pl-1">
              {user?.tenantSlug && (
                <span className="hidden rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-violet-200 md:inline-block">
                  {user.tenantName || user.tenantSlug}
                </span>
              )}
              <div className="hidden items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] py-1 pr-3 pl-1.5 sm:flex">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-300">
                  {initials}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-white">{user?.name}</p>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-indigo-400">
                    {user?.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </nav>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-1.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
