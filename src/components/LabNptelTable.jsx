import { FlaskConical, Plus, Trash2 } from 'lucide-react';
import { GRADE_SCALE, calculateCourseResult, formatScore } from '../utils/grading';

export default function LabNptelTable({ courses, onAddLab, onAddNptel, onChange, onDelete }) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
            <FlaskConical className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Labs &amp; NPTEL Courses</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Labs are scored out of 50 (doubled to 100); NPTEL is scored out of 100 (or direct grade)
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={onAddLab}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300 dark:hover:bg-teal-500/25 sm:py-2"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Lab
          </button>
          <button
            type="button"
            onClick={onAddNptel}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25 sm:py-2"
          >
            <Plus className="h-3.5 w-3.5" />
            Add NPTEL
          </button>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No labs or NPTEL courses added. Use <strong>Add Lab</strong> or <strong>Add NPTEL</strong> above.
        </div>
      ) : (
        <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
          {courses.map((course, idx) => {
            const res = calculateCourseResult(course);
            const isNptel = course.type === 'nptel';
            const isLab = course.type === 'lab';
            const mode = course.entryMode === 'grade' ? 'grade' : 'marks';
            const maxMarks = isLab ? 50 : 100;

            return (
              <div
                key={course.id}
                className="flex flex-col gap-3 px-4 py-4 transition hover:bg-slate-50/50 dark:hover:bg-slate-800/40 lg:flex-row lg:items-center lg:gap-4 lg:py-3.5"
              >
                {/* Type Selector + Name + Mobile Delete */}
                <div className="flex flex-1 items-center gap-2">
                  <select
                    value={course.type}
                    onChange={(e) => onChange(course.id, 'type', e.target.value)}
                    aria-label="Course category"
                    className={`shrink-0 rounded-lg border px-2.5 py-2 text-xs font-bold outline-none transition sm:py-1.5 ${
                      isNptel
                        ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                        : 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300'
                    }`}
                  >
                    <option value="lab">Lab</option>
                    <option value="nptel">NPTEL</option>
                  </select>

                  <input
                    type="text"
                    value={course.name}
                    placeholder={isNptel ? `NPTEL Course ${idx + 1}` : `Lab Subject ${idx + 1}`}
                    onChange={(e) => onChange(course.id, 'name', e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-base font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800 sm:py-1.5 sm:text-sm"
                  />

                  <button
                    type="button"
                    onClick={() => onDelete(course.id)}
                    title="Remove course"
                    className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 lg:hidden"
                    aria-label="Remove course"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Controls */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 lg:flex-nowrap">
                  <div className="flex items-center justify-between gap-2 sm:justify-start">
                    <div className="flex items-center gap-2 rounded-lg border border-slate-200/70 bg-slate-50/50 px-2.5 py-1 dark:border-slate-800 dark:bg-slate-800/60 sm:border-0 sm:bg-transparent sm:p-0 dark:sm:bg-transparent">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Credits</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        min="0.5"
                        max="20"
                        value={course.credits}
                        placeholder="1"
                        onChange={(e) => onChange(course.id, 'credits', e.target.value)}
                        className={`w-16 rounded-lg border px-2 py-1.5 text-center font-mono-num text-base font-medium outline-none transition sm:text-sm ${
                          res.errors.credits
                            ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/60 dark:bg-rose-500/10 dark:text-rose-200'
                            : 'border-slate-200 bg-white text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:bg-slate-50/70 sm:focus:bg-white dark:sm:focus:bg-slate-800'
                        }`}
                      />
                    </div>

                    {/* Marks / Grade Segmented Control */}
                    <div className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950">
                      <button
                        type="button"
                        onClick={() => onChange(course.id, 'entryMode', 'marks')}
                        className={`whitespace-nowrap rounded-md px-2.5 py-1.5 transition sm:py-1 ${
                          mode === 'marks'
                            ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {isLab ? 'Marks /50' : 'Marks /100'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onChange(course.id, 'entryMode', 'grade')}
                        className={`whitespace-nowrap rounded-md px-2.5 py-1.5 transition sm:py-1 ${
                          mode === 'grade'
                            ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        Grade
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:flex-1 sm:justify-start lg:flex-none">
                    {/* Marks or Direct Grade Input */}
                    {mode === 'marks' ? (
                      <div className="flex flex-col items-start sm:items-center">
                        <input
                          type="number"
                          inputMode="decimal"
                          step="any"
                          min="0"
                          max={maxMarks}
                          value={course.directMarks}
                          placeholder={isLab ? '0–50' : '0–100'}
                          onChange={(e) => onChange(course.id, 'directMarks', e.target.value)}
                          className={`w-28 rounded-lg border px-2.5 py-2 text-center font-mono-num text-base font-medium outline-none transition sm:w-24 sm:py-1.5 sm:text-sm ${
                            res.errors.directMarks
                              ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/60 dark:bg-rose-500/10 dark:text-rose-200'
                              : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800'
                          }`}
                        />
                        {res.errors.directMarks ? (
                          <span className="mt-0.5 text-center text-[10px] font-medium text-rose-600 dark:text-rose-400">
                            {res.errors.directMarks}
                          </span>
                        ) : isLab && res.totalMarks !== null ? (
                          <span className="mt-0.5 text-center font-mono-num text-[10px] font-medium text-teal-700 dark:text-teal-400">
                            × 2 = {formatScore(res.totalMarks, 2)} / 100
                          </span>
                        ) : isLab ? (
                          <span className="mt-0.5 text-center font-mono-num text-[10px] text-slate-400 dark:text-slate-500">
                            × 2 → / 100
                          </span>
                        ) : null}
                      </div>
                    ) : (
                      <select
                        value={course.directGrade}
                        onChange={(e) => onChange(course.id, 'directGrade', e.target.value)}
                        className="w-36 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-base font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800 sm:w-34 sm:py-1.5 sm:text-sm"
                      >
                        <option value="">Select...</option>
                        {GRADE_SCALE.map((tier) => (
                          <option key={tier.grade} value={tier.grade}>
                            {tier.grade} ({tier.points} GP)
                          </option>
                        ))}
                      </select>
                    )}

                    {/* Grade Pill + Earned Credit Points + Desktop Delete */}
                    <div className="flex items-center justify-end gap-3 sm:ml-auto lg:ml-0 lg:min-w-28">
                      {res.gradeInfo ? (
                        <div className="flex flex-col items-end">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${res.gradeInfo.badgeClass}`}
                          >
                            {res.gradeInfo.grade}
                            <span className="font-mono-num opacity-80">· {res.gradeInfo.points}</span>
                          </span>
                          {res.earnedCreditPoints !== null && (
                            <span className="mt-0.5 font-mono-num text-[10px] text-slate-400 dark:text-slate-500">
                              {formatScore(res.earnedCreditPoints, 2)} pts
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 dark:text-slate-600">—</span>
                      )}

                      <button
                        type="button"
                        onClick={() => onDelete(course.id)}
                        title="Remove course"
                        className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 lg:inline-flex"
                        aria-label="Remove course"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
