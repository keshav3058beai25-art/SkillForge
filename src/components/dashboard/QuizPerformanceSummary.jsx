import React from 'react';
import { Link } from 'react-router-dom';

/**
 * QuizPerformanceSummary Component (Memoized)
 * Summarizes quiz scores, mastery badges, and provides retake links.
 */
function QuizPerformanceSummary({ quizSummary }) {
  const {
    entries = [],
    totalQuizzesTaken = 0,
    averageQuizScore = 0,
    masteredCount = 0,
    highestScore = 0,
  } = quizSummary || {};

  return (
    <section
      className="dashboard-recent-quizzes"
      aria-labelledby="quiz-summary-heading"
    >
      <div className="dash-section-header">
        <div>
          <h3 id="quiz-summary-heading" className="section-subheading">
            Quiz Performance Summary
          </h3>
          <p className="dash-section-hint">
            {totalQuizzesTaken > 0
              ? `Avg: ${averageQuizScore}% • Highest: ${highestScore}% • Mastered (85%+): ${masteredCount}`
              : 'Complete subject MCQs to track your accuracy and mastery.'}
          </p>
        </div>
        <Link to="/quiz" className="table-action-link">
          All Quizzes →
        </Link>
      </div>

      {totalQuizzesTaken === 0 ? (
        <div className="dash-empty-box">
          <p>You haven't completed any quizzes yet.</p>
          <Link to="/quiz" className="dash-btn-primary">
            Take Your First Quiz →
          </Link>
        </div>
      ) : (
        <div className="recent-quiz-cards">
          {entries.map((quiz) => (
            <div key={quiz.courseId} className="recent-quiz-card">
              <div className="rq-card-header">
                <span className="rq-course-name">{quiz.courseTitle}</span>
                <span
                  className={`rq-score-badge ${
                    quiz.percentage >= 85
                      ? 'rq-high'
                      : quiz.percentage >= 60
                      ? 'rq-med'
                      : 'rq-low'
                  }`}
                >
                  {quiz.percentage}%
                </span>
              </div>
              <p className="rq-score-detail">
                {quiz.score} / {quiz.totalQuestions} correct
              </p>
              <Link to={`/quiz/${quiz.courseId}`} className="rq-retake-link">
                Retake Quiz →
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default React.memo(QuizPerformanceSummary);
