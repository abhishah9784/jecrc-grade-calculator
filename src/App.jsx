import { useEffect, useMemo, useState } from 'react';
import EndSemTargetModal from './components/EndSemTargetModal';
import GradeScaleModal from './components/GradeScaleModal';
import LabNptelTable from './components/LabNptelTable';
import SemesterTabs from './components/SemesterTabs';
import SummaryHeader from './components/SummaryHeader';
import TheoryTable from './components/TheoryTable';
import { calculateCGPA } from './utils/grading';

const STORAGE_KEY = 'jecrc-grade-calculator-v1';

function makeId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createCourse(type = 'theory', overrides = {}) {
  const defaultCredits = type === 'theory' ? '3' : type === 'lab' ? '1' : '2';
  return {
    id: makeId(),
    name: '',
    type,
    credits: defaultCredits,
    assignment: '',
    inSem1: '',
    inSem2: '',
    endSem: '',
    entryMode: 'marks',
    directMarks: '',
    directGrade: '',
    ...overrides,
  };
}

function createDefaultSemester(name = 'Semester 1') {
  return {
    id: makeId(),
    name,
    courses: [
      createCourse('theory', { name: '' }),
      createCourse('theory', { name: '' }),
      createCourse('theory', { name: '' }),
      createCourse('lab', { name: '' }),
      createCourse('nptel', { name: '' }),
    ],
  };
}

