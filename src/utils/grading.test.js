import { describe, expect, it } from 'vitest';
import {
  calculateCGPA,
  calculateCourseResult,
  calculateSemesterSummary,
  getEndSemTargetBreakdown,
  getFeasibleEndSemSuggestions,
  getGradeFromMarks,
} from './grading';

describe('getGradeFromMarks (exact fractional comparison)', () => {
  it('assigns exact boundaries correctly without rounding', () => {
    expect(getGradeFromMarks(90)).toMatchObject({ grade: 'O', points: 10 });
    expect(getGradeFromMarks(90.15)).toMatchObject({ grade: 'O', points: 10 });
    expect(getGradeFromMarks(89.99)).toMatchObject({ grade: 'A+', points: 9.5 });
    expect(getGradeFromMarks(85)).toMatchObject({ grade: 'A+', points: 9.5 });
    expect(getGradeFromMarks(84.95)).toMatchObject({ grade: 'A', points: 9 });
    expect(getGradeFromMarks(75)).toMatchObject({ grade: 'A', points: 9 });
    expect(getGradeFromMarks(65)).toMatchObject({ grade: 'B', points: 8 });
    expect(getGradeFromMarks(55)).toMatchObject({ grade: 'C', points: 7 });
    expect(getGradeFromMarks(45)).toMatchObject({ grade: 'D', points: 6 });
    expect(getGradeFromMarks(35)).toMatchObject({ grade: 'E', points: 5 });
    expect(getGradeFromMarks(34.99)).toMatchObject({ grade: 'F', points: 0 });
    expect(getGradeFromMarks(0)).toMatchObject({ grade: 'F', points: 0 });
  });
});

describe('calculateCourseResult', () => {
  it('computes theory weights accurately with exact decimals', () => {
    // Assignment: 18/20 -> 18
    // In-Sem 1: 35/40 -> 13.125
    // In-Sem 2: 38/40 -> 14.25
    // End-Sem: 89.55/100 -> 44.775
    // Total = 18 + 13.125 + 14.25 + 44.775 = 90.15 -> O (10 GP)
    const res = calculateCourseResult({
      id: '1',
      name: 'Data Structures',
      type: 'theory',
      credits: 4,
      assignment: '18',
      inSem1: '35',
      inSem2: '38',
      endSem: '89.55',
    });

    expect(res.hasErrors).toBe(false);
    expect(res.assignmentWeighted).toBe(18);
    expect(res.inSem1Weighted).toBe(13.125);
    expect(res.inSem2Weighted).toBe(14.25);
    expect(res.inSemCombined).toBe(27.375);
    expect(res.endSemWeighted).toBe(44.775);
    expect(res.totalMarks).toBe(90.15);
    expect(res.gradeInfo.grade).toBe('O');
    expect(res.gradePoint).toBe(10);
    expect(res.earnedCreditPoints).toBe(40);
  });

  it('handles IEEE-754 float edge cases cleanly (e.g. 0.1 + 0.2)', () => {
    const res = calculateCourseResult({
      id: '1b',
      name: 'Math',
      type: 'theory',
      credits: 3,
      assignment: '19.1',
      inSem1: '40',
      inSem2: '40',
      endSem: '81.8', // 40.9 -> 19.1 + 15 + 15 + 40.9 = 90
    });
    expect(res.totalMarks).toBe(90);
    expect(res.gradeInfo.grade).toBe('O');
  });

  it('flags out-of-range marks as errors', () => {
    const res = calculateCourseResult({
      id: '2',
      name: 'OS',
      type: 'theory',
      credits: 3,
      assignment: '22',
      inSem1: '45',
      inSem2: '-1',
      endSem: '101',
    });

    expect(res.hasErrors).toBe(true);
    expect(res.errors.assignment).toBe('Max 20');
    expect(res.errors.inSem1).toBe('Max 40');
    expect(res.errors.inSem2).toBe('Min 0');
    expect(res.errors.endSem).toBe('Max 100');
  });

  it('calculates Lab out of 50 (doubled to 100) and NPTEL out of 100 or grade', () => {
    const labO = calculateCourseResult({
      id: '3a',
      name: 'DBMS Lab',
      type: 'lab',
      credits: 1.5,
      entryMode: 'marks',
      directMarks: '45',
      directGrade: '',
    });
    expect(labO.totalMarks).toBe(90);
    expect(labO.gradeInfo.grade).toBe('O');
    expect(labO.earnedCreditPoints).toBe(15);

    const labAPlus = calculateCourseResult({
      id: '3b',
      name: 'OS Lab',
      type: 'lab',
      credits: 1,
      entryMode: 'marks',
      directMarks: '43',
      directGrade: '',
    });
    expect(labAPlus.totalMarks).toBe(86);
    expect(labAPlus.gradeInfo.grade).toBe('A+');

    const labA = calculateCourseResult({
      id: '3c',
      name: 'CN Lab',
      type: 'lab',
      credits: 1,
      entryMode: 'marks',
      directMarks: '42',
      directGrade: '',
    });
    expect(labA.totalMarks).toBe(84);
    expect(labA.gradeInfo.grade).toBe('A');

    const labOverMax = calculateCourseResult({
      id: '3d',
      name: 'Over Lab',
      type: 'lab',
      credits: 1,
      entryMode: 'marks',
      directMarks: '55',
      directGrade: '',
    });
    expect(labOverMax.hasErrors).toBe(true);
    expect(labOverMax.errors.directMarks).toBe('Max 50');

    const nptelMarks = calculateCourseResult({
      id: '4a',
      name: 'NPTEL Cloud Computing',
      type: 'nptel',
      credits: 2,
      entryMode: 'marks',
      directMarks: '88',
      directGrade: '',
    });
    expect(nptelMarks.totalMarks).toBe(88);
    expect(nptelMarks.gradeInfo.grade).toBe('A+');
    expect(nptelMarks.earnedCreditPoints).toBe(19);

    const nptelGrade = calculateCourseResult({
      id: '4b',
      name: 'NPTEL ML',
      type: 'nptel',
      credits: 2,
      entryMode: 'grade',
      directMarks: '',
      directGrade: 'A',
    });
    expect(nptelGrade.gradeInfo.grade).toBe('A');
    expect(nptelGrade.gradePoint).toBe(9);
    expect(nptelGrade.earnedCreditPoints).toBe(18);
  });
});

