import React from 'react';
import ProgressBar from '../ProgressBar';

/**
 * DashboardStatsGrid Component (Memoized)
 * Displays key learning statistics cards.
 */
function DashboardStatsGrid({
  totalCourses = 0,
  completedCoursesCount = 0,
  overallProgress = 0,
  notesCount = 0,
  totalQuizzesTaken = 0,
  averageQuizScore = 0,
}) {
  return (
    <section
      className="dashboard-stats-grid"
      aria-label="Learning statistics"
    >
      <div className="dash-stat-card dash-card-primary">
        <div className="dash-stat-icon" aria-hidden="true">
          📚
        </div>
        <div className="dash-stat-content">
          <span className="dash-stat-label">Total Courses</span>
          <h2 className="dash-stat-value">{totalCourses}</h2>
        </div>
      </div>

      <div className="dash-stat-card dash-card-success">
        <div className="dash-stat-icon" aria-hidden="true">
          ✅
        </div>
        <div className="dash-stat-content">
          <span className="dash-stat-label">Completed Courses</span>
          <h2 className="dash-stat-value">
            {completedCoursesCount}{' '}
            <span className="dash-stat-sub">/ {totalCourses}</span>
          </h2>
        </div>
      </div>

      <div className="dash-stat-card dash-card-info">
        <div className="dash-stat-icon" aria-hidden="true">
          🎯
        </div>
        <div className="dash-stat-content">
          <span className="dash-stat-label">Overall Progress</span>
          <h2 className="dash-stat-value">{overallProgress}%</h2>
        </div>
        <div className="dash-stat-bar">
          <ProgressBar
            value={overallProgress}
            showLabel={false}
            height="8px"
            label="Overall curriculum progress"
          />
        </div>
      </div>

      <div className="dash-stat-card">
        <div className="dash-stat-icon" aria-hidden="true">
          📝
        </div>
        <div className="dash-stat-content">
          <span className="dash-stat-label">Study Notes</span>
          <h2 className="dash-stat-value">{notesCount}</h2>
        </div>
      </div>

      <div className="dash-stat-card">
        <div className="dash-stat-icon" aria-hidden="true">
          🏆
        </div>
        <div className="dash-stat-content">
          <span className="dash-stat-label">Quizzes Taken</span>
          <h2 className="dash-stat-value">
            {totalQuizzesTaken}{' '}
            <span className="dash-stat-sub">/ {totalCourses}</span>
          </h2>
        </div>
      </div>

      <div className="dash-stat-card">
        <div className="dash-stat-icon" aria-hidden="true">
          📈
        </div>
        <div className="dash-stat-content">
          <span className="dash-stat-label">Avg Quiz Score</span>
          <h2 className="dash-stat-value">
            {totalQuizzesTaken > 0 ? `${averageQuizScore}%` : 'N/A'}
          </h2>
        </div>
      </div>
    </section>
  );
}

export default React.memo(DashboardStatsGrid);
