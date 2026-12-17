import { Loader2 } from 'lucide-react';
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AuthPage from './components/AuthPage';
import EndSemTargetModal from './components/EndSemTargetModal';
import GradeScaleModal from './components/GradeScaleModal';
import LabNptelTable from './components/LabNptelTable';
import ProfileModal from './components/ProfileModal';
import SemesterTabs from './components/SemesterTabs';
import StudentAnalytics from './components/StudentAnalytics';
import StudentNavbar from './components/StudentNavbar';
import SummaryHeader from './components/SummaryHeader';
import TheoryTable from './components/TheoryTable';
import { useTheme } from './lib/theme';

const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
import {
  clearSemesterCourses,
  createCourseRow,
  createCourseRowsBulk,
  createSemesterRow,
  deleteCourseRow,
  deleteSemesterRow,
  ensureUserProfile,
  fetchUserAcademicData,
  renameSemesterRow,
  replaceAllSemestersWithSample,
  touchLastSeen,
  updateCourseRow,
  updateUserProfile,
} from './lib/calculatorDb';
import { isAdminEmail, supabase } from './lib/supabase';
import { calculateCGPA } from './utils/grading';
import { validateEnrollmentNo } from './utils/validation';

function makeStarterCourse(type = 'theory', overrides = {}) {
  const defaultCredits = type === 'theory' ? '3' : type === 'lab' ? '1' : '2';
  return {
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

function getStarterCourseTemplates() {
  return [
    makeStarterCourse('theory'),
    makeStarterCourse('theory'),
    makeStarterCourse('theory'),
    makeStarterCourse('lab'),
    makeStarterCourse('nptel'),
  ];
}

function getSampleSemestersData() {
  return [
    {
      name: 'Current Sem',
      courses: [
        makeStarterCourse('theory', {
          name: 'Design & Analysis of Algorithms',
          credits: '4',
          assignment: '18',
          inSem1: '35',
          inSem2: '38',
          endSem: '89.55',
        }),
        makeStarterCourse('theory', {
          name: 'Operating Systems',
          credits: '3',
          assignment: '17',
          inSem1: '32',
          inSem2: '34',
          endSem: '84',
        }),
        makeStarterCourse('theory', {
          name: 'Database Management Systems',
          credits: '3',
          assignment: '19',
          inSem1: '36',
          inSem2: '34',
          endSem: '86',
        }),
        makeStarterCourse('theory', {
          name: 'Computer Networks',
          credits: '3',
          assignment: '18',
          inSem1: '30',
          inSem2: '25',
          endSem: '',
        }),
        makeStarterCourse('lab', {
          name: 'DAA & OS Lab',
          credits: '1.5',
          entryMode: 'marks',
          directMarks: '45',
        }),
        makeStarterCourse('nptel', {
          name: 'NPTEL Cloud Computing',
          credits: '2',
          entryMode: 'marks',
          directMarks: '88',
        }),
      ],
    },
    {
      name: 'Next Sem Plan',
      courses: [
        makeStarterCourse('theory', {
          name: 'Machine Learning',
          credits: '4',
          assignment: '18',
          inSem1: '34',
          inSem2: '36',
          endSem: '82',
        }),
        makeStarterCourse('lab', {
          name: 'ML Lab',
          credits: '1',
          entryMode: 'marks',
          directMarks: '46',
        }),
      ],
    },
  ];
}

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [profile, setProfile] = useState(null);
  const [semesters, setSemesters] = useState([]);
  const [activeSemesterId, setActiveSemesterId] = useState(null);
  const [previousRecord, setPreviousRecord] = useState({
    enabled: false,
    cgpa: '',
    credits: '',
  });

  const [activeView, setActiveView] = useState('student'); // 'student' | 'admin'
  const [syncStatus, setSyncStatus] = useState('saved'); // 'saved' | 'saving' | 'error'
  const [onlineUserIds, setOnlineUserIds] = useState(() => new Set());

  const [scaleOpen, setScaleOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [targetCourseId, setTargetCourseId] = useState(null);

  const courseTimersRef = useRef(new Map());
  const pendingCoursesRef = useRef(new Map());
  const prevRecordTimerRef = useRef(null);
  const pendingPrevRecordRef = useRef(null);
  const loadedUserIdRef = useRef(null);
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);

  const loadWorkspaceForUser = useCallback(async (user) => {
    setDataLoading(true);
    setLoadError('');
    try {
      const userProfile = await ensureUserProfile(user);
      let userSemesters = await fetchUserAcademicData(user.id);

      if (userSemesters.length === 1 && userSemesters[0].courses.length === 0) {
        const seeded = await createCourseRowsBulk(
          user.id,
          userSemesters[0].id,
          getStarterCourseTemplates()
        );
        userSemesters = [{ ...userSemesters[0], courses: seeded }];
      }

      setProfile(userProfile);
      setSemesters(userSemesters);
      setActiveSemesterId((prev) =>
        prev && userSemesters.some((s) => s.id === prev) ? prev : userSemesters[0]?.id ?? null
      );
      setPreviousRecord({
        enabled: Boolean(userProfile.previous_enabled),
        cgpa:
          userProfile.previous_cgpa !== null && userProfile.previous_cgpa !== undefined
            ? String(userProfile.previous_cgpa)
            : '',
        credits:
          userProfile.previous_credits !== null && userProfile.previous_credits !== undefined
            ? String(userProfile.previous_credits)
            : '',
      });
      setSyncStatus('saved');
    } catch (err) {
      setLoadError(err?.message || 'Unable to load your academic data.');
      setSyncStatus('error');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setAuthReady(true);
      if (!nextSession) {
        loadedUserIdRef.current = null;
        setProfile(null);
        setSemesters([]);
        setActiveSemesterId(null);
        setActiveView('student');
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const user = session?.user;
    if (!user) return;

    if (loadedUserIdRef.current !== user.id) {
      loadedUserIdRef.current = user.id;
      loadWorkspaceForUser(user);
    }

    const presenceChannel = supabase.channel('jecrc-online-presence', {
      config: { presence: { key: user.id } },
    });

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const ids = new Set();
        for (const key of Object.keys(state)) {
          ids.add(key);
        }
        setOnlineUserIds(ids);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            user_id: user.id,
            email: user.email,
            online_at: new Date().toISOString(),
          });
        }
      });

    const heartbeat = setInterval(() => {
      touchLastSeen(user.id).catch(() => {});
    }, 60_000);

    return () => {
      clearInterval(heartbeat);
      supabase.removeChannel(presenceChannel);
    };
  }, [session?.user, loadWorkspaceForUser]);

  const flushPendingSaves = useCallback(async () => {
    const tasks = [];

    for (const [courseId, timer] of courseTimersRef.current.entries()) {
      clearTimeout(timer);
      courseTimersRef.current.delete(courseId);
    }

    if (pendingCoursesRef.current.size > 0) {
      const entries = Array.from(pendingCoursesRef.current.entries());
      pendingCoursesRef.current.clear();
      for (const [courseId, snapshot] of entries) {
        tasks.push(updateCourseRow(courseId, snapshot));
      }
    }

    if (prevRecordTimerRef.current) {
      clearTimeout(prevRecordTimerRef.current);
      prevRecordTimerRef.current = null;
    }

    if (pendingPrevRecordRef.current && session?.user) {
      const nextPrev = pendingPrevRecordRef.current;
      pendingPrevRecordRef.current = null;
      const cgpaVal =
        nextPrev.cgpa !== '' && Number.isFinite(Number(nextPrev.cgpa))
          ? Number(nextPrev.cgpa)
          : null;
      const creditsVal =
        nextPrev.credits !== '' && Number.isFinite(Number(nextPrev.credits))
          ? Number(nextPrev.credits)
          : null;
      tasks.push(
        updateUserProfile(session.user.id, {
          previous_enabled: Boolean(nextPrev.enabled),
          previous_cgpa: cgpaVal,
          previous_credits: creditsVal,
        }).then((updated) => setProfile(updated))
      );
    }

    if (tasks.length === 0) return;
    setSyncStatus('saving');
    try {
      await Promise.all(tasks);
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  }, [session]);

  useEffect(() => {
    const timers = courseTimersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      if (prevRecordTimerRef.current) clearTimeout(prevRecordTimerRef.current);
    };
  }, []);

  const cgpaResult = useMemo(
    () => calculateCGPA(semesters, previousRecord),
    [semesters, previousRecord]
  );

  const activeSemester =
    semesters.find((s) => s.id === activeSemesterId) ?? semesters[0] ?? null;

  const activeSummary = activeSemester
    ? cgpaResult.semesterSummaries.find((s) => s.id === activeSemester.id) ??
      cgpaResult.semesterSummaries[0]
    : null;

  const isAdmin = Boolean(
    profile?.role === 'admin' || isAdminEmail(session?.user?.email)
  );

  const theoryCourses = activeSemester
    ? activeSemester.courses.filter((c) => c.type === 'theory')
    : [];
  const labNptelCourses = activeSemester
    ? activeSemester.courses.filter((c) => c.type === 'lab' || c.type === 'nptel')
    : [];

  const targetCourse =
    targetCourseId && activeSemester
      ? activeSemester.courses.find((c) => c.id === targetCourseId) ?? null
      : null;

  const handleAddCourse = async (type) => {
    if (!session?.user || !activeSemester) return;
    setSyncStatus('saving');
    try {
      const template = makeStarterCourse(type);
      const created = await createCourseRow(
        session.user.id,
        activeSemester.id,
        template,
        activeSemester.courses.length
      );
      setSemesters((prev) =>
        prev.map((sem) =>
          sem.id === activeSemester.id
            ? { ...sem, courses: [...sem.courses, created] }
            : sem
        )
      );
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  const handleCourseChange = (courseId, field, value) => {
    if (!activeSemester) return;
    const baseCourse =
      pendingCoursesRef.current.get(courseId) ??
      activeSemester.courses.find((c) => c.id === courseId);
    if (!baseCourse) return;

    const updatedCourseSnapshot = { ...baseCourse, [field]: value };

    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id !== activeSemester.id) return sem;
        return {
          ...sem,
          courses: sem.courses.map((c) =>
            c.id === courseId ? updatedCourseSnapshot : c
          ),
        };
      })
    );

    setSyncStatus('saving');
    pendingCoursesRef.current.set(courseId, updatedCourseSnapshot);

    const existingTimer = courseTimersRef.current.get(courseId);
    if (existingTimer) clearTimeout(existingTimer);

    const timer = setTimeout(async () => {
      courseTimersRef.current.delete(courseId);
      const latest = pendingCoursesRef.current.get(courseId);
      pendingCoursesRef.current.delete(courseId);
      if (!latest) return;
      try {
        await updateCourseRow(courseId, latest);
        if (pendingCoursesRef.current.size === 0 && !pendingPrevRecordRef.current) {
          setSyncStatus('saved');
        }
      } catch {
        setSyncStatus('error');
      }
    }, 250);

    courseTimersRef.current.set(courseId, timer);
  };

  const handleDeleteCourse = async (courseId) => {
    if (!activeSemester) return;
    const existingTimer = courseTimersRef.current.get(courseId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      courseTimersRef.current.delete(courseId);
    }
    pendingCoursesRef.current.delete(courseId);

    const snapshot = semesters;
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === activeSemester.id
          ? { ...sem, courses: sem.courses.filter((c) => c.id !== courseId) }
          : sem
      )
    );
    setSyncStatus('saving');

    try {
      await deleteCourseRow(courseId);
      setSyncStatus('saved');
    } catch {
      setSemesters(snapshot);
      setSyncStatus('error');
    }
  };

  const handleAddSemester = async () => {
    if (!session?.user) return;
    setSyncStatus('saving');
    try {
      const createdSem = await createSemesterRow(
        session.user.id,
        `Semester ${semesters.length + 1}`,
        semesters.length
      );
      const seededCourses = await createCourseRowsBulk(
        session.user.id,
        createdSem.id,
        getStarterCourseTemplates()
      );
      const fullSem = { ...createdSem, courses: seededCourses };
      setSemesters((prev) => [...prev, fullSem]);
      setActiveSemesterId(fullSem.id);
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  const handleRenameSemester = async (id, name) => {
    setSemesters((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
    setSyncStatus('saving');
    try {
      await renameSemesterRow(id, name);
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  const handleDeleteSemester = async (id) => {
    if (semesters.length <= 1) return;
    const snapshot = semesters;
    const nextSemesters = semesters.filter((s) => s.id !== id);
    setSemesters(nextSemesters);
    if (activeSemesterId === id) {
      setActiveSemesterId(nextSemesters[0]?.id ?? null);
    }
    setSyncStatus('saving');
    try {
      await deleteSemesterRow(id);
      setSyncStatus('saved');
    } catch {
      setSemesters(snapshot);
      setSyncStatus('error');
    }
  };

  const handlePreviousRecordChange = (nextPrev) => {
    setPreviousRecord(nextPrev);
    if (!session?.user) return;
    setSyncStatus('saving');
    pendingPrevRecordRef.current = nextPrev;

    if (prevRecordTimerRef.current) clearTimeout(prevRecordTimerRef.current);
    prevRecordTimerRef.current = setTimeout(async () => {
      prevRecordTimerRef.current = null;
      const latestPrev = pendingPrevRecordRef.current;
      pendingPrevRecordRef.current = null;
      if (!latestPrev) return;
      try {
        const cgpaVal =
          latestPrev.cgpa !== '' && Number.isFinite(Number(latestPrev.cgpa))
            ? Number(latestPrev.cgpa)
            : null;
        const creditsVal =
          latestPrev.credits !== '' && Number.isFinite(Number(latestPrev.credits))
            ? Number(latestPrev.credits)
            : null;
        const updated = await updateUserProfile(session.user.id, {
          previous_enabled: Boolean(latestPrev.enabled),
          previous_cgpa: cgpaVal,
          previous_credits: creditsVal,
        });
        setProfile(updated);
        if (pendingCoursesRef.current.size === 0) {
          setSyncStatus('saved');
        }
      } catch {
        setSyncStatus('error');
      }
    }, 250);
  };

  const cancelAllPendingCourseTimers = () => {
    for (const timer of courseTimersRef.current.values()) {
      clearTimeout(timer);
    }
    courseTimersRef.current.clear();
    pendingCoursesRef.current.clear();
  };

  const handleResetCurrent = async () => {
    if (!session?.user || !activeSemester) return;
    cancelAllPendingCourseTimers();
    setSyncStatus('saving');
    try {
      await clearSemesterCourses(activeSemester.id);
      const freshCourses = await createCourseRowsBulk(
        session.user.id,
        activeSemester.id,
        getStarterCourseTemplates()
      );
      setSemesters((prev) =>
        prev.map((s) => (s.id === activeSemester.id ? { ...s, courses: freshCourses } : s))
      );
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  const handleLoadSample = async () => {
    if (!session?.user) return;
    cancelAllPendingCourseTimers();
    setSyncStatus('saving');
    try {
      const sampleSemesters = await replaceAllSemestersWithSample(
        session.user.id,
        getSampleSemestersData()
      );
      const updatedProfile = await updateUserProfile(session.user.id, {
        previous_enabled: true,
        previous_cgpa: 8.65,
        previous_credits: 44,
      });
      setProfile(updatedProfile);
      setPreviousRecord({ enabled: true, cgpa: '8.65', credits: '44' });
      setSemesters(sampleSemesters);
      setActiveSemesterId(sampleSemesters[0]?.id ?? null);
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  const handleSaveProfile = async (patch) => {
    if (!session?.user) return;
    setSyncStatus('saving');
    const updated = await updateUserProfile(session.user.id, patch);
    setProfile(updated);
    setSyncStatus('saved');
  };

  const handleChangeView = async (nextView) => {
    await flushPendingSaves();
    setActiveView(nextView);
  };

  const handleSignOut = async () => {
    await flushPendingSaves();
    setOnboardingDismissed(false);
    await supabase.auth.signOut();
  };

  const needsOnboarding = Boolean(
    profile &&
      !dataLoading &&
      (Boolean(validateEnrollmentNo(profile.roll_no)) || !profile.branch?.trim())
  );

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600 dark:text-indigo-400" />
      </div>
    );
  }

  if (!session) {
    return <AuthPage isDark={isDark} onToggleTheme={toggleTheme} />;
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-indigo-50/40 via-slate-50 to-slate-50 pb-10 transition-colors dark:from-slate-950 dark:via-slate-950 dark:to-slate-950">
      <StudentNavbar
        profile={profile}
        isAdmin={isAdmin}
        activeView={activeView}
        onChangeView={handleChangeView}
        syncStatus={syncStatus}
        onFlushSync={flushPendingSaves}
        onOpenProfile={() => setProfileOpen(true)}
        onSignOut={handleSignOut}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        {loadError && (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {loadError}
          </div>
        )}

        {activeView === 'admin' && isAdmin ? (
          <Suspense
            fallback={
              <div className="flex min-h-[40vh] items-center justify-center">
                <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-600 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <Loader2 className="h-5 w-5 animate-spin text-indigo-600 dark:text-indigo-400" />
                  <span>Loading Admin Dashboard...</span>
                </div>
              </div>
            }
          >
            <AdminDashboard onlineUserIds={onlineUserIds} />
          </Suspense>
        ) : dataLoading || !activeSemester || !activeSummary ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-600 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
              <span>Loading...</span>
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            <SummaryHeader
              activeSemesterName={activeSemester.name}
              activeSummary={activeSummary}
              cgpaResult={cgpaResult}
              previousRecord={previousRecord}
              onPreviousRecordChange={handlePreviousRecordChange}
              onOpenScale={() => setScaleOpen(true)}
              onLoadSample={handleLoadSample}
              onResetCurrent={handleResetCurrent}
              profile={profile}
            />

            <StudentAnalytics
              activeSemesterName={activeSemester.name}
              activeSummary={activeSummary}
              semesterSummaries={cgpaResult.semesterSummaries}
            />

            <SemesterTabs
              semesters={semesters}
              activeSemesterId={activeSemester.id}
              semesterSummaries={cgpaResult.semesterSummaries}
              onSelect={(id) => setActiveSemesterId(id)}
              onAdd={handleAddSemester}
              onRename={handleRenameSemester}
              onDelete={handleDeleteSemester}
            />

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
        )}
      </main>

      <GradeScaleModal open={scaleOpen} onClose={() => setScaleOpen(false)} />
      <EndSemTargetModal course={targetCourse} onClose={() => setTargetCourseId(null)} />
      <ProfileModal
        key={`${profile?.id ?? 'profile'}-${needsOnboarding ? 'onboard' : 'edit'}`}
        open={profileOpen || (needsOnboarding && !onboardingDismissed)}
        profile={profile}
        requiredOnboarding={needsOnboarding && !profileOpen}
        isAdmin={isAdmin}
        onClose={() => {
          setProfileOpen(false);
          if (needsOnboarding && isAdmin) {
            setOnboardingDismissed(true);
          }
        }}
        onSave={handleSaveProfile}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
