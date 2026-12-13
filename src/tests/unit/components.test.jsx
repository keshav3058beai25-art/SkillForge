import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext';
import ProgressBar from '../../components/ProgressBar';
import FormInput from '../../components/FormInput';
import CourseCard from '../../components/CourseCard';
import DashboardWelcome from '../../components/dashboard/DashboardWelcome';
import DashboardStatsGrid from '../../components/dashboard/DashboardStatsGrid';
import CourseProgressCards from '../../components/dashboard/CourseProgressCards';
import WeeklyProgressChart from '../../components/dashboard/WeeklyProgressChart';
import RecentActivityFeed from '../../components/dashboard/RecentActivityFeed';
import QuizPerformanceSummary from '../../components/dashboard/QuizPerformanceSummary';
import QuickNavigation from '../../components/dashboard/QuickNavigation';

describe('ProgressBar', () => {
  it('renders normalized percentage and ARIA attributes', () => {
    render(<ProgressBar value={125} label="Course progress" />);
    const bar = screen.getByRole('progressbar', { name: 'Course progress' });
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('Completed 🎉')).toBeInTheDocument();
  });

  it('clamps negative values to 0 and hides label when showLabel=false', () => {
    render(<ProgressBar value={-10} showLabel={false} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(screen.queryByText('0%')).not.toBeInTheDocument();
  });
});

describe('FormInput', () => {
  it('renders text input, handles user typing, and displays validation error', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <FormInput
        label="Note Title"
        name="title"
        value=""
        onChange={handleChange}
        placeholder="Enter title"
        error="Title is required."
        required
      />
    );

    const input = screen.getByLabelText(/Note Title/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Title is required.');

    await user.type(input, 'React');
    expect(handleChange).toHaveBeenCalledTimes(5);
  });

  it('renders select options and textarea variants', () => {
    render(
      <>
        <FormInput
          label="Course"
          name="course"
          type="select"
          value="react"
          onChange={() => {}}
          options={[
            { value: 'js', label: 'JavaScript' },
            { value: 'react', label: 'React' },
          ]}
        />
        <FormInput
          label="Notes"
          name="notes"
          type="textarea"
          value="Hello"
          onChange={() => {}}
        />
      </>
    );

    expect(screen.getByLabelText('Course')).toHaveValue('react');
    expect(screen.getByLabelText('Notes')).toHaveValue('Hello');
  });
});

describe('CourseCard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const sampleCourse = {
    id: 3,
    title: 'Semantic HTML5 & Modern CSS3',
    category: 'Frontend',
    duration: '3 Weeks',
    level: 'Beginner',
    instructor: 'Prof. Rajesh Verma',
    description: 'Build responsive layouts.',
    lessons: [
      { id: 301, title: 'HTML5 Tags' },
      { id: 302, title: 'Box Model' },
    ],
  };

  it('allows enrolling in an unenrolled course on button click', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AppProvider>
          <CourseCard course={sampleCourse} completedLessons={[]} />
        </AppProvider>
      </MemoryRouter>
    );

    const enrollBtn = screen.getByRole('button', { name: /Enroll Now/i });
    await user.click(enrollBtn);

    expect(screen.queryByRole('button', { name: /Enroll Now/i })).not.toBeInTheDocument();
    expect(screen.getByText(/0 of 2 lessons done/i)).toBeInTheDocument();
  });

  it('shows Completed badge when all lessons are completed', () => {
    render(
      <MemoryRouter>
        <AppProvider>
          <CourseCard course={sampleCourse} completedLessons={[301, 302]} />
        </AppProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Completed ✅/i)).toBeInTheDocument();
  });
});

describe('Dashboard Widgets (Unit Tests)', () => {
  it('renders DashboardWelcome with student name and lesson counts', () => {
    render(
      <MemoryRouter>
        <DashboardWelcome
          studentName="Keshav"
          overallProgress={45}
          enrolledCount={2}
          completedLessonsCount={9}
          totalLessons={20}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Keshav/i })).toBeInTheDocument();
    expect(screen.getByText(/9 of 20/i)).toBeInTheDocument();
    expect(screen.getByText(/45%/i)).toBeInTheDocument();
  });

  it('renders DashboardStatsGrid with N/A when no quizzes are taken', () => {
    render(
      <DashboardStatsGrid
        totalCourses={4}
        completedCoursesCount={1}
        overallProgress={50}
        notesCount={3}
        totalQuizzesTaken={0}
        averageQuizScore={0}
      />
    );

    expect(screen.getByText('N/A')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
  });

  it('filters courses in CourseProgressCards when filter buttons are clicked', async () => {
    const user = userEvent.setup();
    const items = [
      {
        id: 1,
        title: 'Course One',
        category: 'Frontend',
        completedLessons: 6,
        totalLessons: 6,
        percentage: 100,
        isEnrolled: true,
        isCompleted: true,
        quizScore: '90%',
      },
      {
        id: 2,
        title: 'Course Two',
        category: 'CS',
        completedLessons: 0,
        totalLessons: 6,
        percentage: 0,
        isEnrolled: false,
        isCompleted: false,
        quizScore: '—',
      },
    ];

    render(
      <MemoryRouter>
        <CourseProgressCards courseProgress={items} />
      </MemoryRouter>
    );

    expect(screen.getByText('Course One')).toBeInTheDocument();
    expect(screen.getByText('Course Two')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Completed' }));
    expect(screen.getByText('Course One')).toBeInTheDocument();
    expect(screen.queryByText('Course Two')).not.toBeInTheDocument();
  });

  it('updates selected day summary in WeeklyProgressChart on click', async () => {
    const user = userEvent.setup();
    const weeklyData = {
      totalMinutesWeek: 90,
      days: [
        { day: 'Mon', lessons: 1, quizzes: 0, notes: 0, totalMinutes: 30, heightPercent: 50 },
        { day: 'Tue', lessons: 2, quizzes: 0, notes: 0, totalMinutes: 60, heightPercent: 100 },
      ],
    };

    render(<WeeklyProgressChart weeklyData={weeklyData} />);
    await user.click(screen.getByRole('button', { name: /Tue: 60 minutes/i }));
    expect(screen.getByText(/Tue Summary:/i)).toBeInTheDocument();
    expect(screen.getByText(/2 lesson\(s\)/i)).toBeInTheDocument();
  });

  it('renders empty state for RecentActivityFeed and QuizPerformanceSummary', () => {
    render(
      <MemoryRouter>
        <RecentActivityFeed activities={[]} />
        <QuizPerformanceSummary quizSummary={{ totalQuizzesTaken: 0, entries: [] }} />
        <QuickNavigation />
      </MemoryRouter>
    );

    expect(screen.getByText(/No learning activity recorded yet/i)).toBeInTheDocument();
    expect(screen.getByText(/haven't completed any quizzes yet/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Browse Courses/i })).toBeInTheDocument();
  });
});
