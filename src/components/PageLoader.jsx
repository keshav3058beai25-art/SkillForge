import React from 'react';
import './PageLoader.css';

/**
 * PageLoader Component
 * Suspense fallback shown while lazy-loaded route chunks are fetched.
 */
function PageLoader({ message = 'Loading page...' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader-spinner" aria-hidden="true"></div>
      <p className="page-loader-text">{message}</p>
    </div>
  );
}

export default PageLoader;
