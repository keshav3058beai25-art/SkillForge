import React from 'react';
import './ProgressBar.css';

/**
 * ProgressBar Component (Memoized with React.memo)
 *
 * Concepts Demonstrated:
 * - React.memo to prevent unnecessary re-renders when props are unchanged
 * - Accessible ARIA progressbar attributes
 * - Dynamic inline styles and conditional label rendering
 */
function ProgressBar({
  value = 0,
  showLabel = true,
  height = '8px',
  label = 'Progress',
}) {
  // Ensure value stays between 0 and 100
  const numericValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const normalizedValue = Math.min(100, Math.max(0, numericValue));

  // Determine progress color tone based on completion level
  let barColor = 'var(--primary-color, #4f46e5)';
  if (normalizedValue === 100) {
    barColor = 'var(--accent-success, #16a34a)';
  } else if (normalizedValue > 50) {
    barColor = '#0284c7';
  }

  return (
    <div className="progress-bar-wrapper">
      <div
        className="progress-track"
        style={{ height }}
        role="progressbar"
        aria-label={label}
        aria-valuenow={normalizedValue}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="progress-fill"
          style={{
            width: `${normalizedValue}%`,
            backgroundColor: barColor,
          }}
        ></div>
      </div>
      {showLabel && (
        <div className="progress-label-row">
          <span className="progress-status-text">
            {normalizedValue === 100 ? 'Completed 🎉' : 'Progress'}
          </span>
          <span className="progress-percent-text">{normalizedValue}%</span>
        </div>
      )}
    </div>
  );
}

export default React.memo(ProgressBar);
