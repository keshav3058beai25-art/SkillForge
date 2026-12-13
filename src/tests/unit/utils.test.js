import { describe, it, expect } from 'vitest';
import { validateNoteForm, hasFormErrors } from '../../utils/validation';
import {
  buildCourseProgressList,
  calculateQuizSummary,
  buildRecentActivities,
  buildWeeklyProgressData,
} from '../../utils/dashboardUtils';

describe('validation utilities', () => {
  it('returns errors for empty title and content', () => {
    const errors = validateNoteForm({ title: '', content: '', course: '' });
    expect(hasFormErrors(errors)).toBe(true);
    expect(errors.title).toBe('Please enter a note title.');
    expect(errors.content).toBe('Please write some note content.');
    expect(errors.course).toBe('Please select a course.');
  });

  it('returns minimum length errors for short title and content', () => {
    const errors = validateNoteForm({
      title: 'JS',
      content: 'Too short',
      course: 'Modern JavaScript (ES6+)',
    });
    expect(errors.title).toMatch(/at least 3 characters/i);
    expect(errors.content).toMatch(/at least 10 characters/i);
  });

  it('passes validation when all fields are valid', () => {
    const errors = validateNoteForm({
      title: 'React Hooks Summary',
      content: 'useMemo and useCallback help optimize expensive renders.',
      course: 'React.js Core Fundamentals',
    });
    expect(hasFormErrors(errors)).toBe(false);
    expect(errors).toEqual({});
  });
});

describe('dashboardUtils', () => {
  const sampleCourses = [
    {
      id: 1,
      title: 'Modern JavaScript',
      category: 'Frontend',
      level: 'Beginner',
      duration: '4 Weeks',
      lessons: [{ id: 101, title: 'Variables' }, { id: 102, title: 'Arrows' }],
    },
    {
      id: 2,
      title: 'React Fundamentals',
      category: 'Frontend',
      level: 'Intermediate',
      duration: '5 Weeks',
      lessons: [{ id: 201, title: 'JSX' }, { id: 202, title: 'Props' }],
    },
  ];

  it('buildCourseProgressList computes percentages, enrollment, and quiz scores', () => {
    const list = buildCourseProgressList(
      sampleCourses,
      [101, 102],
      [1],
      { 1: { courseId: 1, courseTitle: 'Modern JavaScript', score: 9, totalQuestions: 10, percentage: 90 } }
    );

    expect(list).toHaveLength(2);
    expect(list[0]).toMatchObject({
      id: 1,
      completedLessons: 2,
      totalLessons: 2,
      percentage: 100,
      isEnrolled: true,
      isCompleted: true,
      quizScore: '90%',
    });
    expect(list[1]).toMatchObject({
      id: 2,
      completedLessons: 0,
      percentage: 0,
      isEnrolled: false,
      isCompleted: false,
      quizScore: '—',
    });
  });

  it('calculateQuizSummary returns accurate averages and mastery counts', () => {
    const summary = calculateQuizSummary({
      1: { courseId: 1, percentage: 90 },
      2: { courseId: 2, percentage: 70 },
    });

    expect(summary.totalQuizzesTaken).toBe(2);
    expect(summary.averageQuizScore).toBe(80);
    expect(summary.masteredCount).toBe(1);
    expect(summary.highestScore).toBe(90);
  });

  it('buildRecentActivities merges lessons, quizzes, and notes up to limit', () => {
    const activities = buildRecentActivities(
      sampleCourses,
      [101],
      { 1: { courseId: 1, courseTitle: 'Modern JavaScript', score: 8, totalQuestions: 10, percentage: 80 } },
      [{ id: 1, title: 'Scope Note', course: 'Modern JavaScript', createdAt: '2026-08-20' }],
      5
    );

    expect(activities).toHaveLength(3);
    expect(activities.map((a) => a.type)).toEqual(['lesson', 'quiz', 'note']);
  });

  it('buildWeeklyProgressData produces 7 days with consistent totals', () => {
    const weekly = buildWeeklyProgressData(
      [101, 102],
      { 1: { courseId: 1, percentage: 80 } },
      [{ id: 1, title: 'Note 1' }]
    );

    expect(weekly.days).toHaveLength(7);
    expect(weekly.totalActions).toBe(4);
    expect(weekly.totalMinutesWeek).toBe(2 * 30 + 20 + 15);
  });
});
