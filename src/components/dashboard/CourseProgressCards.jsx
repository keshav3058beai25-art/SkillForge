import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import ProgressBar from '../ProgressBar';

/**
 * CourseProgressCards Component (Memoized)
 * Interactive course progress cards with filter tabs (All, Enrolled, Completed).
 */
function CourseProgressCards({ courseProgress = [] }) {
  const [filter, setFilter] = useState('all');

  const filteredCourses = useMemo(() => {
    if (filter === 'enrolled') {
      return courseProgress.filter((c) => c.isEnrolled);
    }
    if (filter === 'completed') {
      return courseProgress.filter((c) => c.isCompleted);
    }
    return courseProgress;
  }, [courseProgress, filter]);

  return (
    <section
      className="dash-section-block"
      aria-labelledby="course-progress-heading"
    >
      <div className="dash-section-header">
        <div>
          <h3 id="course-progress-heading" className="section-subheading">
            Course Progress Cards
          </h3>
          <p className="dash-section-hint">
            Track lesson completion and quiz readiness per subject.
          </p>
        </div>

        <div className="dash-filter-pills" role="group" aria-label="Filter courses">
          {[
            { key: 'all', label: 'All' },
            { key: 'enrolled', label: 'Enrolled' },
            { key: 'completed', label: 'Completed' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`dash-filter-pill ${
                filter === tab.key ? 'active' : ''
              }`}
              onClick={() => setFilter(tab.key)}
              aria-pressed={filter === tab.key}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="dash-empty-box">
          <p>No courses match the "{filter}" filter yet.</p>
          <Link to="/courses" className="table-action-link">
            Browse Courses →
          </Link>
        </div>
      ) : (
        <div className="dash-course-cards-grid">
          {filteredCourses.map((cp) => (
            <article key={cp.id} className="dash-course-card">
              <div className="dash-course-card-top">
                <span className="table-category-pill">{cp.category}</span>
                <span className="dash-course-status">
                  {cp.isCompleted
                    ? 'Completed ✅'
                    : cp.isEnrolled
                    ? 'Enrolled'
                    : 'Not Enrolled'}
                </span>
              </div>

              <h4 className="dash-course-title">{cp.title}</h4>
              <p className="dash-course-meta">
                {cp.completedLessons} / {cp.totalLessons} lessons • Quiz:{' '}
                <strong>{cp.quizScore}</strong>
              </p>

              <ProgressBar
                value={cp.percentage}
                showLabel={true}
                height="7px"
                label={`${cp.title} progress`}
              />

              <div className="dash-course-actions">
                <Link to={`/courses/${cp.id}`} className="table-action-link">
                  View Syllabus →
                </Link>
                <Link to={`/quiz/${cp.id}`} className="rq-retake-link">
                  Take Quiz
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default React.memo(CourseProgressCards);
