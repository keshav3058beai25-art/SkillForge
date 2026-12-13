import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getCategories } from '../data/coursesData';
import { fetchCourses } from '../data/fetchCourses';
import { useApp } from '../context/AppContext';
import { useDebounce } from '../hooks/useDebounce';
import CourseCard from '../components/CourseCard';
import Pagination from '../components/ui/Pagination';
import './Courses.css';

/**
 * Courses Page Component
 *
 * Concepts Demonstrated:
 * 1. useContext via useApp() hook to read completedLessons from global state
 * 2. Asynchronous data loading with loading, success, error, and retry states
 * 3. useState hook for search term, category filter, and async state
 * 4. useEffect hook to trigger async fetch on component mount
 * 5. Array filter() and includes() methods for searching courses
 * 6. Controlled input component (value and onChange)
 * 7. Conditional rendering (loading spinner, error message, results, empty state)
 * 8. Rendering lists with Array.map() and unique key props
 *
 * Async Loading Pattern:
 * - fetchCourses() returns a Promise that simulates a network delay
 * - While loading: a spinner is shown
 * - On success: courses are rendered
 * - On error: an error message + Retry button is shown
 * - This exact pattern works with real APIs (fetch/axios) in production
 */
function Courses() {
  // Read completedLessons from global context (instead of props)
  const { completedLessons } = useApp();

  // State for search query, category filter, sorting, and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 250);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [pageSize, setPageSize] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Async loading states
  const [courses, setCourses] = useState([]);       // Loaded course data
  const [isLoading, setIsLoading] = useState(true);  // Loading indicator
  const [error, setError] = useState(null);           // Error message

  // Get unique list of categories from static dataset (for filter buttons)
  const categories = getCategories();

  /**
   * loadCourses - Async function that fetches courses using a Promise
   * Demonstrates: async/await, try/catch, loading/error state management
   */
  const loadCourses = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // fetchCourses() returns a Promise that resolves after a simulated delay
      const data = await fetchCourses();
      setCourses(data);
    } catch (err) {
      // If the Promise rejects, set the error message
      setError(err.message || 'Something went wrong while loading courses.');
    } finally {
      // Always turn off loading spinner
      setIsLoading(false);
    }
  }, []);

  // useEffect runs once on mount
  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  // Memoized filtering + sorting of courses
  const filteredCourses = useMemo(() => {
    const query = debouncedSearch.toLowerCase();
    const filtered = courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === 'All' || course.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    const sorted = [...filtered];
    if (sortBy === 'title-asc') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'title-desc') {
      sorted.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortBy === 'lessons-desc') {
      sorted.sort((a, b) => (b.lessons?.length || 0) - (a.lessons?.length || 0));
    }
    return sorted;
  }, [courses, debouncedSearch, selectedCategory, sortBy]);

  // Reset to page 1 when filters or page size change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedCategory, sortBy, pageSize]);

  const { paginatedCourses, totalPages } = useMemo(() => {
    if (pageSize === 'all') {
      return { paginatedCourses: filteredCourses, totalPages: 1 };
    }
    const size = Number(pageSize);
    const pages = Math.max(1, Math.ceil(filteredCourses.length / size));
    const start = (currentPage - 1) * size;
    return {
      paginatedCourses: filteredCourses.slice(start, start + size),
      totalPages: pages,
    };
  }, [filteredCourses, pageSize, currentPage]);

  // Handle clearing search input
  const handleClearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  return (
    <div className="courses-page page-container">
      {/* Page Header */}
      <header className="page-header">
        <span className="page-tag">📚 Course Catalog</span>
        <h1 className="page-title">Explore Learning Tracks</h1>
        <p className="page-subtitle">
          Select a course below to view its syllabus, track completed lessons, and master core topics.
        </p>
      </header>

      {/* ============================================================
          ASYNC STATE: Loading / Error / Success
          ============================================================ */}

      {/* Loading State — shown while fetchCourses() Promise is pending */}
      {isLoading && (
        <div className="courses-loading-state">
          <div className="loading-spinner-large"></div>
          <p className="loading-text">Loading courses...</p>
        </div>
      )}

      {/* Error State — shown when fetchCourses() Promise rejects */}
      {!isLoading && error && (
        <div className="courses-error-state">
          <span className="error-icon">⚠️</span>
          <h3>Failed to Load Courses</h3>
          <p className="error-message">{error}</p>
          <button
            className="btn-retry"
            onClick={loadCourses}
            type="button"
          >
            🔄 Retry
          </button>
        </div>
      )}

      {/* Success State — shown when courses load successfully */}
      {!isLoading && !error && (
        <>
          {/* Filter and Search Controls */}
          <section className="courses-controls">
            {/* Search Bar Input */}
            <div className="search-box">
              <svg className="search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search by topic, e.g. React, JavaScript, SQL..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  className="btn-clear-search"
                  onClick={handleClearSearch}
                  title="Clear search"
                  type="button"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Filter Buttons */}
            <div className="category-filters">
              {categories.map((category) => (
                <button
                  key={category}
                  className={`filter-pill ${
                    selectedCategory === category ? 'filter-pill-active' : ''
                  }`}
                  onClick={() => setSelectedCategory(category)}
                  type="button"
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Sort & Page Size Controls */}
            <div className="courses-extra-controls">
              <label className="control-inline-label">
                <span>Sort:</span>
                <select
                  aria-label="Sort courses"
                  className="courses-select-control"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="default">Default Order</option>
                  <option value="title-asc">Title (A–Z)</option>
                  <option value="title-desc">Title (Z–A)</option>
                  <option value="lessons-desc">Most Lessons</option>
                </select>
              </label>

              <label className="control-inline-label">
                <span>Per page:</span>
                <select
                  aria-label="Courses per page"
                  className="courses-select-control"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="2">2</option>
                  <option value="4">4</option>
                </select>
              </label>
            </div>
          </section>

          {/* Results Count Bar */}
          <div className="results-count-bar">
            <span>
              Showing <strong>{paginatedCourses.length}</strong> of {filteredCourses.length} matching courses
            </span>
            {selectedCategory !== 'All' && (
              <span className="active-filter-indicator">
                Filtered by: <strong>{selectedCategory}</strong>
              </span>
            )}
          </div>

          {/* Courses Grid or Empty State */}
          {paginatedCourses.length > 0 ? (
            <>
              <div className="courses-grid">
                {paginatedCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    completedLessons={completedLessons}
                  />
                ))}
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                totalItems={filteredCourses.length}
              />
            </>
          ) : (
            <div className="empty-results-box">
              <span className="empty-icon">🔍</span>
              <h3>No courses found</h3>
              <p>
                No courses match your search query "{searchTerm}". Try another keyword or clear the filter.
              </p>
              <button
                className="btn-reset-filters"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                }}
                type="button"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Courses;
