import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { coursesData } from '../data/coursesData';
import { env } from '../utils/env';
import {
  buildCourseProgressList,
  calculateQuizSummary,
  buildRecentActivities,
  buildWeeklyProgressData,
} from '../utils/dashboardUtils';
import ProgressBar from '../components/ProgressBar';
import DashboardWelcome from '../components/dashboard/DashboardWelcome';
import DashboardStatsGrid from '../components/dashboard/DashboardStatsGrid';
import CourseProgressCards from '../components/dashboard/CourseProgressCards';
import WeeklyProgressChart from '../components/dashboard/WeeklyProgressChart';
import RecentActivityFeed from '../components/dashboard/RecentActivityFeed';
import QuizPerformanceSummary from '../components/dashboard/QuizPerformanceSummary';
import QuickNavigation from '../components/dashboard/QuickNavigation';
import './Dashboard.css';
import '../components/dashboard/DashboardWidgets.css';

/**
 * Dashboard Page Component
 *
 * Composes the tested, memoized Dashboard Component Set:
 * 1. DashboardWelcome - Personalized student welcome section
 * 2. DashboardStatsGrid - Key learning statistics
 * 3. CourseProgressCards - Interactive course progress cards with filters
 * 4. WeeklyProgressChart - Weekly study visualization
 * 5. RecentActivityFeed - Recent learning activities
 * 6. QuizPerformanceSummary - Quiz performance & mastery summary
 * 7. Course Progress Breakdown Table - Detailed tabular view
 * 8. QuickNavigation - Fast navigation to Courses, Quizzes, Notes, Progress
 */
function Dashboard() {
  const {
    completedLessons,
    quizScores,
    notes,
    enrolledCourses,
    totalCourses,
    totalLessons,
    completedCoursesCount,
    overallProgress,
    notesCount,
    enrolledCount,
  } = useApp();

  const quizSummary = useMemo(
    () => calculateQuizSummary(quizScores),
    [quizScores]
  );

  const courseProgress = useMemo(
    () =>
      buildCourseProgressList(
        coursesData,
        completedLessons,
        enrolledCourses,
        quizScores
      ),
    [completedLessons, enrolledCourses, quizScores]
  );

  const recentActivities = useMemo(
    () =>
      buildRecentActivities(coursesData, completedLessons, quizScores, notes, 6),
    [completedLessons, quizScores, notes]
  );

  const weeklyData = useMemo(
    () => buildWeeklyProgressData(completedLessons, quizScores, notes),
    [completedLessons, quizScores, notes]
  );

  return (
    <div className="dashboard-page page-container">
      {/* 1. Student Welcome Section */}
      <DashboardWelcome
        studentName={env.studentName}
        overallProgress={overallProgress}
        enrolledCount={enrolledCount}
        completedLessonsCount={completedLessons.length}
        totalLessons={totalLessons}
      />

      {/* 2. Learning Statistics */}
      <DashboardStatsGrid
        totalCourses={totalCourses}
        completedCoursesCount={completedCoursesCount}
        overallProgress={overallProgress}
        notesCount={notesCount}
        totalQuizzesTaken={quizSummary.totalQuizzesTaken}
        averageQuizScore={quizSummary.averageQuizScore}
      />

      {/* 3. Course Progress Cards */}
      <CourseProgressCards courseProgress={courseProgress} />

      {/* 4 & 5. Weekly Learning Progress + Recent Learning Activities */}
      <div className="dash-analytics-row">
        <WeeklyProgressChart weeklyData={weeklyData} />
        <RecentActivityFeed activities={recentActivities} />
      </div>

      {/* 6. Quiz Performance Summary */}
      <QuizPerformanceSummary quizSummary={quizSummary} />

      {/* Detailed Course Progress Breakdown Table */}
      <section
        className="dashboard-breakdown"
        aria-labelledby="breakdown-table-heading"
      >
        <h3 id="breakdown-table-heading" className="section-subheading">
          Course Progress Breakdown
        </h3>
        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Category</th>
                <th>Lessons</th>
                <th>Progress</th>
                <th>Quiz Score</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {courseProgress.map((cp) => (
                <tr key={cp.id}>
                  <td className="table-course-name">{cp.title}</td>
                  <td>
                    <span className="table-category-pill">{cp.category}</span>
                  </td>
                  <td>
                    {cp.completedLessons} / {cp.totalLessons}
                  </td>
                  <td className="table-progress-cell">
                    <ProgressBar
                      value={cp.percentage}
                      showLabel={false}
                      height="6px"
                      label={`${cp.title} completion`}
                    />
                    <span className="table-progress-text">{cp.percentage}%</span>
                  </td>
                  <td>{cp.quizScore}</td>
                  <td>
                    <Link
                      to={`/courses/${cp.id}`}
                      className="table-action-link"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 7. Quick Navigation */}
      <QuickNavigation />
    </div>
  );
}

export default Dashboard;
