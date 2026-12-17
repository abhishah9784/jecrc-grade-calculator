import {
  AlertCircle,
  Calculator,
  GraduationCap,
  Loader2,
  LogOut,
  Moon,
  Shield,
  Sun,
  UserCog,
} from 'lucide-react';

export default function StudentNavbar({
  profile,
  isAdmin,
  activeView,
  onChangeView,
  syncStatus,
  onFlushSync,
  onOpenProfile,
  onSignOut,
  isDark,
  onToggleTheme,
}) {
  const displayName = profile?.full_name || profile?.email?.split('@')[0] || 'Student';
  const initials =
    displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'S';

  return (
    <nav className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-slate-900/85">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
            <Calculator className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-base">
              JECRC Grade Calculator
            </span>
            {isAdmin && (
              <span className="hidden rounded-md border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300 sm:inline-block">
                Admin
              </span>
            )}
            {syncStatus === 'saving' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span className="hidden sm:inline">Saving</span>
              </span>
            )}
            {syncStatus === 'error' && (
              <button
                type="button"
                onClick={onFlushSync}
                className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300"
              >
                <AlertCircle className="h-3 w-3" />
                <span>Retry</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation + Theme + Profile + Sign Out */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {isAdmin && (
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => onChangeView('student')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition ${
                  activeView === 'student'
                    ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Calculator</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeView('admin')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition ${
                  activeView === 'admin'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Admin</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            title="Edit profile"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-left transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700/80 sm:px-2.5"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-[11px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 sm:h-7 sm:w-7 sm:text-xs">
              {initials}
            </span>
            <div className="hidden leading-tight md:block">
              <div className="max-w-36 truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                {displayName}
              </div>
              <div className="max-w-36 truncate text-[10px] text-slate-500 dark:text-slate-400">
                {[profile?.roll_no, profile?.branch].filter(Boolean).join(' · ') || profile?.email}
              </div>
            </div>
            <UserCog className="h-3.5 w-3.5 text-slate-400 md:hidden" />
          </button>

          <button
            type="button"
            onClick={onSignOut}
            title="Sign out"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 sm:px-3"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
