import { GRADE_SCALE, formatScore } from '../utils/grading';
import { DonutChart, HorizontalBarChart, LineTrendChart } from './Charts';

export default function StudentAnalytics({
  activeSemesterName,
  activeSummary,
  semesterSummaries,
}) {
  const gradeCounts = {};
  for (const item of activeSummary.courseResults) {
    const g = item.result.gradeInfo?.grade;
    if (g) {
      gradeCounts[g] = (gradeCounts[g] ?? 0) + 1;
    }
  }

  const donutSegments = GRADE_SCALE.map((tier) => ({
    key: tier.grade,
    label: `${tier.grade} (${tier.points} GP)`,
    value: gradeCounts[tier.grade] ?? 0,
    color: tier.color,
  }));

  const subjectBars = activeSummary.courseResults
    .filter((item) => item.result.gradeInfo && item.result.totalMarks !== null)
    .map((item, idx) => ({
      key: item.course.id,
      label: item.course.name || `${item.course.type.toUpperCase()} #${idx + 1}`,
      sublabel: `${item.course.credits} cr`,
      value: item.result.totalMarks,
      displayValue: `${formatScore(item.result.totalMarks, 1)}`,
      color: item.result.gradeInfo.color,
      badge: (
        <span
          className={`inline-flex rounded border px-1.5 py-0.25 text-[10px] font-bold ${item.result.gradeInfo.badgeClass}`}
        >
          {item.result.gradeInfo.grade}
        </span>
      ),
    }));

  const trendPoints = semesterSummaries
    .filter((s) => s.sgpa !== null)
    .map((s) => ({
      label: s.name,
      value: s.sgpa,
    }));

  if (activeSummary.gradedCount === 0 && trendPoints.length === 0) {
    return null;
  }

  return (
    <section
      className={`grid grid-cols-1 gap-4 ${
        trendPoints.length >= 2 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
      }`}
    >
      <DonutChart
        title={`${activeSemesterName} Grade Breakdown`}
        subtitle="Distribution across graded courses"
        segments={donutSegments}
        centerValue={activeSummary.sgpa !== null ? formatScore(activeSummary.sgpa, 2) : '—'}
        centerLabel="SGPA"
        emptyText="Enter marks to see grade distribution"
      />

      <HorizontalBarChart
        title="Subject Scores (/100)"
        subtitle={`Performance in ${activeSemesterName}`}
        items={subjectBars}
        maxValue={100}
        emptyText="Enter numeric marks to compare subjects"
      />

      {trendPoints.length >= 2 && (
        <LineTrendChart
          title="SGPA Trajectory"
          subtitle="Semester-over-semester progress"
          points={trendPoints}
          maxValue={10}
        />
      )}
    </section>
  );
}
