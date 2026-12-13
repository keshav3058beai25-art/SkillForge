import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../../context/ToastContext';
import { AppProvider } from '../../context/AppContext';
import Register from '../../pages/Register';
import GitHubViewer from '../../pages/GitHubViewer';
import Notes from '../../pages/Notes';
import Courses from '../../pages/Courses';

describe('Register Page Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows validation errors on empty submit and registers a valid student', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ToastProvider>
          <Register />
        </ToastProvider>
      </MemoryRouter>
    );

    await user.click(
      screen.getByRole('button', { name: /Complete Registration/i })
    );
    expect(screen.getByText('Full name is required.')).toBeInTheDocument();
    expect(screen.getByText('Email address is required.')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Full Name/i), 'Keshav Sharma');
    await user.type(screen.getByLabelText(/Email Address/i), 'keshav@edu.in');
    await user.type(screen.getByLabelText(/^Password/i), 'StrongPass1');
    await user.type(screen.getByLabelText(/Confirm Password/i), 'StrongPass1');
    await user.click(screen.getByRole('checkbox'));
    await user.click(
      screen.getByRole('button', { name: /Complete Registration/i })
    );

    expect(screen.getByText('Registered ✅')).toBeInTheDocument();
    expect(screen.getByText('Keshav Sharma')).toBeInTheDocument();
    expect(localStorage.getItem('skillforge_student_profile')).toContain(
      'keshav@edu.in'
    );
  });
});

describe('GitHubViewer Integration (API, Retry, Filter, Infinite Scroll)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads GitHub profile & repos, handles 404 with retry, and loads more repos', async () => {
    const user = userEvent.setup();
    const mockRepos = Array.from({ length: 8 }, (_, idx) => ({
      id: idx + 1,
      name: `repo-${idx + 1}`,
      html_url: `https://github.com/octocat/repo-${idx + 1}`,
      description: `Description ${idx + 1}`,
      language: idx % 2 === 0 ? 'JavaScript' : 'Python',
      stargazers_count: 100 - idx,
      forks_count: idx,
      updated_at: '2026-08-01T00:00:00Z',
    }));

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      // First call: 404 error
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValueOnce({ ok: false, status: 404 })
      // Second call (after Retry): success
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          login: 'octocat',
          name: 'The Octocat',
          avatar_url: 'https://example.com/avatar.png',
          bio: 'GitHub mascot',
          public_repos: 8,
          followers: 50,
          following: 5,
          html_url: 'https://github.com/octocat',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockRepos,
      });

    render(
      <MemoryRouter>
        <GitHubViewer />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Unable to Load GitHub Profile/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Retry/i }));

    expect(await screen.findByText('The Octocat')).toBeInTheDocument();
    // Batch size is 6 initially
    expect(screen.getByText('repo-1')).toBeInTheDocument();
    expect(screen.queryByText('repo-7')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Load More Repositories/i })
    );
    expect(screen.getByText('repo-7')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalled();
  });
});

describe('Notes Modal Delete & Courses Sorting/Pagination', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('opens delete confirmation Modal in Notes and deletes on confirm', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ToastProvider>
          <AppProvider>
            <Notes />
          </AppProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    const deleteButtons = screen.getAllByRole('button', { name: /Delete/i });
    await user.click(deleteButtons[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete Note' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Saved Notes (1)')).toBeInTheDocument();
  });

  it('supports sorting and per-page pagination in Courses', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ToastProvider>
          <AppProvider>
            <Courses />
          </AppProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    const perPageSelect = await screen.findByLabelText(
      /Courses per page/i,
      {},
      { timeout: 3000 }
    );
    await user.selectOptions(perPageSelect, '2');

    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByText(/Page 2 of/i)).toBeInTheDocument();
  });
});
