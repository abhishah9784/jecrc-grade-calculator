export const COURSE_TYPES = {
  theory: { id: 'theory', label: 'Theory', shortLabel: 'Theory', defaultCredits: 3 },
  lab: { id: 'lab', label: 'Lab', shortLabel: 'Lab', defaultCredits: 1 },
  nptel: { id: 'nptel', label: 'NPTEL', shortLabel: 'NPTEL', defaultCredits: 2 },
};

export const COMPONENT_MAX = {
  assignment: 20,
  inSem1: 40,
  inSem2: 40,
  endSem: 100,
  labMarks: 50,
  nptelMarks: 100,
};

export const COMPONENT_WEIGHT = {
  assignment: 20,
  inSem1: 15,
  inSem2: 15,
  endSem: 50,
};

export const GRADE_SCALE = [
  {
    grade: 'O',
    min: 90,
    points: 10,
    label: 'Outstanding',
    color: '#10b981',
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  {
    grade: 'A+',
    min: 85,
    points: 9.5,
    label: 'Excellent',
    color: '#14b8a6',
    badgeClass:
      'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
  },
  {
    grade: 'A',
    min: 75,
    points: 9,
    label: 'Very Good',
    color: '#0ea5e9',
    badgeClass:
      'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  },
  {
    grade: 'B',
    min: 65,
    points: 8,
    label: 'Good',
    color: '#6366f1',
    badgeClass:
      'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
  },
  {
    grade: 'C',
    min: 55,
    points: 7,
    label: 'Average',
    color: '#f59e0b',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  {
    grade: 'D',
    min: 45,
    points: 6,
    label: 'Below Average',
    color: '#f97316',
    badgeClass:
      'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
  },
  {
    grade: 'E',
    min: 35,
    points: 5,
    label: 'Pass',
    color: '#eab308',
    badgeClass:
      'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-500/15 dark:text-yellow-300 dark:border-yellow-500/30',
  },
  {
    grade: 'F',
    min: 0,
    points: 0,
    label: 'Fail',
    color: '#f43f5e',
    badgeClass:
      'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
];

export const GRADE_MAP = Object.fromEntries(GRADE_SCALE.map((g) => [g.grade, g]));

/**
 * Strip IEEE-754 representation artifacts (e.g. 89.99999999999999 -> 90)
 * while keeping all genuine fractional precision (e.g. 90.15, 6.375).
 */
export function cleanFloat(value) {
  return Math.round(value * 1e9) / 1e9;
}

export function formatScore(value, maxDecimals = 2) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const cleaned = cleanFloat(value);
  return Number(cleaned.toFixed(maxDecimals)).toString();
}

export function parseOptionalNumber(raw) {
  if (raw === '' || raw === null || raw === undefined) return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : NaN;
}

export function getGradeFromMarks(marks) {
  if (marks === null || marks === undefined || Number.isNaN(marks)) {
    return null;
  }
  const exact = cleanFloat(marks);
  for (const tier of GRADE_SCALE) {
    if (exact >= tier.min) {
      return tier;
    }
  }
  return GRADE_SCALE[GRADE_SCALE.length - 1];
}

export function validateMark(value, max) {
  if (value === null) return null;
  if (Number.isNaN(value)) return 'Invalid number';
  if (value < 0) return 'Min 0';
  if (value > max) return `Max ${max}`;
  return null;
}

export function calculateCourseResult(course) {
  const creditsNum = parseOptionalNumber(course.credits);
  const validCredits = creditsNum !== null && !Number.isNaN(creditsNum) && creditsNum > 0;
  const creditError =
    creditsNum !== null && (Number.isNaN(creditsNum) || creditsNum <= 0)
      ? 'Credits must be > 0'
      : null;

  if (course.type === 'lab' || course.type === 'nptel') {
    const mode = course.entryMode === 'grade' ? 'grade' : 'marks';

    if (mode === 'grade') {
      const selected = course.directGrade && GRADE_MAP[course.directGrade] ? GRADE_MAP[course.directGrade] : null;
      const hasInput = Boolean(selected);
      const earnedCreditPoints = hasInput && validCredits ? cleanFloat(creditsNum * selected.points) : null;
      return {
        hasInput,
        hasErrors: Boolean(creditError),
        errors: { credits: creditError },
        totalMarks: null,
        gradeInfo: selected,
        gradePoint: selected ? selected.points : null,
        earnedCreditPoints,
        credits: validCredits ? creditsNum : 0,
      };
    }

    const maxDirect = course.type === 'lab' ? COMPONENT_MAX.labMarks : COMPONENT_MAX.nptelMarks;
    const directNum = parseOptionalNumber(course.directMarks);
    const directError = validateMark(directNum, maxDirect);
    const hasInput = directNum !== null && !Number.isNaN(directNum);
    const totalMarks =
      hasInput && !directError
        ? cleanFloat(course.type === 'lab' ? directNum * 2 : directNum)
        : null;
    const gradeInfo = totalMarks !== null ? getGradeFromMarks(totalMarks) : null;
    const earnedCreditPoints = gradeInfo && validCredits ? cleanFloat(creditsNum * gradeInfo.points) : null;

    return {
      hasInput,
      hasErrors: Boolean(creditError || directError),
      errors: { credits: creditError, directMarks: directError },
      maxDirect,
      totalMarks,
      gradeInfo,
      gradePoint: gradeInfo ? gradeInfo.points : null,
      earnedCreditPoints,
      credits: validCredits ? creditsNum : 0,
    };
  }

  // Theory course: Assignment (20) + In-Sem 1 (40->15) + In-Sem 2 (40->15) + End-Sem (100->50)
  const assignmentNum = parseOptionalNumber(course.assignment);
  const inSem1Num = parseOptionalNumber(course.inSem1);
  const inSem2Num = parseOptionalNumber(course.inSem2);
  const endSemNum = parseOptionalNumber(course.endSem);

  const errors = {
    credits: creditError,
    assignment: validateMark(assignmentNum, COMPONENT_MAX.assignment),
    inSem1: validateMark(inSem1Num, COMPONENT_MAX.inSem1),
    inSem2: validateMark(inSem2Num, COMPONENT_MAX.inSem2),
    endSem: validateMark(endSemNum, COMPONENT_MAX.endSem),
  };

  const hasErrors = Object.values(errors).some(Boolean);
  const hasInput =
    assignmentNum !== null || inSem1Num !== null || inSem2Num !== null || endSemNum !== null;

  const assignmentWeighted = assignmentNum !== null && !errors.assignment ? cleanFloat(assignmentNum) : 0;
  const inSem1Weighted =
    inSem1Num !== null && !errors.inSem1 ? cleanFloat((inSem1Num / COMPONENT_MAX.inSem1) * COMPONENT_WEIGHT.inSem1) : 0;
  const inSem2Weighted =
    inSem2Num !== null && !errors.inSem2 ? cleanFloat((inSem2Num / COMPONENT_MAX.inSem2) * COMPONENT_WEIGHT.inSem2) : 0;
  const inSemCombined = cleanFloat(inSem1Weighted + inSem2Weighted);
  const endSemWeighted =
    endSemNum !== null && !errors.endSem ? cleanFloat((endSemNum / COMPONENT_MAX.endSem) * COMPONENT_WEIGHT.endSem) : 0;

  const totalMarks = hasInput && !hasErrors
    ? cleanFloat(assignmentWeighted + inSemCombined + endSemWeighted)
    : null;
  const gradeInfo = totalMarks !== null ? getGradeFromMarks(totalMarks) : null;
  const earnedCreditPoints = gradeInfo && validCredits ? cleanFloat(creditsNum * gradeInfo.points) : null;

  return {
    hasInput,
    hasErrors,
    errors,
    assignmentWeighted: assignmentNum !== null && !errors.assignment ? assignmentWeighted : null,
    inSem1Weighted: inSem1Num !== null && !errors.inSem1 ? inSem1Weighted : null,
    inSem2Weighted: inSem2Num !== null && !errors.inSem2 ? inSem2Weighted : null,
    inSemCombined: inSem1Num !== null || inSem2Num !== null ? inSemCombined : null,
    endSemWeighted: endSemNum !== null && !errors.endSem ? endSemWeighted : null,
    totalMarks,
    gradeInfo,
    gradePoint: gradeInfo ? gradeInfo.points : null,
    earnedCreditPoints,
    credits: validCredits ? creditsNum : 0,
  };
}

export function calculateSemesterSummary(courses) {
  let totalCredits = 0;
  let gradedCredits = 0;
  let totalCreditPoints = 0;
  let gradedCount = 0;
  let failedCount = 0;
  let errorCount = 0;

  const courseResults = courses.map((course) => {
    const result = calculateCourseResult(course);
    if (result.credits > 0) {
      totalCredits = cleanFloat(totalCredits + result.credits);
    }
    if (result.hasErrors) {
      errorCount += 1;
    }
    if (result.gradeInfo && result.credits > 0 && !result.hasErrors) {
      gradedCredits = cleanFloat(gradedCredits + result.credits);
      totalCreditPoints = cleanFloat(totalCreditPoints + result.earnedCreditPoints);
      gradedCount += 1;
      if (result.gradeInfo.grade === 'F') {
        failedCount += 1;
      }
    }
    return { course, result };
  });

  const sgpa = gradedCredits > 0 ? cleanFloat(totalCreditPoints / gradedCredits) : null;

  return {
    courseResults,
    sgpa,
    totalCredits,
    gradedCredits,
    totalCreditPoints,
    gradedCount,
    totalCount: courses.length,
    failedCount,
    errorCount,
  };
}

export function calculateCGPA(semesters, previousRecord = { enabled: false, cgpa: '', credits: '' }) {
  let cumulativeCredits = 0;
  let cumulativeCreditPoints = 0;

  if (previousRecord?.enabled) {
    const prevCgpa = parseOptionalNumber(previousRecord.cgpa);
    const prevCredits = parseOptionalNumber(previousRecord.credits);
    if (
      prevCgpa !== null &&
      prevCredits !== null &&
      !Number.isNaN(prevCgpa) &&
      !Number.isNaN(prevCredits) &&
      prevCgpa >= 0 &&
      prevCgpa <= 10 &&
      prevCredits > 0
    ) {
      cumulativeCredits = cleanFloat(cumulativeCredits + prevCredits);
      cumulativeCreditPoints = cleanFloat(cumulativeCreditPoints + prevCgpa * prevCredits);
    }
  }

  const semesterSummaries = semesters.map((sem) => {
    const summary = calculateSemesterSummary(sem.courses);
    if (summary.gradedCredits > 0) {
      cumulativeCredits = cleanFloat(cumulativeCredits + summary.gradedCredits);
      cumulativeCreditPoints = cleanFloat(cumulativeCreditPoints + summary.totalCreditPoints);
    }
    return {
      id: sem.id,
      name: sem.name,
      ...summary,
    };
  });

  const cgpa = cumulativeCredits > 0 ? cleanFloat(cumulativeCreditPoints / cumulativeCredits) : null;

  return {
    cgpa,
    cumulativeCredits,
    cumulativeCreditPoints,
    semesterSummaries,
  };
}

export function getFeasibleEndSemSuggestions(course, maxCount = 2) {
  if (course.type !== 'theory') return [];
  const a = parseOptionalNumber(course.assignment);
  const i1 = parseOptionalNumber(course.inSem1);
  const i2 = parseOptionalNumber(course.inSem2);

  if (a === null && i1 === null && i2 === null) return [];
  if (
    validateMark(a, COMPONENT_MAX.assignment) ||
    validateMark(i1, COMPONENT_MAX.inSem1) ||
    validateMark(i2, COMPONENT_MAX.inSem2)
  ) {
    return [];
  }

  // Require at least one In-Sem mark or Assignment to estimate feasible pace
  const targets = getEndSemTargetBreakdown(course).filter((t) => t.achievable);
  if (targets.length === 0) return [];

  let pacePct;
  if (i1 !== null && i2 !== null) {
    pacePct = ((i1 + i2) / (COMPONENT_MAX.inSem1 + COMPONENT_MAX.inSem2)) * 100;
  } else if (i1 !== null) {
    pacePct = (i1 / COMPONENT_MAX.inSem1) * 100;
  } else if (i2 !== null) {
    pacePct = (i2 / COMPONENT_MAX.inSem2) * 100;
  } else {
    pacePct = (a / COMPONENT_MAX.assignment) * 100;
  }

  const realisticCap = Math.min(100, cleanFloat(pacePct + 15));
  const feasible = targets.filter((t) => t.neededOutOf100 <= realisticCap);

  if (feasible.length > 0) {
    return feasible.slice(0, maxCount);
  }

  // If even the lowest passing grade exceeds realisticCap, return the lowest achievable grade
  return [targets[targets.length - 1]];
}

export function getEndSemTargetBreakdown(course) {
  if (course.type !== 'theory') return [];
  const a = parseOptionalNumber(course.assignment);
  const i1 = parseOptionalNumber(course.inSem1);
  const i2 = parseOptionalNumber(course.inSem2);
  if (
    validateMark(a, COMPONENT_MAX.assignment) ||
    validateMark(i1, COMPONENT_MAX.inSem1) ||
    validateMark(i2, COMPONENT_MAX.inSem2)
  ) {
    return [];
  }
  const internalMarks =
    (a ?? 0) +
    ((i1 ?? 0) / COMPONENT_MAX.inSem1) * COMPONENT_WEIGHT.inSem1 +
    ((i2 ?? 0) / COMPONENT_MAX.inSem2) * COMPONENT_WEIGHT.inSem2;

  return GRADE_SCALE.filter((tier) => tier.grade !== 'F').map((tier) => {
    const neededWeighted = cleanFloat(tier.min - internalMarks);
    const neededOutOf100 = cleanFloat(neededWeighted * 2);
    return {
      grade: tier.grade,
      points: tier.points,
      minTotal: tier.min,
      neededOutOf100: Math.max(0, neededOutOf100),
      achievable: neededOutOf100 <= 100,
      alreadySecured: neededOutOf100 <= 0,
    };
  });
}
