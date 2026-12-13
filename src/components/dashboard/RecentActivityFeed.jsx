import React from 'react';
import { Link } from 'react-router-dom';

/**
 * RecentActivityFeed Component (Memoized)
 * Displays recent completed lessons, quiz attempts, and saved notes.
 */
function RecentActivityFeed({ activities = [] }) {
  return (
    <section
      className="dash-widget-card"
      aria-labelledby="recent-activity-heading"
    >
      <div className="dash-widget-header">
        <div>
          <h3 id="recent-activity-heading" className="section-subheading">
            Recent Learning Activities
          </h3>
          <p className="dash-section-hint">
            Your latest lessons, quizzes, and study notes.
          </p>
        </div>
      </div>

      {activities.length === 0 ? (
        <div className="dash-empty-box">
          <p>No learning activity recorded yet. Start a course or take a quiz!</p>
          <Link to="/courses" className="table-action-link">
            Explore Courses →
          </Link>
        </div>
      ) : (
        <ul className="activity-feed-list">
          {activities.map((item) => (
            <li key={item.id} className="activity-feed-item">
              <span className="activity-icon" aria-hidden="true">
                {item.icon}
              </span>
              <div className="activity-body">
                <Link to={item.link} className="activity-title">
                  {item.title}
                </Link>
                <span className="activity-subtitle">{item.subtitle}</span>
              </div>
              <span className="activity-badge">{item.badge}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default React.memo(RecentActivityFeed);
