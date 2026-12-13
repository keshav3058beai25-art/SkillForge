import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext';
import Dashboard from '../../pages/Dashboard';

describe('Dashboard Integration Flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders all dashboard sections with consistent context-derived data', () => {
    localStorage.setItem(
      'skillforge_quiz_scores',
      JSON.stringify({
        1: {
          courseId: 1,
          courseTitle: 'Modern JavaScript (ES6+)',
          score: 6,
          totalQuestions: 7,
          percentage: 86,
        },
      })
    );

    render(
      <MemoryRouter>
        <AppProvider>
          <Dashboard />
        </AppProvider>
      </MemoryRouter>
    );

    // 1. Welcome section
    expect(screen.getByRole('heading', { name: /Keshav/i })).toBeInTheDocument();
    // 2. Stats grid & consistent quiz score across widgets
    expect(screen.getByText('Total Courses')).toBeInTheDocument();
    expect(screen.getAllByText('86%').length).toBeGreaterThanOrEqual(3);
    // 3. Course Progress Cards & Breakdown Table
    expect(screen.getByText('Course Progress Cards')).toBeInTheDocument();
    expect(screen.getByText('Course Progress Breakdown')).toBeInTheDocument();
    // 4. Weekly Progress & Recent Activity
    expect(screen.getByText('Weekly Learning Progress')).toBeInTheDocument();
    expect(screen.getByText('Recent Learning Activities')).toBeInTheDocument();
    // 5. Quiz Performance Summary
    expect(screen.getByText('Quiz Performance Summary')).toBeInTheDocument();
    expect(screen.getByText(/Mastered \(85%\+\): 1/i)).toBeInTheDocument();
    // 6. Quick Navigation
    expect(screen.getByText('Quick Navigation')).toBeInTheDocument();
  });

  it('filters course progress cards between Enrolled and Completed', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AppProvider>
          <Dashboard />
        </AppProvider>
      </MemoryRouter>
    );

    // Default enrolled courses: [1, 2], none fully completed yet
    await user.click(screen.getByRole('button', { name: 'Completed' }));
    expect(
      screen.getByText(/No courses match the "completed" filter yet/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Enrolled' }));
    expect(
      screen.queryByText(/No courses match the "enrolled" filter yet/i)
    ).not.toBeInTheDocument();
  });
});
