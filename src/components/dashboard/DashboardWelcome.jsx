import React from 'react';
import { Link } from 'react-router-dom';

/**
 * DashboardWelcome Component (Memoized)
 * Displays a personalized student welcome banner with overall progress status.
 */
function DashboardWelcome({
  studentName = 'Student',
  overallProgress = 0,
  enrolledCount = 0,
  completedLessonsCount = 0,
  totalLessons = 0,
}) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <section
      className="dash-welcome-card"
      aria-labelledby="dashboard-welcome-heading"
    >
      <div className="dash-welcome-content">
        <span className="page-tag">📊 Learning Dashboard</span>
        <h1 id="dashboard-welcome-heading" className="dash-welcome-title">
          {getGreeting()}, {studentName}
        </h1>
        <p className="dash-welcome-subtitle">
          You have completed{' '}
          <strong>
            {completedLessonsCount} of {totalLessons}
          </strong>{' '}
          lessons across <strong>{enrolledCount}</strong> enrolled courses (
          <strong>{overallProgress}%</strong> overall mastery).
        </p>
      </div>

      <div className="dash-welcome-actions">
        <Link to="/courses" className="dash-btn-primary">
          Continue Learning →
        </Link>
        <Link to="/quiz" className="dash-btn-secondary">
          Practice Quiz
        </Link>
      </div>
    </section>
  );
}

export default React.memo(DashboardWelcome);