describe('calculateSemesterSummary & calculateCGPA', () => {
  it('computes SGPA accurately including failed courses (0 GP) and ignores blank rows', () => {
    const summary = calculateSemesterSummary([
      { id: '1', type: 'theory', credits: 4, assignment: '20', inSem1: '40', inSem2: '40', endSem: '80' }, // 90 -> O (10) => 40
      { id: '2', type: 'lab', credits: 2, entryMode: 'grade', directGrade: 'B' }, // 8 => 16
      { id: '3', type: 'nptel', credits: 2, entryMode: 'marks', directMarks: '30' }, // F (0) => 0
      { id: '4', type: 'theory', credits: 3, assignment: '', inSem1: '', inSem2: '', endSem: '' }, // blank, not yet graded
    ]);

    expect(summary.totalCredits).toBe(11);
    expect(summary.gradedCredits).toBe(8);
    expect(summary.totalCreditPoints).toBe(56);
    expect(summary.sgpa).toBe(7);
    expect(summary.failedCount).toBe(1);
    expect(summary.gradedCount).toBe(3);
  });

  it('combines previous CGPA + credits with multiple semesters', () => {
    const cgpaResult = calculateCGPA(
      [
        {
          id: 'sem-3',
          name: 'Semester 3',
          courses: [
            { id: 'c1', type: 'lab', credits: 4, entryMode: 'grade', directGrade: 'O' }, // 40
          ],
        },
        {
          id: 'sem-4',
          name: 'Semester 4',
          courses: [
            { id: 'c2', type: 'lab', credits: 6, entryMode: 'grade', directGrade: 'A' }, // 54
          ],
        },
      ],
      { enabled: true, cgpa: '8.5', credits: '40' } // 340
    );

    // Total credit points = 340 + 40 + 54 = 434
    // Total credits = 40 + 4 + 6 = 50
    // CGPA = 434 / 50 = 8.68
    expect(cgpaResult.cumulativeCredits).toBe(50);
    expect(cgpaResult.cumulativeCreditPoints).toBe(434);
    expect(cgpaResult.cgpa).toBe(8.68);
  });
});

describe('getEndSemTargetBreakdown & getFeasibleEndSemSuggestions', () => {
  it('computes exact end-sem marks out of 100 needed for each grade', () => {
    // Internal = 18 + (32/40)*15 + (32/40)*15 = 18 + 12 + 12 = 42
    // Need 90 total => 48 weighted => 96 out of 100 in end-sem
    const targets = getEndSemTargetBreakdown({
      type: 'theory',
      assignment: '18',
      inSem1: '32',
      inSem2: '32',
    });
    const oTarget = targets.find((t) => t.grade === 'O');
    expect(oTarget.neededOutOf100).toBe(96);
    expect(oTarget.achievable).toBe(true);
  });

  it('suggests feasible end-sem grades & marks based on in-sem performance', () => {
    // Assignment 18 + In-Sem 1 30 (11.25) + In-Sem 2 25 (9.375) = 38.625 internal
    // In-Sem pace = 55/80 = 68.75% => realisticCap = 83.75%
    // A+ needs 92.75 (unrealistic stretch), A needs 72.75 (feasible), B needs 52.75 (feasible)
    const suggestions = getFeasibleEndSemSuggestions({
      type: 'theory',
      assignment: '18',
      inSem1: '30',
      inSem2: '25',
    });
    expect(suggestions.map((s) => ({ grade: s.grade, needed: s.neededOutOf100 }))).toEqual([
      { grade: 'A', needed: 72.75 },
      { grade: 'B', needed: 52.75 },
    ]);
  });

  it('falls back to lowest achievable passing grade when internal pace is very low', () => {
    // Assignment 10 + In-Sem 1 8 (3) + In-Sem 2 8 (3) = 16 internal
    // Pace = 16/80 = 20% => realisticCap = 35%
    // E (35) needs (35 - 16) * 2 = 38 (> 35), so fallback returns E: 38
    const suggestions = getFeasibleEndSemSuggestions({
      type: 'theory',
      assignment: '10',
      inSem1: '8',
      inSem2: '8',
    });
    expect(suggestions.map((s) => ({ grade: s.grade, needed: s.neededOutOf100 }))).toEqual([
      { grade: 'E', needed: 38 },
    ]);
  });
});
