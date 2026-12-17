import { GraduationCap, LogOut, User, X } from 'lucide-react';
import { useState } from 'react';
import { normalizeEnrollmentNo, validateEnrollmentNo } from '../utils/validation';

const BRANCH_OPTIONS = [
  'CSE',
  'CSE (AI & DS)',
  'CSE (Cyber Security)',
  'IT',
  'ECE',
  'EE',
  'ME',
  'CE',
  'Other',
];

export default function ProfileModal({
  open,
  profile,
  requiredOnboarding = false,
  isAdmin = false,
  onClose,
  onSave,
  onSignOut,
}) {
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [rollNo, setRollNo] = useState(profile?.roll_no ?? '');
  const [branch, setBranch] = useState(profile?.branch || '');
  const [semesterLabel, setSemesterLabel] = useState(profile?.semester_label ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const canDismiss = !requiredOnboarding || isAdmin;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    const rollError = validateEnrollmentNo(rollNo);
    if (rollError) {
      setError(rollError);
      return;
    }
    if (!branch.trim()) {
      setError('Please select your branch.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        full_name: fullName.trim(),
        roll_no: normalizeEnrollmentNo(rollNo),
        branch: branch.trim(),
        semester_label: semesterLabel.trim(),
      });
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={() => {
        if (canDismiss) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              {requiredOnboarding ? (
                <GraduationCap className="h-5 w-5" />
              ) : (
                <User className="h-4 w-4" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {requiredOnboarding ? 'Complete Your Student Profile' : 'Student Profile'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{profile?.email}</p>
            </div>
          </div>

          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800 sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Enrollment No. <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={10}
                pattern="\d{2}[A-Za-z]{4}\d{4}"
                title="2 digits + 4 letters + 4 digits (e.g. 24BCON0210)"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value.toUpperCase())}
                placeholder="24BCON0210"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-num text-base uppercase text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800 sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Current Sem <span className="text-slate-400">(optional)</span>
              </label>
              <input
                type="text"
                value={semesterLabel}
                onChange={(e) => setSemesterLabel(e.target.value)}
                placeholder="Sem 5"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800 sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Branch <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800 sm:text-sm"
            >
              <option value="">Select your branch...</option>
              {BRANCH_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {requiredOnboarding && onSignOut ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              {canDismiss && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {requiredOnboarding ? 'Skip' : 'Cancel'}
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? 'Saving...' : requiredOnboarding ? 'Save & Continue' : 'Save Profile'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