function createSampleState() {
  const sem1Id = makeId();
  const sem2Id = makeId();
  return {
    activeSemesterId: sem1Id,
    previousRecord: { enabled: true, cgpa: '8.65', credits: '44' },
    semesters: [
      {
        id: sem1Id,
        name: 'Current Sem',
        courses: [
          createCourse('theory', {
            name: 'Design & Analysis of Algorithms',
            credits: '4',
            assignment: '18',
            inSem1: '35',
            inSem2: '38',
            endSem: '89.55', // 18 + 13.125 + 14.25 + 44.775 = 90.15 -> O
          }),
          createCourse('theory', {
            name: 'Operating Systems',
            credits: '3',
            assignment: '17',
            inSem1: '32',
            inSem2: '34',
            endSem: '84', // 17 + 12 + 12.75 + 42 = 83.75 -> A
          }),
          createCourse('theory', {
            name: 'Database Management Systems',
            credits: '3',
            assignment: '19',
            inSem1: '36',
            inSem2: '34',
            endSem: '86', // 19 + 13.5 + 12.75 + 43 = 88.25 -> A+
          }),
          createCourse('theory', {
            name: 'Computer Networks',
            credits: '3',
            assignment: '18',
            inSem1: '30',
            inSem2: '25',
            endSem: '', // Pre-end-sem example: suggests A >= 72.75, B >= 52.75
          }),
          createCourse('lab', {
            name: 'DAA & OS Lab',
            credits: '1.5',
            entryMode: 'marks',
            directMarks: '45', // 45/50 * 2 = 90 -> O
          }),
          createCourse('nptel', {
            name: 'NPTEL Cloud Computing',
            credits: '2',
            entryMode: 'marks',
            directMarks: '88', // 88/100 -> A+
          }),
        ],
      },
      {
        id: sem2Id,
        name: 'Next Sem Plan',
        courses: [
          createCourse('theory', {
            name: 'Machine Learning',
            credits: '4',
            assignment: '18',
            inSem1: '34',
            inSem2: '36',
            endSem: '82',
          }),
          createCourse('lab', {
            name: 'ML Lab',
            credits: '1',
            entryMode: 'marks',
            directMarks: '46',
          }),
        ],
      },
    ],
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.semesters) && parsed.semesters.length > 0) {
        return {
          semesters: parsed.semesters,
          activeSemesterId:
            parsed.activeSemesterId && parsed.semesters.some((s) => s.id === parsed.activeSemesterId)
              ? parsed.activeSemesterId
              : parsed.semesters[0].id,
          previousRecord: parsed.previousRecord ?? { enabled: false, cgpa: '', credits: '' },
        };
      }
    }
  } catch {
    // Fallback to clean initial state if localStorage is unavailable or corrupted
  }
  const firstSem = createDefaultSemester('Semester 1');
  return {
    semesters: [firstSem],
    activeSemesterId: firstSem.id,
    previousRecord: { enabled: false, cgpa: '', credits: '' },
  };
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [scaleOpen, setScaleOpen] = useState(false);
  const [targetCourseId, setTargetCourseId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const cgpaResult = useMemo(
    () => calculateCGPA(state.semesters, state.previousRecord),
    [state.semesters, state.previousRecord]
  );

  const activeSemester =
    state.semesters.find((s) => s.id === state.activeSemesterId) ?? state.semesters[0];

  const activeSummary =
    cgpaResult.semesterSummaries.find((s) => s.id === activeSemester.id) ??
    cgpaResult.semesterSummaries[0];

  const theoryCourses = activeSemester.courses.filter((c) => c.type === 'theory');
  const labNptelCourses = activeSemester.courses.filter((c) => c.type === 'lab' || c.type === 'nptel');

  const targetCourse = targetCourseId
    ? activeSemester.courses.find((c) => c.id === targetCourseId) ?? null
    : null;

  const updateActiveCourses = (updater) => {
    setState((prev) => ({
      ...prev,
      semesters: prev.semesters.map((sem) =>
        sem.id === activeSemester.id ? { ...sem, courses: updater(sem.courses) } : sem
      ),
    }));
  };

  const handleAddCourse = (type) => {
    updateActiveCourses((courses) => [...courses, createCourse(type)]);
  };

  const handleCourseChange = (courseId, field, value) => {
    updateActiveCourses((courses) =>
      courses.map((c) => (c.id === courseId ? { ...c, [field]: value } : c))
    );
  };

  const handleDeleteCourse = (courseId) => {
    updateActiveCourses((courses) => courses.filter((c) => c.id !== courseId));
  };

  const handleAddSemester = () => {
    const newSem = createDefaultSemester(`Semester ${state.semesters.length + 1}`);
    setState((prev) => ({
      ...prev,
      semesters: [...prev.semesters, newSem],
      activeSemesterId: newSem.id,
    }));
  };

  const handleRenameSemester = (id, name) => {
    setState((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) => (s.id === id ? { ...s, name } : s)),
    }));
  };

  const handleDeleteSemester = (id) => {
    setState((prev) => {
      if (prev.semesters.length <= 1) return prev;
      const nextSemesters = prev.semesters.filter((s) => s.id !== id);
      const nextActive =
        prev.activeSemesterId === id ? nextSemesters[0].id : prev.activeSemesterId;
      return {
        ...prev,
        semesters: nextSemesters,
        activeSemesterId: nextActive,
      };
    });
  };

  const handleResetCurrent = () => {
    const blank = createDefaultSemester(activeSemester.name);
    setState((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) => (s.id === activeSemester.id ? { ...blank, id: s.id } : s)),
    }));
  };

  const handleLoadSample = () => {
    setState(createSampleState());
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-8">
      <div className="mx-auto max-w-7xl space-y-4 px-3.5 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <SummaryHeader
          activeSemesterName={activeSemester.name}
          activeSummary={activeSummary}
          cgpaResult={cgpaResult}
          previousRecord={state.previousRecord}
          onPreviousRecordChange={(nextPrev) =>
            setState((prev) => ({ ...prev, previousRecord: nextPrev }))
          }
          onOpenScale={() => setScaleOpen(true)}
          onLoadSample={handleLoadSample}
          onResetCurrent={handleResetCurrent}
        />

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <SemesterTabs
            semesters={state.semesters}
            activeSemesterId={activeSemester.id}
            semesterSummaries={cgpaResult.semesterSummaries}
            onSelect={(id) => setState((prev) => ({ ...prev, activeSemesterId: id }))}
            onAdd={handleAddSemester}
            onRename={handleRenameSemester}
            onDelete={handleDeleteSemester}
          />
          <p className="hidden text-[11px] text-slate-400 sm:block">
            Tip: Double-click any semester tab or click the edit icon to rename it
          </p>
        </div>

        <TheoryTable
          courses={theoryCourses}
          onAdd={() => handleAddCourse('theory')}
          onChange={handleCourseChange}
          onDelete={handleDeleteCourse}
          onOpenTarget={(course) => setTargetCourseId(course.id)}
        />

        <LabNptelTable
          courses={labNptelCourses}
          onAddLab={() => handleAddCourse('lab')}
          onAddNptel={() => handleAddCourse('nptel')}
          onChange={handleCourseChange}
          onDelete={handleDeleteCourse}
        />
      </div>

      <GradeScaleModal open={scaleOpen} onClose={() => setScaleOpen(false)} />
      <EndSemTargetModal course={targetCourse} onClose={() => setTargetCourseId(null)} />
    </div>
  );
}
