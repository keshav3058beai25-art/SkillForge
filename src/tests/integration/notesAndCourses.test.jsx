import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext';
import { AppLayout } from '../../App';
import Notes from '../../pages/Notes';
import Courses from '../../pages/Courses';
import * as fetchCoursesModule from '../../data/fetchCourses';

describe('Notes Form & CRUD Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('validates empty/short inputs and saves a new note on valid submission', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AppProvider>
          <Notes />
        </AppProvider>
      </MemoryRouter>
    );

    // Submit empty form -> expect validation errors
    await user.click(screen.getByRole('button', { name: /Save Note/i }));
    expect(screen.getByText('Please enter a note title.')).toBeInTheDocument();
    expect(screen.getByText('Please write some note content.')).toBeInTheDocument();

    // Fill valid inputs and submit
    await user.type(screen.getByLabelText(/Note Title/i), 'Vitest Testing Guide');
    await user.type(
      screen.getByLabelText(/Note Content \/ Summary/i),
      'React Testing Library queries elements the way users find them.'
    );
    await user.click(screen.getByRole('button', { name: /Save Note/i }));

    expect(screen.getByText(/Note saved successfully/i)).toBeInTheDocument();
    expect(screen.getByText('Vitest Testing Guide')).toBeInTheDocument();
  });
});

describe('Courses Async Loading, Filtering & Error State', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('shows error state when fetchCourses rejects and recovers on Retry', async () => {
    const user = userEvent.setup();
    const spy = vi
      .spyOn(fetchCoursesModule, 'fetchCourses')
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce([
        {
          id: 1,
          title: 'Modern JavaScript (ES6+)',
          category: 'Frontend',
          duration: '4 Weeks',
          level: 'Beginner',
          instructor: 'Prof. Arvind Sharma',
          description: 'Master ES6+ syntax.',
          lessons: [{ id: 101, title: 'Variables' }],
        },
      ]);

    render(
      <MemoryRouter>
        <AppProvider>
          <Courses />
        </AppProvider>
      </MemoryRouter>
    );

    // Error state appears
    expect(await screen.findByText('Failed to Load Courses')).toBeInTheDocument();
    expect(screen.getByText('Network unavailable')).toBeInTheDocument();

    // Click Retry -> recovers
    await user.click(screen.getByRole('button', { name: /Retry/i }));
    expect(await screen.findByText('Modern JavaScript (ES6+)')).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});

describe('App Navigation & 404 Routing Integration', () => {
  it('renders 404 NotFound page for unknown routes', async () => {
    render(
      <MemoryRouter initialEntries={['/non-existent-route']}>
        <AppProvider>
          <AppLayout />
        </AppProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/404/i)).toBeInTheDocument();
    });
  });
});
