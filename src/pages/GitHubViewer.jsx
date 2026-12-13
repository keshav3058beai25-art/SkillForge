import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import Tabs from '../components/ui/Tabs';
import PageLoader from '../components/PageLoader';
import './GitHubViewer.css';

const REPOS_BATCH_SIZE = 6;

const FALLBACK_PROFILES = {
  octocat: {
    profile: {
      login: 'octocat',
      name: 'The Octocat',
      avatar_url: 'https://avatars.githubusercontent.com/u/583231?v=4',
      bio: 'GitHub mascot & open-source demo account.',
      public_repos: 8,
      followers: 15000,
      following: 9,
      location: 'San Francisco',
      company: '@github',
      html_url: 'https://github.com/octocat',
    },
    repos: [
      { id: 1, name: 'Hello-World', html_url: 'https://github.com/octocat/Hello-World', description: 'My first repository on GitHub!', language: 'JavaScript', stargazers_count: 2600, forks_count: 2100, updated_at: '2026-06-15T00:00:00Z' },
      { id: 2, name: 'Spoon-Knife', html_url: 'https://github.com/octocat/Spoon-Knife', description: 'This repo is for demonstration purposes only.', language: 'HTML', stargazers_count: 12500, forks_count: 145000, updated_at: '2026-05-20T00:00:00Z' },
      { id: 3, name: 'octocat.github.io', html_url: 'https://github.com/octocat/octocat.github.io', description: 'GitHub Pages personal site.', language: 'CSS', stargazers_count: 450, forks_count: 320, updated_at: '2026-04-10T00:00:00Z' },
      { id: 4, name: 'git-consortium', html_url: 'https://github.com/octocat/git-consortium', description: 'Collaborative Git workflow sandbox.', language: 'Shell', stargazers_count: 310, forks_count: 180, updated_at: '2026-03-01T00:00:00Z' },
      { id: 5, name: 'hello-worId', html_url: 'https://github.com/octocat/hello-worId', description: 'Starter template repository.', language: 'Python', stargazers_count: 190, forks_count: 95, updated_at: '2026-02-12T00:00:00Z' },
      { id: 6, name: 'linguist', html_url: 'https://github.com/octocat/linguist', description: 'Language Savant for repository stats.', language: 'Ruby', stargazers_count: 680, forks_count: 240, updated_at: '2026-01-18T00:00:00Z' },
      { id: 7, name: 'boysenberry-repo-1', html_url: 'https://github.com/octocat/boysenberry-repo-1', description: 'Testing repository webhooks and actions.', language: 'JavaScript', stargazers_count: 210, forks_count: 75, updated_at: '2026-01-05T00:00:00Z' },
    ],
  },
  gaearon: {
    profile: {
      login: 'gaearon',
      name: 'Dan Abramov',
      avatar_url: 'https://avatars.githubusercontent.com/u/810438?v=4',
      bio: 'Working on React and JavaScript tooling.',
      public_repos: 260,
      followers: 88000,
      following: 175,
      location: 'London',
      company: 'Bluesky',
      html_url: 'https://github.com/gaearon',
    },
    repos: [
      { id: 11, name: 'overreacted.io', html_url: 'https://github.com/gaearon/overreacted.io', description: 'Personal blog by Dan Abramov.', language: 'JavaScript', stargazers_count: 7200, forks_count: 1300, updated_at: '2026-07-01T00:00:00Z' },
      { id: 12, name: 'whatthefuck.is', html_url: 'https://github.com/gaearon/whatthefuck.is', description: 'An opinionated glossary of computer science terms.', language: 'TypeScript', stargazers_count: 4100, forks_count: 290, updated_at: '2026-06-01T00:00:00Z' },
    ],
  },
  torvalds: {
    profile: {
      login: 'torvalds',
      name: 'Linus Torvalds',
      avatar_url: 'https://avatars.githubusercontent.com/u/1024025?v=4',
      bio: 'Creator of Linux and Git.',
      public_repos: 7,
      followers: 215000,
      following: 0,
      location: 'Portland, OR',
      company: 'Linux Foundation',
      html_url: 'https://github.com/torvalds',
    },
    repos: [
      { id: 21, name: 'linux', html_url: 'https://github.com/torvalds/linux', description: 'Linux kernel source tree.', language: 'C', stargazers_count: 185000, forks_count: 54000, updated_at: '2026-08-01T00:00:00Z' },
      { id: 22, name: 'subsurface-for-dirk', html_url: 'https://github.com/torvalds/subsurface-for-dirk', description: 'Divelog software.', language: 'C++', stargazers_count: 2400, forks_count: 450, updated_at: '2026-05-11T00:00:00Z' },
    ],
  },
  vercel: {
    profile: {
      login: 'vercel',
      name: 'Vercel',
      avatar_url: 'https://avatars.githubusercontent.com/u/14985020?v=4',
      bio: 'Develop. Preview. Ship.',
      public_repos: 170,
      followers: 25000,
      following: 0,
      location: 'San Francisco',
      company: 'Vercel',
      html_url: 'https://github.com/vercel',
    },
    repos: [
      { id: 31, name: 'next.js', html_url: 'https://github.com/vercel/next.js', description: 'The React Framework.', language: 'TypeScript', stargazers_count: 128000, forks_count: 27000, updated_at: '2026-08-05T00:00:00Z' },
      { id: 32, name: 'swr', html_url: 'https://github.com/vercel/swr', description: 'React Hooks for Data Fetching.', language: 'TypeScript', stargazers_count: 30500, forks_count: 1250, updated_at: '2026-07-12T00:00:00Z' },
    ],
  },
};

