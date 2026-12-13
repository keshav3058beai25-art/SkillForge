/**
 * Dashboard Analytics & Derivation Utilities
 * Pure functions for computing consistent dashboard statistics,
 * course progress, quiz summaries, recent activities, and weekly progress.
 */

/**
 * Computes per-course progress rows from courses, completed lessons, enrolled IDs, and quiz scores.
 */
export function buildCourseProgressList(
  courses = [],
  completedLessons = [],
  enrolledCourses = [],
  quizScores = {}
) {
  return courses.map((course) => {
    const lessons = Array.isArray(course.lessons) ? course.lessons : [];
    const completedInCourse = lessons.filter((l) =>
      completedLessons.includes(l.id)
    ).length;
    const totalLessons = lessons.length;
    const percentage =
      totalLessons > 0 ? Math.round((completedInCourse / totalLessons) * 100) : 0;
    const quizData = quizScores[course.id];
    const isEnrolled = enrolledCourses.includes(course.id);
    const isCompleted = totalLessons > 0 && completedInCourse === totalLessons;

    return {
      id: course.id,
      title: course.title,
      category: course.category,
      level: course.level,
      duration: course.duration,
      completedLessons: completedInCourse,
      totalLessons,
      percentage,
      isEnrolled,
      isCompleted,
      quizPercentage: quizData ? quizData.percentage : null,
      quizScore: quizData ? `${quizData.percentage}%` : '—',
    };
  });
}

/**
 * Computes aggregate quiz performance metrics.
 */
export function calculateQuizSummary(quizScores = {}) {
  const entries = Object.values(quizScores || {}).filter(
    (entry) => entry && typeof entry.percentage === 'number'
  );
  const totalQuizzesTaken = entries.length;
  const averageQuizScore =
    totalQuizzesTaken > 0
      ? Math.round(
          entries.reduce((acc, q) => acc + q.percentage, 0) / totalQuizzesTaken
        )
      : 0;
  const masteredCount = entries.filter((q) => q.percentage >= 85).length;
  const highestScore =
    totalQuizzesTaken > 0
      ? Math.max(...entries.map((q) => q.percentage))
      : 0;

  return {
    entries,
    totalQuizzesTaken,
    averageQuizScore,
    masteredCount,
    highestScore,
  };
}

/**
 * Builds a consistent list of recent learning activities from completed lessons,
 * quiz results, and study notes.
 */
export function buildRecentActivities(
  courses = [],
  completedLessons = [],
  quizScores = {},
  notes = [],
  limit = 6
) {
  const activities = [];

  // Map lesson IDs to lesson + course metadata
  const lessonLookup = new Map();
  courses.forEach((course) => {
    (course.lessons || []).forEach((lesson) => {
      lessonLookup.set(lesson.id, {
        lessonTitle: lesson.title,
        courseTitle: course.title,
        courseId: course.id,
      });
    });
  });

  // Recent completed lessons (latest added first)
  [...completedLessons].reverse().forEach((lessonId) => {
    const info = lessonLookup.get(lessonId);
    if (info) {
      activities.push({
        id: `lesson-${lessonId}`,
        type: 'lesson',
        icon: '✅',
        title: `Completed "${info.lessonTitle}"`,
        subtitle: info.courseTitle,
        link: `/courses/${info.courseId}`,
        badge: 'Lesson',
      });
    }
  });

  // Quiz attempts
  Object.values(quizScores || {}).forEach((quiz) => {
    if (!quiz) return;
    activities.push({
      id: `quiz-${quiz.courseId}`,
      type: 'quiz',
      icon: '🎯',
      title: `Scored ${quiz.percentage}% on ${quiz.courseTitle} Quiz`,
      subtitle: `${quiz.score} / ${quiz.totalQuestions} questions correct`,
      link: `/quiz/${quiz.courseId}`,
      badge: quiz.percentage >= 85 ? 'Mastered' : 'Quiz',
    });
  });

  // Study notes
  (notes || []).forEach((note) => {
    activities.push({
      id: `note-${note.id}`,
      type: 'note',
      icon: '📝',
      title: `Note: ${note.title}`,
      subtitle: `${note.course} • ${note.createdAt || 'Saved'}`,
      link: '/notes',
      badge: 'Note',
    });
  });

  return activities.slice(0, limit);
}

/**
 * Builds a 7-day weekly learning progress distribution derived consistently
 * from completed lessons, quizzes taken, and notes created.
 */
export function buildWeeklyProgressData(
  completedLessons = [],
  quizScores = {},
  notes = []
) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const lessonCount = completedLessons.length;
  const quizCount = Object.keys(quizScores || {}).length;
  const noteCount = notes.length;

  // Deterministic distribution across the 7 days so chart data is consistent
  // with actual user progress in AppContext.
  const buckets = days.map((day) => ({
    day,
    lessons: 0,
    quizzes: 0,
    notes: 0,
    totalMinutes: 0,
  }));

  completedLessons.forEach((lessonId, idx) => {
    const dayIndex = (Number(lessonId) + idx) % 7;
    buckets[dayIndex].lessons += 1;
    buckets[dayIndex].totalMinutes += 30;
  });

  Object.keys(quizScores || {}).forEach((courseId, idx) => {
    const dayIndex = (Number(courseId) + idx + 2) % 7;
    buckets[dayIndex].quizzes += 1;
    buckets[dayIndex].totalMinutes += 20;
  });

  notes.forEach((note, idx) => {
    const dayIndex = (idx + 1) % 7;
    buckets[dayIndex].notes += 1;
    buckets[dayIndex].totalMinutes += 15;
  });

  const maxMinutes = Math.max(30, ...buckets.map((b) => b.totalMinutes));
  const totalMinutesWeek = buckets.reduce((sum, b) => sum + b.totalMinutes, 0);

  return {
    days: buckets.map((b) => ({
      ...b,
      heightPercent:
        b.totalMinutes > 0
          ? Math.max(12, Math.round((b.totalMinutes / maxMinutes) * 100))
          : 4,
    })),
    totalMinutesWeek,
    totalActions: lessonCount + quizCount + noteCount,
  };
}
