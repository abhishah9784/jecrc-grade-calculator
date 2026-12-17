import { Award, BookOpen, ChevronDown, ChevronUp, Info, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { GRADE_SCALE, formatScore } from '../utils/grading';

export default function SummaryHeader({
  activeSemesterName,
  activeSummary,
  cgpaResult,
  previousRecord,
  onPreviousRecordChange,
  onOpenScale,
  onLoadSample,
  onResetCurrent,
  profile,
}) {
  const [prevExpanded, setPrevExpanded] = useState(previousRecord.enabled);

  const prevCgpaNum = Number(previousRecord.cgpa);
  const prevCreditsNum = Number(previousRecord.credits);
  const prevInvalid =
    previousRecord.enabled &&
    ((previousRecord.cgpa !== '' && (Number.isNaN(prevCgpaNum) || prevCgpaNum < 0 || prevCgpaNum > 10)) ||
      (previousRecord.credits !== '' && (Number.isNaN(prevCreditsNum) || prevCreditsNum <= 0)));

  const gradeCounts = {};
  for (const item of activeSummary.courseResults) {
    const g = item.result.gradeInfo?.grade;
    if (g) {
      gradeCounts[g] = (gradeCounts[g] ?? 0) + 1;
    }
  }

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || '';
  const academicMeta = [profile?.roll_no, profile?.branch, profile?.semester_label]
    .filter(Boolean)
    .join(' · ');

  return (
    <header className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            {firstName ? `Welcome back, ${firstName}` : 'Academic Overview'}
          </h1>
          {academicMeta && (
            <p className="mt-0.5 font-mono-num text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
              {academicMeta}
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={onOpenScale}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:px-3"
          >
            <Info className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span className="truncate">Grading Scale</span>
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:px-3"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span className="truncate">Sample</span>
          </button>
          <button
            type="button"
            onClick={onResetCurrent}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 sm:px-3"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Clear</span>
          </button>
        </div>
      </div>

      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        <div className="col-span-2 relative overflow-hidden rounded-2xl border border-indigo-200/80 bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-700 p-4 text-white shadow-lg shadow-indigo-600/20 dark:border-indigo-500/40 sm:p-5 md:col-span-1">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100 sm:text-xs">
                {activeSemesterName} SGPA
              </p>
              <div className="mt-1.5 flex items-baseline gap-2 sm:mt-2">
                <span className="font-mono-num text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {activeSummary.sgpa !== null ? formatScore(activeSummary.sgpa, 2) : '—'}
                </span>
                <span className="text-sm font-medium text-indigo-200">/ 10</span>
              </div>
            </div>
            <div className="rounded-xl bg-white/15 p-2 ring-1 ring-white/20 sm:p-2.5">
              <Award className="h-5 w-5 text-white" />
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-indigo-100 sm:mt-3">
            <span>
              <strong className="font-mono-num text-white">{activeSummary.gradedCount}</strong>/
              <strong className="font-mono-num text-white">{activeSummary.totalCount}</strong> graded
            </span>
            <span>·</span>
            <span>
              <strong className="font-mono-num text-white">{formatScore(activeSummary.gradedCredits, 2)}</strong>/
              <strong className="font-mono-num text-white">{formatScore(activeSummary.totalCredits, 2)}</strong> cr
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-xs">
                Overall CGPA
              </p>
              <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
                <span className="font-mono-num text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  {cgpaResult.cgpa !== null ? formatScore(cgpaResult.cgpa, 2) : '—'}
                </span>
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500 sm:text-sm">/ 10</span>
              </div>
            </div>
            <div className="hidden rounded-xl bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 sm:block">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2.5 flex flex-col gap-1 text-[11px] text-slate-500 dark:text-slate-400 sm:mt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:text-xs">
            <span>
              <strong className="font-mono-num text-slate-800 dark:text-slate-200">
                {formatScore(cgpaResult.cumulativeCredits, 2)}
              </strong>{' '}
              total cr
            </span>
            <button
              type="button"
              onClick={() => setPrevExpanded((v) => !v)}
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              {previousRecord.enabled ? 'Prev CGPA On' : '+ Prev CGPA'}
              {prevExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-xs">
            Credit Points
          </p>
          <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
            <span className="font-mono-num text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {activeSummary.gradedCount > 0 ? formatScore(activeSummary.totalCreditPoints, 2) : '—'}
            </span>
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 sm:text-xs">
              / {formatScore(activeSummary.gradedCredits * 10, 2)}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] sm:mt-3 sm:text-xs">
            {activeSummary.errorCount > 0 ? (
              <span className="rounded-md bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                {activeSummary.errorCount} invalid
              </span>
            ) : activeSummary.failedCount > 0 ? (
              <span className="rounded-md bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                {activeSummary.failedCount} failed (&lt;35)
              </span>
            ) : activeSummary.gradedCount > 0 ? (
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                All passing
              </span>
            ) : (
              <span className="text-slate-400 dark:text-slate-500">Ready for marks</span>
            )}
          </div>
        </div>
      </div>

      {/* Active Semester Grade Mix Strip */}
      {activeSummary.gradedCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {activeSemesterName} Grade Mix
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {GRADE_SCALE.filter((tier) => gradeCounts[tier.grade]).map((tier) => (
              <span
                key={tier.grade}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-bold ${tier.badgeClass}`}
              >
                <span>{tier.grade}</span>
                <span className="font-mono-num opacity-80">×{gradeCounts[tier.grade]}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Collapsible Previous CGPA + Credits Panel */}
      {prevExpanded && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex cursor-pointer items-start gap-2.5 sm:items-center">
              <input
                type="checkbox"
                checked={previousRecord.enabled}
                onChange={(e) =>
                  onPreviousRecordChange({ ...previousRecord, enabled: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 sm:mt-0"
              />
              <div>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Include Previous Semesters&apos; CGPA &amp; Credits
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Factor prior completed credits directly into your overall CGPA.
                </p>
              </div>
            </label>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Prev CGPA (0–10)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="8.45"
                  value={previousRecord.cgpa}
                  disabled={!previousRecord.enabled}
                  onChange={(e) =>
                    onPreviousRecordChange({ ...previousRecord, cgpa: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono-num text-base font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800 sm:w-32 sm:py-1.5 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Completed Credits
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  min="0.5"
                  placeholder="64"
                  value={previousRecord.credits}
                  disabled={!previousRecord.enabled}
                  onChange={(e) =>
                    onPreviousRecordChange({ ...previousRecord, credits: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono-num text-base font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800 sm:w-32 sm:py-1.5 sm:text-sm"
                />
              </div>
            </div>
          </div>
          {prevInvalid && (
            <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
              Enter a valid Previous CGPA (0–10) and Completed Credits (&gt; 0).
            </p>
          )}
        </div>
      )}
    </header>
  );
}
