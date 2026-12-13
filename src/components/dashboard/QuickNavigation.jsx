import React from 'react';
import { Link } from 'react-router-dom';

/**
 * QuickNavigation Component (Memoized)
 * Provides fast navigation cards to Courses, Quizzes, Notes, and Progress.
 */
function QuickNavigation() {
  const links = [
    { to: '/courses', icon: '📚', label: 'Browse Courses' },
    { to: '/quiz', icon: '🎯', label: 'Take a Quiz' },
    { to: '/notes', icon: '📝', label: 'Manage Notes' },
    { to: '/progress', icon: '📊', label: 'View Progress' },
  ];

  return (
    <section
      className="dashboard-quick-links"
      aria-labelledby="quick-nav-heading"
    >
      <h3 id="quick-nav-heading" className="section-subheading">
        Quick Navigation
      </h3>
      <div className="quick-links-grid">
        {links.map((item) => (
          <Link key={item.to} to={item.to} className="quick-link-card">
            <span className="ql-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span className="ql-text">{item.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default React.memo(QuickNavigation);
