import { BookText, Plus, Target, Trash2 } from 'lucide-react';
import {
  GRADE_MAP,
  calculateCourseResult,
  formatScore,
  getFeasibleEndSemSuggestions,
} from '../utils/grading';

function MarkInput({ value, max, placeholder, onChange, error, weightedLabel }) {
  return (
    <div className="flex flex-col">
      <input
        type="number"
        inputMode="decimal"
        step="any"
        min="0"
        max={max}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-lg border px-2 py-2 text-center font-mono-num text-base font-medium outline-none transition sm:py-1.5 sm:text-sm ${
          error
            ? 'border-rose-400 bg-rose-50 text-rose-900 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 dark:border-rose-500/60 dark:bg-rose-500/10 dark:text-rose-200'
            : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800'
        }`}
      />
      <div className="mt-1 min-h-4 text-center text-[10px] font-medium">
        {error ? (
          <span className="text-rose-600 dark:text-rose-400">{error}</span>
        ) : weightedLabel ? (
          <span className="font-mono-num text-slate-400 dark:text-slate-500">{weightedLabel}</span>
        ) : null}
      </div>
    </div>
  );
}

function FeasibleTargetsCell({ suggestions, onClick }) {
  if (suggestions.length === 0) {
    return <span className="text-xs text-slate-400 dark:text-slate-600">—</span>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title="Click for full End-Sem target breakdown"
      className="inline-flex flex-col items-center gap-1 rounded-lg px-1.5 py-1 transition hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10"
    >
      {suggestions.map((item) => {
        const tier = GRADE_MAP[item.grade];
        return (
          <span
            key={item.grade}
            className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium text-slate-700 dark:text-slate-300"
          >
            <span
              className={`inline-flex min-w-6 items-center justify-center rounded border px-1 py-0.25 text-[10px] font-bold ${tier.badgeClass}`}
            >
              {item.grade}
            </span>
            <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
              {item.alreadySecured ? 'Secured' : `≥${formatScore(item.neededOutOf100, 2)}`}
            </span>
          </span>
        );
      })}
    </button>
  );
}

export default function TheoryTable({ courses, onAdd, onChange, onDelete, onOpenTarget }) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <BookText className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Theory Subjects</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Assignment (20) + In-Sem 1 (40 → 15) + In-Sem 2 (40 → 15) + End-Sem (100 → 50)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-indigo-700 sm:w-auto sm:py-2"
        >
          <Plus className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          Add Theory Subject
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No theory subjects in this semester yet. Click <strong>Add Theory Subject</strong> to begin.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="w-[21%] px-4 py-3">Subject Name</th>
                  <th className="w-[7%] px-2 py-3 text-center">Credits</th>
                  <th className="w-[10%] px-2 py-3 text-center">Assignment (/20)</th>
                  <th className="w-[10%] px-2 py-3 text-center">In-Sem 1 (/40)</th>
                  <th className="w-[10%] px-2 py-3 text-center">In-Sem 2 (/40)</th>
                  <th className="w-[10%] px-2 py-3 text-center">End-Sem (/100)</th>
                  <th className="w-[11%] px-2 py-3 text-center">Feasible End-Sem</th>
                  <th className="w-[7%] px-2 py-3 text-center">Total (/100)</th>
                  <th className="w-[8%] px-2 py-3 text-center">Grade · GP</th>
                  <th className="w-[6%] px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {courses.map((course, idx) => {
                  const res = calculateCourseResult(course);
                  const suggestions = getFeasibleEndSemSuggestions(course, 2);
                  return (
                    <tr
                      key={course.id}
                      className="align-top transition hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={course.name}
                          placeholder={`Theory Subject ${idx + 1}`}
                          onChange={(e) => onChange(course.id, 'name', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800"
                        />
                      </td>
                      <td className="px-2 py-3">
                        <MarkInput
                          value={course.credits}
                          max={20}
                          placeholder="3"
                          onChange={(val) => onChange(course.id, 'credits', val)}
                          error={res.errors.credits}
                        />
                      </td>
                      <td className="px-2 py-3">
                        <MarkInput
                          value={course.assignment}
                          max={20}
                          placeholder="0–20"
                          onChange={(val) => onChange(course.id, 'assignment', val)}
                          error={res.errors.assignment}
                          weightedLabel={
                            res.assignmentWeighted !== null
                              ? `= ${formatScore(res.assignmentWeighted, 2)} / 20`
                              : 'max 20'
                          }
                        />
                      </td>
                      <td className="px-2 py-3">
                        <MarkInput
                          value={course.inSem1}
                          max={40}
                          placeholder="0–40"
                          onChange={(val) => onChange(course.id, 'inSem1', val)}
                          error={res.errors.inSem1}
                          weightedLabel={
                            res.inSem1Weighted !== null
                              ? `→ ${formatScore(res.inSem1Weighted, 3)} / 15`
                              : '→ / 15'
                          }
                        />
                      </td>
                      <td className="px-2 py-3">
                        <MarkInput
                          value={course.inSem2}
                          max={40}
                          placeholder="0–40"
                          onChange={(val) => onChange(course.id, 'inSem2', val)}
                          error={res.errors.inSem2}
                          weightedLabel={
                            res.inSem2Weighted !== null
                              ? `→ ${formatScore(res.inSem2Weighted, 3)} / 15`
                              : '→ / 15'
                          }
                        />
                      </td>
                      <td className="px-2 py-3">
                        <MarkInput
                          value={course.endSem}
                          max={100}
                          placeholder="0–100"
                          onChange={(val) => onChange(course.id, 'endSem', val)}
                          error={res.errors.endSem}
                          weightedLabel={
                            res.endSemWeighted !== null
                              ? `→ ${formatScore(res.endSemWeighted, 3)} / 50`
                              : '→ / 50'
                          }
                        />
                      </td>
                      <td className="px-2 py-2.5 text-center">
                        <FeasibleTargetsCell
                          suggestions={suggestions}
                          onClick={() => onOpenTarget(course)}
                        />
                      </td>
                      <td className="px-2 py-4 text-center">
                        <span className="font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                          {res.totalMarks !== null ? formatScore(res.totalMarks, 2) : '—'}
                        </span>
                      </td>
                      <td className="px-2 py-3.5 text-center">
                        {res.gradeInfo ? (
                          <div className="inline-flex flex-col items-center gap-0.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${res.gradeInfo.badgeClass}`}
                            >
                              {res.gradeInfo.grade}
                              <span className="font-mono-num opacity-80">· {res.gradeInfo.points}</span>
                            </span>
                            {res.earnedCreditPoints !== null && (
                              <span className="font-mono-num text-[10px] text-slate-400 dark:text-slate-500">
                                {formatScore(res.earnedCreditPoints, 2)} pts
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-600">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenTarget(course)}
                            title="Check End-Sem marks needed per grade"
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-400"
                            aria-label="End-Sem target planner"
                          >
                            <Target className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(course.id)}
                            title="Remove subject"
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                            aria-label="Remove subject"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800 lg:hidden">
            {courses.map((course, idx) => {
              const res = calculateCourseResult(course);
              const suggestions = getFeasibleEndSemSuggestions(course, 2);
              return (
                <div key={course.id} className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-100 px-1.5 font-mono-num text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={course.name}
                      placeholder={`Theory Subject ${idx + 1}`}
                      onChange={(e) => onChange(course.id, 'name', e.target.value)}
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-base font-semibold text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800 sm:py-1.5 sm:text-sm"
                    />
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenTarget(course)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-400"
                        aria-label="End-Sem target planner"
                      >
                        <Target className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(course.id)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        aria-label="Remove subject"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Credits
                      </label>
                      <MarkInput
                        value={course.credits}
                        max={20}
                        placeholder="3"
                        onChange={(val) => onChange(course.id, 'credits', val)}
                        error={res.errors.credits}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Assignment /20
                      </label>
                      <MarkInput
                        value={course.assignment}
                        max={20}
                        placeholder="0–20"
                        onChange={(val) => onChange(course.id, 'assignment', val)}
                        error={res.errors.assignment}
                        weightedLabel={
                          res.assignmentWeighted !== null ? `= ${formatScore(res.assignmentWeighted, 2)}/20` : ''
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        In-Sem 1 /40
                      </label>
                      <MarkInput
                        value={course.inSem1}
                        max={40}
                        placeholder="0–40"
                        onChange={(val) => onChange(course.id, 'inSem1', val)}
                        error={res.errors.inSem1}
                        weightedLabel={
                          res.inSem1Weighted !== null ? `→ ${formatScore(res.inSem1Weighted, 3)}/15` : '→ /15'
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        In-Sem 2 /40
                      </label>
                      <MarkInput
                        value={course.inSem2}
                        max={40}
                        placeholder="0–40"
                        onChange={(val) => onChange(course.id, 'inSem2', val)}
                        error={res.errors.inSem2}
                        weightedLabel={
                          res.inSem2Weighted !== null ? `→ ${formatScore(res.inSem2Weighted, 3)}/15` : '→ /15'
                        }
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        End-Sem /100
                      </label>
                      <MarkInput
                        value={course.endSem}
                        max={100}
                        placeholder="0–100"
                        onChange={(val) => onChange(course.id, 'endSem', val)}
                        error={res.errors.endSem}
                        weightedLabel={
                          res.endSemWeighted !== null ? `→ ${formatScore(res.endSemWeighted, 3)}/50` : '→ /50'
                        }
                      />
                    </div>
                  </div>

                  {suggestions.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 px-3 py-2 text-xs dark:border-indigo-500/20 dark:bg-indigo-500/10">
                      <span className="font-semibold text-indigo-900 dark:text-indigo-300">
                        Feasible End-Sem:
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {suggestions.map((item) => {
                          const tier = GRADE_MAP[item.grade];
                          return (
                            <button
                              key={item.grade}
                              type="button"
                              onClick={() => onOpenTarget(course)}
                              className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700"
                            >
                              <span
                                className={`inline-flex items-center rounded border px-1 text-[10px] font-bold ${tier.badgeClass}`}
                              >
                                {item.grade}
                              </span>
                              <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                                {item.alreadySecured ? 'Secured' : `≥${formatScore(item.neededOutOf100, 2)}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-xs dark:bg-slate-800/70">
                    <span className="text-slate-500 dark:text-slate-400">
                      Total:{' '}
                      <strong className="font-mono-num text-sm text-slate-900 dark:text-white">
                        {res.totalMarks !== null ? `${formatScore(res.totalMarks, 2)} / 100` : '—'}
                      </strong>
                    </span>
                    {res.gradeInfo ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-bold ${res.gradeInfo.badgeClass}`}
                      >
                        {res.gradeInfo.grade}
                        <span className="font-mono-num opacity-80">· {res.gradeInfo.points}</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">No grade yet</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
