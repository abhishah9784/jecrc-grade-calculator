import { Target, X } from 'lucide-react';
import { GRADE_MAP, formatScore, getEndSemTargetBreakdown } from '../utils/grading';

export default function EndSemTargetModal({ course, onClose }) {
  if (!course) return null;

  const targets = getEndSemTargetBreakdown(course);
  const currentInternal =
    (Number(course.assignment) || 0) +
    ((Number(course.inSem1) || 0) / 40) * 15 +
    ((Number(course.inSem2) || 0) / 40) * 15;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                End-Sem Target Planner
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {course.name || 'Untitled Theory Subject'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/60">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              Current Internal (Assign + In-Sems)
            </span>
            <span className="shrink-0 whitespace-nowrap font-mono-num text-sm font-bold text-slate-900 dark:text-white">
              {formatScore(currentInternal, 3)} / 50
            </span>
          </div>

          {targets.length === 0 ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              Fix out-of-range Assignment or In-Sem marks for this subject to see valid End-Sem targets.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2.5">Target Grade</th>
                    <th className="px-3.5 py-2.5">Total Needed</th>
                    <th className="px-3.5 py-2.5 text-right">End-Sem Needed (/100)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {targets.map((row) => {
                    const tier = GRADE_MAP[row.grade];
                    return (
                      <tr key={row.grade} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                        <td className="px-3.5 py-2">
                          <span
                            className={`inline-flex min-w-8 items-center justify-center rounded-md border px-1.5 py-0.5 font-bold ${tier.badgeClass}`}
                          >
                            {row.grade}
                          </span>
                          <span className="ml-2 text-slate-500 dark:text-slate-400">
                            {row.points} GP
                          </span>
                        </td>
                        <td className="px-3.5 py-2 font-mono-num text-slate-600 dark:text-slate-300">
                          ≥ {row.minTotal}
                        </td>
                        <td className="px-3.5 py-2 text-right font-mono-num font-semibold">
                          {row.alreadySecured ? (
                            <span className="text-emerald-600 dark:text-emerald-400">Secured (0)</span>
                          ) : row.achievable ? (
                            <span className="text-slate-900 dark:text-white">
                              {formatScore(row.neededOutOf100, 2)} / 100
                            </span>
                          ) : (
                            <span className="text-rose-500 dark:text-rose-400">
                              Not possible (&gt;100)
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
