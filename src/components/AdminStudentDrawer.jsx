import { Award, BookOpen, Clock, Mail, Trash2, User, X } from 'lucide-react';
import { useState } from 'react';
import { ADMIN_EMAIL } from '../lib/supabase';
import { calculateCourseResult, formatScore } from '../utils/grading';
import { LineTrendChart } from './Charts';

function formatTimestamp(iso) {
  if (!iso) return 'Never';
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export default function AdminStudentDrawer({ student, onClose, onDeleteAccount }) {
  const [selectedSemIndex, setSelectedSemIndex] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!student) return null;

  const semesters = student.cgpaResult.semesterSummaries;
  const activeSem = semesters[selectedSemIndex] ?? semesters[0];
  const isProtectedAdmin =
    (student.profile.email ?? '').trim().toLowerCase() === ADMIN_EMAIL;

  const trendPoints = semesters
    .filter((s) => s.sgpa !== null)
    .map((s) => ({ label: s.name, value: s.sgpa }));

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteAccount(student.profile.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl dark:border-l dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
              {(student.profile.full_name || student.profile.email || 'S')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {student.profile.full_name || 'Unnamed Student'}
                </h2>
                {student.isOnline ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Online Now
                  </span>
                ) : (
                  <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    Offline
                  </span>
                )}
                {student.profile.role === 'admin' && (
                  <span className="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300">
                    Admin
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {student.profile.email}
                </span>
                {student.profile.roll_no && (
                  <span className="inline-flex items-center gap-1 font-mono-num font-semibold text-slate-700 dark:text-slate-200">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    {student.profile.roll_no}
                  </span>
                )}
                {student.profile.branch && <span>{student.profile.branch}</span>}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close student details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                <Award className="h-3.5 w-3.5" />
                Overall CGPA
              </div>
              <div className="mt-1 font-mono-num text-2xl font-extrabold text-indigo-950 dark:text-white">
                {student.cgpaResult.cgpa !== null ? formatScore(student.cgpaResult.cgpa, 2) : '—'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <BookOpen className="h-3.5 w-3.5" />
                Total Credits
              </div>
              <div className="mt-1 font-mono-num text-2xl font-extrabold text-slate-900 dark:text-white">
                {formatScore(student.cgpaResult.cumulativeCredits, 2)}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Semesters
              </div>
              <div className="mt-1 font-mono-num text-2xl font-extrabold text-slate-900 dark:text-white">
                {student.semesters.length}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                Last Login
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                {formatTimestamp(student.profile.last_login_at)}
              </div>
            </div>
          </div>

          {student.profile.previous_enabled && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <strong>Prior Academic Record Included:</strong> Previous CGPA{' '}
              <span className="font-mono-num font-bold">
                {student.profile.previous_cgpa ?? '—'}
              </span>{' '}
              across{' '}
              <span className="font-mono-num font-bold">
                {student.profile.previous_credits ?? '—'}
              </span>{' '}
              completed credits.
            </div>
          )}

          {trendPoints.length >= 2 && (
            <LineTrendChart
              title="Student SGPA Trajectory"
              subtitle="Performance across recorded semesters"
              points={trendPoints}
              maxValue={10}
            />
          )}

          {/* Semester Tabs */}
          {semesters.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              This student has not created any semesters yet.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {semesters.map((sem, idx) => {
                  const isActive = idx === selectedSemIndex;
                  return (
                    <button
                      key={sem.id}
                      type="button"
                      onClick={() => setSelectedSemIndex(idx)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        isActive
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span>{sem.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono-num font-bold ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {sem.sgpa !== null ? formatScore(sem.sgpa, 2) : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeSem && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {activeSem.name} Breakdown
                    </span>
                    <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300">
                      <span>
                        SGPA:{' '}
                        <strong className="font-mono-num text-slate-900 dark:text-white">
                          {activeSem.sgpa !== null ? formatScore(activeSem.sgpa, 2) : '—'}
                        </strong>
                      </span>
                      <span>
                        Graded Credits:{' '}
                        <strong className="font-mono-num text-slate-900 dark:text-white">
                          {formatScore(activeSem.gradedCredits, 2)}
                        </strong>
                      </span>
                      <span>
                        Points:{' '}
                        <strong className="font-mono-num text-slate-900 dark:text-white">
                          {formatScore(activeSem.totalCreditPoints, 2)}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {activeSem.courseResults.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      No courses entered in {activeSem.name}.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-100 bg-slate-50/70 font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                          <tr>
                            <th className="px-4 py-2.5">Subject</th>
                            <th className="px-2 py-2.5 text-center">Type</th>
                            <th className="px-2 py-2.5 text-center">Cr</th>
                            <th className="px-2 py-2.5 text-center">Marks Detail</th>
                            <th className="px-2 py-2.5 text-center">Total (/100)</th>
                            <th className="px-4 py-2.5 text-right">Grade</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {activeSem.courseResults.map(({ course }) => {
                            const res = calculateCourseResult(course);

                            return (
                              <tr key={course.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                                <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                                  {course.name || 'Untitled Course'}
                                </td>
                                <td className="px-2 py-2.5 text-center">
                                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    {course.type}
                                  </span>
                                </td>
                                <td className="px-2 py-2.5 text-center font-mono-num text-slate-700 dark:text-slate-300">
                                  {course.credits}
                                </td>
                                <td className="px-2 py-2.5">
                                  {course.type === 'theory' ? (
                                    <div className="flex flex-wrap items-center justify-center gap-1 font-mono-num text-[10px]">
                                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        A: {course.assignment || '—'}
                                      </span>
                                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        I1: {course.inSem1 || '—'}
                                      </span>
                                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        I2: {course.inSem2 || '—'}
                                      </span>
                                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        E: {course.endSem || '—'}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="text-center font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                                      {course.entryMode === 'grade'
                                        ? 'Direct grade'
                                        : course.type === 'lab'
                                          ? `${course.directMarks || '—'} / 50 (×2)`
                                          : `${course.directMarks || '—'} / 100`}
                                    </div>
                                  )}
                                </td>
                                <td className="px-2 py-2.5 text-center font-mono-num font-bold text-slate-900 dark:text-white">
                                  {res.totalMarks !== null ? formatScore(res.totalMarks, 2) : '—'}
                                </td>
                                <td className="px-4 py-2.5 text-right">
                                  {res.gradeInfo ? (
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-bold ${res.gradeInfo.badgeClass}`}
                                    >
                                      {res.gradeInfo.grade}
                                      <span className="font-mono-num opacity-80">
                                        · {res.gradeInfo.points}
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 dark:text-slate-600">—</span>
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
              )}
            </div>
          )}

          {/* Danger Zone: Remove Test/Duplicate Student Profile */}
          {!isProtectedAdmin && onDeleteAccount && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200/80 bg-rose-50/50 px-4 py-3 dark:border-rose-500/25 dark:bg-rose-500/10">
              <div className="text-xs text-rose-800 dark:text-rose-200">
                <strong>Remove Account Record:</strong> Deletes this student&apos;s saved semesters and courses.
              </div>
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleConfirmDelete}
                    className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                  >
                    {deleting ? 'Removing...' : 'Confirm Remove'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Record
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