/**
 * GitHubViewer Page Component (Mini-Project: GitHub Profile Viewer)
 *
 * Demonstrates:
 * - Third-party REST API consumption via fetch() (GitHub Users & Repos API)
 * - Debounced search input via useDebounce()
 * - Loading, error, 404, and Retry states
 * - Reusable Tabs component
 * - Filtering & Sorting repositories
 * - Infinite Scrolling with IntersectionObserver + Load More fallback
 */
function GitHubViewer() {
  const [searchInput, setSearchInput] = useState('octocat');
  const debouncedQuery = useDebounce(searchInput, 450);
  const [activeUsername, setActiveUsername] = useState('octocat');

  const [profile, setProfile] = useState(null);
  const [repos, setRepos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  // Filter, sort, and infinite scroll state
  const [languageFilter, setLanguageFilter] = useState('All');
  const [sortBy, setSortBy] = useState('stars');
  const [visibleCount, setVisibleCount] = useState(REPOS_BATCH_SIZE);
  const sentinelRef = useRef(null);
  const lastDebouncedRef = useRef(debouncedQuery);

  // Sync debounced input into activeUsername ONLY when debouncedQuery itself changes
  useEffect(() => {
    if (debouncedQuery === lastDebouncedRef.current) return;
    lastDebouncedRef.current = debouncedQuery;
    const trimmed = debouncedQuery.trim();
    if (trimmed) {
      setActiveUsername(trimmed);
    }
  }, [debouncedQuery]);

  const fetchGitHubData = useCallback(async (username) => {
    const target = username.trim();
    if (!target) return;

    setIsLoading(true);
    setError(null);
    setIsUsingFallback(false);
    setVisibleCount(REPOS_BATCH_SIZE);
    setLanguageFilter('All');

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(target)}`),
        fetch(
          `https://api.github.com/users/${encodeURIComponent(
            target
          )}/repos?per_page=100&sort=updated`
        ),
      ]);

      if (userRes.status === 404) {
        throw new Error(`GitHub user "${target}" was not found.`);
      }

      if (userRes.status === 403 || userRes.status === 429) {
        const cached = FALLBACK_PROFILES[target.toLowerCase()];
        if (cached) {
          setProfile(cached.profile);
          setRepos(cached.repos);
          setIsUsingFallback(true);
          return;
        }
        throw new Error(
          'GitHub API rate limit reached (403). Please try again shortly.'
        );
      }

      if (!userRes.ok) {
        throw new Error(`GitHub API error (${userRes.status}). Please retry.`);
      }

      const userData = await userRes.json();
      const reposData = reposRes.ok ? await reposRes.json() : [];

      setProfile(userData);
      setRepos(Array.isArray(reposData) ? reposData : []);
    } catch (err) {
      const isNotFound = err.message?.includes('was not found');
      const cached = !isNotFound ? FALLBACK_PROFILES[target.toLowerCase()] : null;
      if (cached) {
        setProfile(cached.profile);
        setRepos(cached.repos);
        setIsUsingFallback(true);
      } else {
        setProfile(null);
        setRepos([]);
        setError(err.message || 'Failed to fetch GitHub profile.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGitHubData(activeUsername);
  }, [activeUsername, fetchGitHubData]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) {
      setError('Please enter a GitHub username to search.');
      return;
    }
    if (trimmed === activeUsername) {
      fetchGitHubData(trimmed);
    } else {
      setActiveUsername(trimmed);
    }
  };

  // Unique languages for filter dropdown
  const languages = useMemo(() => {
    const set = new Set(repos.map((r) => r.language).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [repos]);

  // Filtered and sorted repositories
  const filteredRepos = useMemo(() => {
    const list =
      languageFilter === 'All'
        ? repos
        : repos.filter((r) => r.language === languageFilter);

    const sorted = [...list];
    if (sortBy === 'stars') {
      sorted.sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort(
        (a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0)
      );
    }
    return sorted;
  }, [repos, languageFilter, sortBy]);

  const visibleRepos = useMemo(
    () => filteredRepos.slice(0, visibleCount),
    [filteredRepos, visibleCount]
  );

  const hasMoreRepos = visibleCount < filteredRepos.length;

  // Infinite Scrolling via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMoreRepos || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => prev + REPOS_BATCH_SIZE);
        }
      },
      { rootMargin: '100px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreRepos]);

  const QUICK_PROFILES = ['octocat', 'gaearon', 'torvalds', 'vercel'];

  const handleQuickSelect = (username) => {
    setSearchInput(username);
    setActiveUsername(username);
  };

  const profileTabs = profile
    ? [
        {
          id: 'repos',
          label: `Repositories (${filteredRepos.length})`,
          content: (
            <div className="gh-repos-section">
              <div className="gh-repo-controls">
                <label className="control-inline-label">
                  <span>Language:</span>
                  <select
                    aria-label="Filter repositories by language"
                    className="courses-select-control"
                    value={languageFilter}
                    onChange={(e) => {
                      setLanguageFilter(e.target.value);
                      setVisibleCount(REPOS_BATCH_SIZE);
                    }}
                  >
                    {languages.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="control-inline-label">
                  <span>Sort by:</span>
                  <select
                    aria-label="Sort repositories"
                    className="courses-select-control"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="stars">Most Stars</option>
                    <option value="updated">Recently Updated</option>
                    <option value="name">Name (A–Z)</option>
                  </select>
                </label>
              </div>

              {visibleRepos.length === 0 ? (
                <div className="dash-empty-box">
                  <p>No public repositories match this filter.</p>
                </div>
              ) : (
                <>
                  <div className="gh-repos-grid">
                    {visibleRepos.map((repo) => (
                      <article key={repo.id} className="gh-repo-card">
                        <div className="gh-repo-top">
                          <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noreferrer"
                            className="gh-repo-name"
                          >
                            {repo.name}
                          </a>
                          {repo.language && (
                            <span className="table-category-pill">
                              {repo.language}
                            </span>
                          )}
                        </div>
                        <p className="gh-repo-desc">
                          {repo.description || 'No description provided.'}
                        </p>
                        <div className="gh-repo-meta">
                          <span>⭐ {repo.stargazers_count}</span>
                          <span>🍴 {repo.forks_count}</span>
                          {repo.updated_at && (
                            <span className="gh-repo-updated">
                              Updated {new Date(repo.updated_at).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>

                  {hasMoreRepos && (
                    <div ref={sentinelRef} className="gh-load-more-wrap">
                      <button
                        type="button"
                        className="dash-btn-secondary"
                        onClick={() =>
                          setVisibleCount((prev) => prev + REPOS_BATCH_SIZE)
                        }
                      >
                        Load More Repositories ({filteredRepos.length - visibleCount}{' '}
                        remaining)
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ),
        },
        {
          id: 'details',
          label: 'Profile Details',
          content: (
            <div className="gh-details-card">
              <p>
                <strong>Username:</strong> @{profile.login}
              </p>
              <p>
                <strong>Location:</strong> {profile.location || 'Not specified'}
              </p>
              <p>
                <strong>Company:</strong> {profile.company || 'Not specified'}
              </p>
              <p>
                <strong>Public Repos:</strong> {profile.public_repos}
              </p>
              <p>
                <strong>Followers / Following:</strong> {profile.followers} /{' '}
                {profile.following}
              </p>
              <a
                href={profile.html_url}
                target="_blank"
                rel="noreferrer"
                className="dash-btn-primary"
              >
                Open on GitHub →
              </a>
            </div>
          ),
        },
      ]
    : [];

  return (
    <div className="github-page page-container">
      <header className="page-header">
        <span className="page-tag">🐙 Developer Explorer</span>
        <h1 className="page-title">GitHub Profile Viewer</h1>
        <p className="page-subtitle">
          Look up any GitHub developer profile to inspect public repositories,
          languages, and stats via the GitHub REST API.
        </p>
      </header>

      <form className="gh-search-form" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          className="gh-search-input"
          placeholder="Enter GitHub username (e.g. octocat, gaearon)..."
          aria-label="GitHub username"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit" className="dash-btn-primary">
          Search Profile
        </button>
      </form>

      <div className="gh-quick-picks" aria-label="Suggested GitHub profiles">
        <span className="gh-quick-label">Try:</span>
        {QUICK_PROFILES.map((username) => (
          <button
            key={username}
            type="button"
            className={`gh-quick-chip ${
              activeUsername.toLowerCase() === username ? 'active' : ''
            }`}
            onClick={() => handleQuickSelect(username)}
          >
            @{username}
          </button>
        ))}
      </div>

      {isLoading && <PageLoader message="Fetching GitHub profile..." />}

      {!isLoading && error && (
        <div className="courses-error-state" role="alert">
          <span className="error-icon" aria-hidden="true">
            ⚠️
          </span>
          <h3>Unable to Load GitHub Profile</h3>
          <p className="error-message">{error}</p>
          <button
            type="button"
            className="btn-retry"
            onClick={() => fetchGitHubData(activeUsername)}
          >
            🔄 Retry
          </button>
        </div>
      )}

      {!isLoading && !error && profile && (
        <div className="gh-profile-shell">
          {isUsingFallback && (
            <div className="gh-fallback-notice" role="status">
              Showing cached profile snapshot because the public GitHub API is
              currently rate-limited or unreachable.
            </div>
          )}
          <section className="gh-profile-banner">
            <div className="gh-banner-accent"></div>
            <div className="gh-banner-content">
              <img
                src={profile.avatar_url}
                alt={`${profile.login} avatar`}
                className="gh-avatar"
              />
              <div className="gh-profile-info">
                <div className="gh-profile-title-row">
                  <div>
                    <h2>{profile.name || profile.login}</h2>
                    <p className="gh-handle">@{profile.login}</p>
                  </div>
                  <a
                    href={profile.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="dash-btn-secondary"
                  >
                    GitHub ↗
                  </a>
                </div>
                <p className="gh-bio">
                  {profile.bio || 'No bio available on GitHub.'}
                </p>
                <div className="gh-stats-row">
                  <span className="gh-stat-pill">
                    📦 <strong>{profile.public_repos}</strong> Repos
                  </span>
                  <span className="gh-stat-pill">
                    👥 <strong>{profile.followers}</strong> Followers
                  </span>
                  <span className="gh-stat-pill">
                    ➡ <strong>{profile.following}</strong> Following
                  </span>
                </div>
              </div>
            </div>
          </section>

          <Tabs tabs={profileTabs} defaultTab="repos" />
        </div>
      )}
    </div>
  );
}

export default GitHubViewer;
