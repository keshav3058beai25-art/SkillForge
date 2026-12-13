import React from 'react';
import './Pagination.css';

/**
 * Pagination Component
 * Reusable page navigation controls.
 */
function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems = 0,
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <nav className="sf-pagination" aria-label="Pagination">
      <button
        type="button"
        className="sf-page-btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
      >
        ← Prev
      </button>

      <div className="sf-page-numbers">
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            className={`sf-page-num ${page === currentPage ? 'active' : ''}`}
            onClick={() => onPageChange(page)}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="sf-page-btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
      >
        Next →
      </button>

      {totalItems > 0 && (
        <span className="sf-page-info">
          Page {currentPage} of {totalPages} ({totalItems} items)
        </span>
      )}
    </nav>
  );
}

export default React.memo(Pagination);
