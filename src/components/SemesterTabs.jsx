import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { formatScore } from '../utils/grading';

export default function SemesterTabs({
  semesters,
  activeSemesterId,
  semesterSummaries,
  onSelect,
  onAdd,
  onRename,
  onDelete,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState('');

  const startRename = (sem) => {
    setEditingId(sem.id);
    setDraftName(sem.name);
  };

  const commitRename = (id) => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onRename(id, trimmed);
    }
    setEditingId(null);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {semesters.map((sem) => {
        const isActive = sem.id === activeSemesterId;
        const summary = semesterSummaries.find((s) => s.id === sem.id);
        const isEditing = editingId === sem.id;

        return (
          <div
            key={sem.id}
            className={`group flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition ${
              isActive
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800'
            }`}
          >
            {isEditing ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename(sem.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  onBlur={() => commitRename(sem.id)}
                  autoFocus
                  className="w-28 rounded-md bg-white px-2 py-0.5 text-base font-medium text-slate-900 outline-none ring-2 ring-indigo-300 dark:bg-slate-800 dark:text-white sm:text-xs"
                />
                <button
                  type="button"
                  onClick={() => commitRename(sem.id)}
                  className="rounded p-1 hover:bg-white/20"
                  aria-label="Save semester name"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onSelect(sem.id)}
                onDoubleClick={() => startRename(sem)}
                title="Click to switch, double-click to rename"
                className="flex items-center gap-2 font-semibold whitespace-nowrap"
              >
                <span>{sem.name}</span>
                {summary?.sgpa !== null && summary?.sgpa !== undefined && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono-num text-[11px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {formatScore(summary.sgpa, 2)}
                  </span>
                )}
              </button>
            )}

            {isActive && !isEditing && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startRename(sem);
                }}
                className="rounded p-1 text-white/80 transition hover:bg-white/20 hover:text-white sm:opacity-75 sm:hover:opacity-100"
                aria-label={`Rename ${sem.name}`}
                title="Rename semester"
              >
                <Pencil className="h-3 w-3" />
              </button>
            )}

            {semesters.length > 1 && !isEditing && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(sem.id);
                }}
                className={`rounded p-1 transition ${
                  isActive
                    ? 'text-white/80 hover:bg-white/20 hover:text-white'
                    : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-300'
                }`}
                aria-label={`Delete ${sem.name}`}
                title="Delete semester"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={onAdd}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white/70 px-3 py-2 text-sm font-semibold whitespace-nowrap text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
      >
        <Plus className="h-4 w-4" />
        Add Semester
      </button>
    </div>
  );
}
