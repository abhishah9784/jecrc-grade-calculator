import {
  Activity,
  AlertTriangle,
  Award,
  Download,
  Eye,
  RefreshCw,
  Search,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminDeleteProfile,
  fetchAdminDashboardData,
  mapDbCourseToUi,
} from '../lib/calculatorDb';
import { supabase } from '../lib/supabase';
import { calculateCGPA, formatScore } from '../utils/grading';
import AdminStudentDrawer from './AdminStudentDrawer';
import { DonutChart, HorizontalBarChart } from './Charts';

function formatRelativeTime(iso, nowMs) {
  if (!iso) return 'Never';
  const diffMs = nowMs - new Date(iso).getTime();
  if (diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getCgpaTierKey(cgpa) {
  if (cgpa === null || cgpa === undefined) return 'unscored';
  if (cgpa >= 9) return 'elite';
  if (cgpa >= 8) return 'distinction';
  if (cgpa >= 7) return 'first';
  return 'developing';
}

export default function AdminDashboard({ onlineUserIds }) {
  const [raw, setRaw] = useState({ profiles: [], semesters: [], courses: [] });
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'online' | 'with_marks' | 'at_risk' | 'admins'
  const [tierFilter, setTierFilter] = useState(null); // null | 'elite' | 'distinction' | 'first' | 'developing' | 'unscored'
  const [branchFilter, setBranchFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'cgpa_desc' | 'cgpa_asc' | 'name' | 'semesters'
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const data = await fetchAdminDashboardData();
      setRaw(data);
      setNowMs(Date.now());
      setError('');
    } catch (err) {
      setError(err?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const data = await fetchAdminDashboardData();
        if (!active) return;
        setRaw(data);
        setNowMs(Date.now());
        setError('');
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Failed to load admin data.');
      } finally {
        if (active) setLoading(false);
      }
    }

    init();

    const clockInterval = setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);

    const channel = supabase
      .channel('admin-live-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, loadData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'semesters' }, loadData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'courses' }, loadData)
      .subscribe();

    return () => {
      active = false;
      clearInterval(clockInterval);
      supabase.removeChannel(channel);
    };
  }, [loadData]);

  const enrichedStudents = useMemo(() => {
    const semByUser = new Map();
    for (const sem of raw.semesters) {
      const arr = semByUser.get(sem.user_id) ?? [];
      arr.push(sem);
      semByUser.set(sem.user_id, arr);
    }

    const coursesBySem = new Map();
    for (const course of raw.courses) {
      const arr = coursesBySem.get(course.semester_id) ?? [];
      arr.push(mapDbCourseToUi(course));
      coursesBySem.set(course.semester_id, arr);
    }

    return raw.profiles.map((profile) => {
      const userSems = (semByUser.get(profile.id) ?? []).map((sem) => ({
        id: sem.id,
        name: sem.name,
        courses: coursesBySem.get(sem.id) ?? [],
      }));

      const prevRecord = {
        enabled: Boolean(profile.previous_enabled),
        cgpa: profile.previous_cgpa ?? '',
        credits: profile.previous_credits ?? '',
      };

      const cgpaResult = calculateCGPA(userSems, prevRecord);
      const totalCourses = userSems.reduce((acc, s) => acc + s.courses.length, 0);
      const gradedCourses = cgpaResult.semesterSummaries.reduce(
        (acc, s) => acc + s.gradedCount,
        0
      );
      const failedCourses = cgpaResult.semesterSummaries.reduce(
        (acc, s) => acc + s.failedCount,
        0
      );

      const lastSeenMs = profile.last_seen_at ? new Date(profile.last_seen_at).getTime() : 0;
      const recentlyActive = nowMs - lastSeenMs < 3 * 60 * 1000;
      const isOnline = onlineUserIds.has(profile.id) || recentlyActive;

      const latestSemWithSgpa = [...cgpaResult.semesterSummaries]
        .reverse()
        .find((s) => s.sgpa !== null);

      return {
        profile,
        semesters: userSems,
        cgpaResult,
        totalCourses,
        gradedCourses,
        failedCourses,
        isOnline,
        latestSgpa: latestSemWithSgpa?.sgpa ?? null,
        cgpaTier: getCgpaTierKey(cgpaResult.cgpa),
      };
    });
  }, [raw, onlineUserIds, nowMs]);

  const branches = useMemo(() => {
    const set = new Set();
    for (const s of enrichedStudents) {
      if (s.profile.branch) set.add(s.profile.branch);
    }
    return Array.from(set).sort();
  }, [enrichedStudents]);

  const stats = useMemo(() => {
    const totalAccounts = enrichedStudents.length;
    const onlineCount = enrichedStudents.filter((s) => s.isOnline).length;
    const withCgpa = enrichedStudents.filter((s) => s.cgpaResult.cgpa !== null);
    const avgCgpa =
      withCgpa.length > 0
        ? withCgpa.reduce((acc, s) => acc + s.cgpaResult.cgpa, 0) / withCgpa.length
        : null;
    const totalCourses = enrichedStudents.reduce((acc, s) => acc + s.totalCourses, 0);
    const atRiskStudents = enrichedStudents.filter((s) => s.failedCourses > 0);

    const tierCounts = { elite: 0, distinction: 0, first: 0, developing: 0, unscored: 0 };
    for (const s of enrichedStudents) {
      tierCounts[s.cgpaTier] += 1;
    }

    const branchMap = new Map();
    for (const s of enrichedStudents) {
      const b = s.profile.branch || 'Unassigned';
      const entry = branchMap.get(b) ?? { branch: b, total: 0, cgpaSum: 0, gradedCount: 0 };
      entry.total += 1;
      if (s.cgpaResult.cgpa !== null) {
        entry.cgpaSum += s.cgpaResult.cgpa;
        entry.gradedCount += 1;
      }
      branchMap.set(b, entry);
    }

    const branchItems = Array.from(branchMap.values())
      .map((b) => {
        const avg = b.gradedCount > 0 ? b.cgpaSum / b.gradedCount : 0;
        return {
          key: b.branch,
          label: b.branch,
          sublabel: `${b.total} student${b.total > 1 ? 's' : ''}`,
          value: avg,
          displayValue: b.gradedCount > 0 ? formatScore(avg, 2) : '—',
          color: avg >= 8.5 ? '#10b981' : avg >= 7.5 ? '#6366f1' : '#f59e0b',
        };
      })
      .sort((a, b) => b.value - a.value);

    const topPerformers = [...withCgpa]
      .sort((a, b) => b.cgpaResult.cgpa - a.cgpaResult.cgpa)
      .slice(0, 3);

    return {
      totalAccounts,
      onlineCount,
      avgCgpa,
      totalCourses,
      withCgpaCount: withCgpa.length,
      atRiskStudents,
      tierCounts,
      branchItems,
      topPerformers,
    };
  }, [enrichedStudents]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enrichedStudents.filter((s) => {
      if (statusFilter === 'online' && !s.isOnline) return false;
      if (statusFilter === 'with_marks' && s.gradedCourses === 0) return false;
      if (statusFilter === 'at_risk' && s.failedCourses === 0) return false;
      if (statusFilter === 'admins' && s.profile.role !== 'admin') return false;
      if (tierFilter && s.cgpaTier !== tierFilter) return false;
      if (branchFilter !== 'all' && s.profile.branch !== branchFilter) return false;

      if (!q) return true;
      return (
        (s.profile.full_name ?? '').toLowerCase().includes(q) ||
        (s.profile.email ?? '').toLowerCase().includes(q) ||
        (s.profile.roll_no ?? '').toLowerCase().includes(q) ||
        (s.profile.branch ?? '').toLowerCase().includes(q)
      );
    });

    return list.sort((a, b) => {
      if (sortBy === 'cgpa_desc') {
        return (b.cgpaResult.cgpa ?? -1) - (a.cgpaResult.cgpa ?? -1);
      }
      if (sortBy === 'cgpa_asc') {
        return (a.cgpaResult.cgpa ?? 99) - (b.cgpaResult.cgpa ?? 99);
      }
      if (sortBy === 'name') {
        return (a.profile.full_name || a.profile.email).localeCompare(
          b.profile.full_name || b.profile.email
        );
      }
      if (sortBy === 'semesters') {
        return b.semesters.length - a.semesters.length;
      }
      // 'recent'
      if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
      const aSeen = a.profile.last_seen_at ? new Date(a.profile.last_seen_at).getTime() : 0;
      const bSeen = b.profile.last_seen_at ? new Date(b.profile.last_seen_at).getTime() : 0;
      return bSeen - aSeen;
    });
  }, [enrichedStudents, search, statusFilter, tierFilter, branchFilter, sortBy]);

  const selectedStudent = selectedStudentId
    ? enrichedStudents.find((s) => s.profile.id === selectedStudentId) ?? null
    : null;

  const cgpaDonutSegments = [
    { key: 'elite', label: '9.0+ Elite', value: stats.tierCounts.elite, color: '#10b981' },
    { key: 'distinction', label: '8.0 – 8.99', value: stats.tierCounts.distinction, color: '#6366f1' },
    { key: 'first', label: '7.0 – 7.99', value: stats.tierCounts.first, color: '#0ea5e9' },
    { key: 'developing', label: '< 7.0', value: stats.tierCounts.developing, color: '#f59e0b' },
    { key: 'unscored', label: 'No Marks Yet', value: stats.tierCounts.unscored, color: '#94a3b8' },
  ];

  const handleDeleteAccount = async (userId) => {
    await adminDeleteProfile(userId);
    await loadData();
  };

  const handleExportCsv = () => {
    const headers = [
      'Name',
      'Email',
      'Roll No',
      'Branch',
      'Role',
      'Status',
      'Semesters',
      'Graded Courses',
      'Failed Courses',
      'Latest SGPA',
      'Overall CGPA',
      'Total Credits',
      'Last Login',
    ];
    const rows = filteredStudents.map((s) => [
      `"${(s.profile.full_name || '').replace(/"/g, '""')}"`,
      `"${(s.profile.email || '').replace(/"/g, '""')}"`,
      `"${(s.profile.roll_no || '').replace(/"/g, '""')}"`,
      `"${(s.profile.branch || '').replace(/"/g, '""')}"`,
      s.profile.role,
      s.isOnline ? 'Online' : 'Offline',
      s.semesters.length,
      s.gradedCourses,
      s.failedCourses,
      s.latestSgpa !== null ? formatScore(s.latestSgpa, 2) : '',
      s.cgpaResult.cgpa !== null ? formatScore(s.cgpaResult.cgpa, 2) : '',
      formatScore(s.cgpaResult.cumulativeCredits, 2),
      s.profile.last_login_at || '',
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jecrc-students-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 to-indigo-700 text-white shadow-md shadow-indigo-600/20">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              Student activity, CGPA analytics, and semester marks
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredStudents.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Accounts
            </span>
            <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-2 font-mono-num text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats.totalAccounts}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.totalCourses} courses across {raw.semesters.length} sems
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-2xs dark:border-emerald-500/30 dark:bg-emerald-500/10 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Online Now
            </span>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          </div>
          <div className="mt-2 font-mono-num text-3xl font-extrabold text-emerald-900 dark:text-emerald-200">
            {stats.onlineCount}
          </div>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300/80">
            Active student sessions
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Avg Student CGPA
            </span>
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 font-mono-num text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats.avgCgpa !== null ? formatScore(stats.avgCgpa, 2) : '—'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.withCgpaCount} graded accounts
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setStatusFilter((prev) => (prev === 'at_risk' ? 'all' : 'at_risk'))
          }
          className={`rounded-2xl border p-4 text-left shadow-2xs transition sm:p-5 ${
            stats.atRiskStudents.length > 0
              ? 'border-rose-200 bg-rose-50/40 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:hover:bg-rose-500/15'
              : 'border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900/90'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                stats.atRiskStudents.length > 0
                  ? 'text-rose-700 dark:text-rose-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              At-Risk (F Grade)
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                stats.atRiskStudents.length > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-400'
              }`}
            />
          </div>
          <div
            className={`mt-2 font-mono-num text-3xl font-extrabold ${
              stats.atRiskStudents.length > 0
                ? 'text-rose-900 dark:text-rose-200'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {stats.atRiskStudents.length}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.atRiskStudents.length > 0 ? 'Click to filter students' : 'Zero backlogs reported'}
          </p>
        </button>
      </div>

      {/* Analytics Row: CGPA Tier Donut + Branch Performance + Top Rankers */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <DonutChart
          title="CGPA Distribution"
          subtitle="Click any tier to filter table"
          segments={cgpaDonutSegments}
          centerValue={stats.totalAccounts}
          centerLabel="Accounts"
          activeKey={tierFilter}
          onSegmentClick={(key) => setTierFilter((prev) => (prev === key ? null : key))}
        />

        <HorizontalBarChart
          title="Branch Average CGPA"
          subtitle="Mean CGPA across graded students"
          items={stats.branchItems}
          maxValue={10}
          emptyText="No branch data yet"
        />

        {/* Top Performers Leaderboard */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Top Performers
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Highest cumulative CGPA
              </p>
            </div>
            <Trophy className="h-4 w-4 text-amber-500" />
          </div>

          {stats.topPerformers.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center text-xs text-slate-400 dark:text-slate-500">
              Waiting for graded student marks
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {stats.topPerformers.map((s, idx) => {
                const medalColors = [
                  'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30',
                  'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600',
                  'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/20 dark:text-orange-300 dark:border-orange-500/30',
                ];
                return (
                  <button
                    key={s.profile.id}
                    type="button"
                    onClick={() => setSelectedStudentId(s.profile.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-left transition hover:border-indigo-200 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono-num text-xs font-bold ${medalColors[idx]}`}
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                          {s.profile.full_name || s.profile.email}
                        </div>
                        <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {[s.profile.roll_no, s.profile.branch].filter(Boolean).join(' · ') ||
                            s.profile.email}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-emerald-50 px-2 py-1 font-mono-num text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      {formatScore(s.cgpaResult.cgpa, 2)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Search, Sort & Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, roll number, or branch..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800 sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `All (${enrichedStudents.length})` },
            { id: 'online', label: `Online (${stats.onlineCount})` },
            { id: 'with_marks', label: 'With Marks' },
            { id: 'at_risk', label: `At-Risk (${stats.atRiskStudents.length})` },
            { id: 'admins', label: 'Admins' },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setStatusFilter(pill.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === pill.id
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {pill.label}
            </button>
          ))}

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            aria-label="Filter by branch"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Branches</option>
            {branches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort students"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="recent">Sort: Recently Active</option>
            <option value="cgpa_desc">Sort: Highest CGPA</option>
            <option value="cgpa_asc">Sort: Lowest CGPA</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="semesters">Sort: Most Semesters</option>
          </select>

          {tierFilter && (
            <button
              type="button"
              onClick={() => setTierFilter(null)}
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              Clear Tier Filter ×
            </button>
          )}
        </div>
      </div>

      {/* Students Table / Mobile Cards */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading student accounts and marks...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No student accounts match your current search or filters.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-4 py-3">Roll No. &amp; Branch</th>
                    <th className="px-4 py-3">Live Status</th>
                    <th className="px-4 py-3 text-center">Semesters</th>
                    <th className="px-4 py-3 text-center">Latest SGPA</th>
                    <th className="px-4 py-3 text-center">Overall CGPA</th>
                    <th className="px-5 py-3 text-right">Marks Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.map((student) => (
                    <tr
                      key={student.profile.id}
                      onClick={() => setSelectedStudentId(student.profile.id)}
                      className="cursor-pointer transition hover:bg-indigo-50/40 dark:hover:bg-slate-800/60"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                            {(student.profile.full_name || student.profile.email || 'S')
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                              <span>{student.profile.full_name || 'Unnamed Student'}</span>
                              {student.profile.role === 'admin' && (
                                <span className="rounded border border-violet-200 bg-violet-50 px-1.5 py-0.25 text-[10px] font-bold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300">
                                  ADMIN
                                </span>
                              )}
                              {student.failedCourses > 0 && (
                                <span className="rounded border border-rose-200 bg-rose-50 px-1.5 py-0.25 text-[10px] font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                                  {student.failedCourses} F
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {student.profile.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-mono-num text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {student.profile.roll_no || '—'}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {student.profile.branch || 'Branch not set'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {student.isOnline ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Online now
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <Activity className="h-3.5 w-3.5 text-slate-400" />
                            {formatRelativeTime(student.profile.last_seen_at, nowMs)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                          {student.semesters.length}
                        </span>
                        <span className="ml-1 text-xs text-slate-400 dark:text-slate-500">
                          ({student.gradedCourses} graded)
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                        {student.latestSgpa !== null ? formatScore(student.latestSgpa, 2) : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {student.cgpaResult.cgpa !== null ? (
                          <span className="inline-flex rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono-num text-xs font-bold text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                            {formatScore(student.cgpaResult.cgpa, 2)}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-600">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStudentId(student.profile.id);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800 lg:hidden">
              {filteredStudents.map((student) => (
                <button
                  key={student.profile.id}
                  type="button"
                  onClick={() => setSelectedStudentId(student.profile.id)}
                  className="flex w-full flex-col gap-3 p-4 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                        <span>{student.profile.full_name || 'Unnamed Student'}</span>
                        {student.profile.role === 'admin' && (
                          <span className="rounded border border-violet-200 bg-violet-50 px-1.5 py-0.25 text-[10px] font-bold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {student.profile.email}
                      </div>
                      <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {[student.profile.roll_no, student.profile.branch].filter(Boolean).join(' · ') ||
                          'No roll/branch'}
                      </div>
                    </div>

                    {student.isOnline ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Online
                      </span>
                    ) : (
                      <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">
                        {formatRelativeTime(student.profile.last_seen_at, nowMs)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/70">
                    <span className="text-slate-600 dark:text-slate-300">
                      Semesters: <strong className="font-mono-num">{student.semesters.length}</strong> ·
                      Graded: <strong className="font-mono-num">{student.gradedCourses}</strong>
                    </span>
                    <span className="font-mono-num font-bold text-indigo-700 dark:text-indigo-300">
                      CGPA: {student.cgpaResult.cgpa !== null ? formatScore(student.cgpaResult.cgpa, 2) : '—'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <AdminStudentDrawer
        key={selectedStudent?.profile.id ?? 'none'}
        student={selectedStudent}
        onClose={() => setSelectedStudentId(null)}
        onDeleteAccount={handleDeleteAccount}
      />
    </div>
  );
}
