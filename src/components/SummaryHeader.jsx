import { Award, BookOpen, Calculator, ChevronDown, ChevronUp, Info, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { formatScore } from '../utils/grading';

export default function SummaryHeader({
  activeSemesterName,
  activeSummary,
  cgpaResult,
  previousRecord,
  onPreviousRecordChange,
  onOpenScale,
  onLoadSample,
  onResetCurrent,
}) {
  const [prevExpanded, setPrevExpanded] = useState(previousRecord.enabled);

  const prevCgpaNum = Number(previousRecord.cgpa);
  const prevCreditsNum = Number(previousRecord.credits);
  const prevInvalid =
    previousRecord.enabled &&
    ((previousRecord.cgpa !== '' && (Number.isNaN(prevCgpaNum) || prevCgpaNum < 0 || prevCgpaNum > 10)) ||
      (previousRecord.credits !== '' && (Number.isNaN(prevCreditsNum) || prevCreditsNum <= 0)));

  return (
    <header className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20 sm:h-11 sm:w-11">
            <Calculator className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                JECRC Grade Calculator
              </h1>
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                SGPA &amp; CGPA
              </span>
            </div>
            <p className="text-xs text-slate-500 sm:text-sm">
              20 Assignment + 30 In-Sem + 50 End-Sem · Exact decimals
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={onOpenScale}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 sm:px-3"
          >
            <Info className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
            <span className="truncate">Scale</span>
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 sm:px-3"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span className="truncate">Sample</span>
          </button>
          <button
            type="button"
            onClick={onResetCurrent}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 sm:px-3"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Clear</span>
          </button>
        </div>
      </div>

      {/* Live Metric Cards — compact 2-col on mobile + full-width SGPA hero, 3-col on md+ */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-3.5">
        <div className="col-span-2 relative overflow-hidden rounded-2xl border border-indigo-200/80 bg-linear-to-br from-indigo-600 to-indigo-700 p-4 text-white shadow-lg shadow-indigo-600/15 sm:p-5 md:col-span-1">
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
            <div className="rounded-xl bg-white/15 p-2 sm:p-2.5">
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

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:text-xs">
                Overall CGPA
              </p>
              <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
                <span className="font-mono-num text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {cgpaResult.cgpa !== null ? formatScore(cgpaResult.cgpa, 2) : '—'}
                </span>
                <span className="text-xs font-medium text-slate-400 sm:text-sm">/ 10</span>
              </div>
            </div>
            <div className="hidden rounded-xl bg-emerald-50 p-2.5 text-emerald-600 sm:block">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2.5 flex flex-col gap-1 text-[11px] text-slate-500 sm:mt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:text-xs">
            <span>
              <strong className="font-mono-num text-slate-800">{formatScore(cgpaResult.cumulativeCredits, 2)}</strong>{' '}
              total cr
            </span>
            <button
              type="button"
              onClick={() => setPrevExpanded((v) => !v)}
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
            >
              {previousRecord.enabled ? 'Prev CGPA On' : '+ Prev CGPA'}
              {prevExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:text-xs">
            Credit Points
          </p>
          <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
            <span className="font-mono-num text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {activeSummary.gradedCount > 0 ? formatScore(activeSummary.totalCreditPoints, 2) : '—'}
            </span>
            <span className="text-[11px] font-medium text-slate-400 sm:text-xs">
              / {formatScore(activeSummary.gradedCredits * 10, 2)}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] sm:mt-3 sm:text-xs">
            {activeSummary.errorCount > 0 ? (
              <span className="rounded-md bg-rose-50 px-2 py-0.5 font-semibold text-rose-700">
                {activeSummary.errorCount} invalid
              </span>
            ) : activeSummary.failedCount > 0 ? (
              <span className="rounded-md bg-rose-50 px-2 py-0.5 font-semibold text-rose-700">
                {activeSummary.failedCount} failed (&lt;35)
              </span>
            ) : activeSummary.gradedCount > 0 ? (
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                All passing (≥35)
              </span>
            ) : (
              <span className="text-slate-400">Enter marks below</span>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Previous CGPA + Credits Panel */}
      {prevExpanded && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex cursor-pointer items-start gap-2.5 sm:items-center">
              <input
                type="checkbox"
                checked={previousRecord.enabled}
                onChange={(e) =>
                  onPreviousRecordChange({ ...previousRecord, enabled: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 sm:mt-0"
              />
              <div>
                <span className="text-sm font-semibold text-slate-900">
                  Include Previous Semesters&apos; CGPA &amp; Credits
                </span>
                <p className="text-xs text-slate-500">
                  Combine prior semesters without re-entering every past subject.
                </p>
              </div>
            </label>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Prev CGPA (0–10)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="e.g. 8.45"
                  value={previousRecord.cgpa}
                  disabled={!previousRecord.enabled}
                  onChange={(e) =>
                    onPreviousRecordChange({ ...previousRecord, cgpa: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono-num text-base font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 sm:w-32 sm:py-1.5 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Completed Credits
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  min="0.5"
                  placeholder="e.g. 64"
                  value={previousRecord.credits}
                  disabled={!previousRecord.enabled}
                  onChange={(e) =>
                    onPreviousRecordChange({ ...previousRecord, credits: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono-num text-base font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 sm:w-32 sm:py-1.5 sm:text-sm"
                />
              </div>
            </div>
          </div>
          {prevInvalid && (
            <p className="mt-2 text-xs font-medium text-rose-600">
              Please enter a valid Previous CGPA (0–10) and Completed Credits (&gt; 0).
            </p>
          )}
        </div>
      )}
    </header>
  );
}
