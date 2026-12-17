import { X } from 'lucide-react';
import { GRADE_SCALE } from '../utils/grading';

export default function GradeScaleModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              JECRC Grading &amp; Weightage Rules
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Exact decimal totals are used without rounding (e.g. 90.15 qualifies for O).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Assignment
              </div>
              <div className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                20 / 20
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Direct marks</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                In-Sem 1
              </div>
              <div className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                40 → 15
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">15% weight</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                In-Sem 2
              </div>
              <div className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                40 → 15
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">15% weight</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                End-Sem
              </div>
              <div className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                100 → 50
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">50% weight</div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Grade</th>
                  <th className="px-4 py-2.5">Marks Range (out of 100)</th>
                  <th className="px-4 py-2.5 text-right">Grade Point</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {GRADE_SCALE.map((tier, idx) => {
                  const prevMin = idx > 0 ? GRADE_SCALE[idx - 1].min : null;
                  const rangeLabel =
                    tier.grade === 'F'
                      ? '< 35'
                      : prevMin !== null
                        ? `${tier.min} to < ${prevMin}`
                        : `≥ ${tier.min}`;
                  return (
                    <tr key={tier.grade} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-2">
                        <span
                          className={`inline-flex min-w-10 items-center justify-center rounded-md border px-2 py-0.5 text-xs font-bold ${tier.badgeClass}`}
                        >
                          {tier.grade}
                        </span>
                        <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                          {tier.label}
                        </span>
                      </td>
                      <td className="px-4 py-2 font-mono-num text-xs font-medium text-slate-700 dark:text-slate-300">
                        {rangeLabel}
                      </td>
                      <td className="px-4 py-2 text-right font-mono-num font-semibold text-slate-900 dark:text-white">
                        {tier.points}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-1 rounded-xl bg-indigo-50/70 px-4 py-3 text-xs leading-relaxed text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200">
            <p>
              <strong>Labs &amp; NPTEL:</strong> Labs are entered out of <strong>50</strong> and doubled to{' '}
              <strong>100</strong> before grading (e.g. 45 → 90 → O). NPTEL is scored out of <strong>100</strong>.
            </p>
            <p>
              <strong>SGPA &amp; CGPA Formula:</strong>{' '}
              <span className="font-mono-num">Σ(Course Credits × Grade Point) / Σ(Course Credits)</span>. Failed courses
              (&lt; 35) carry <strong>0</strong> grade points while their credits remain in the denominator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
