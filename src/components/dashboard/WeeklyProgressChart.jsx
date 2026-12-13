import React, { useState } from 'react';

/**
 * WeeklyProgressChart Component (Memoized)
 * Interactive CSS bar chart visualizing weekly study activity across Mon–Sun.
 */
function WeeklyProgressChart({ weeklyData }) {
  const days = weeklyData?.days || [];
  const totalMinutesWeek = weeklyData?.totalMinutesWeek || 0;
  const [selectedDay, setSelectedDay] = useState(null);

  const activeDay =
    days.find((d) => d.day === selectedDay) ||
    days.find((d) => d.totalMinutes > 0) ||
    days[0];

  return (
    <section
      className="dash-widget-card"
      aria-labelledby="weekly-progress-heading"
    >
      <div className="dash-widget-header">
        <div>
          <h3 id="weekly-progress-heading" className="section-subheading">
            Weekly Learning Progress
          </h3>
          <p className="dash-section-hint">
            Estimated study time this week:{' '}
            <strong>{totalMinutesWeek} mins</strong>
          </p>
        </div>
      </div>

      <div
        className="weekly-chart-bars"
        role="group"
        aria-label="Weekly study minutes chart"
      >
        {days.map((item) => {
          const isSelected = activeDay?.day === item.day;
          return (
            <button
              key={item.day}
              type="button"
              className={`weekly-bar-col ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedDay(item.day)}
              aria-label={`${item.day}: ${item.totalMinutes} minutes`}
              aria-pressed={isSelected}
            >
              <span className="weekly-bar-value">
                {item.totalMinutes > 0 ? `${item.totalMinutes}m` : '0m'}
              </span>
              <div className="weekly-bar-track">
                <div
                  className="weekly-bar-fill"
                  style={{ height: `${item.heightPercent}%` }}
                ></div>
              </div>
              <span className="weekly-bar-day">{item.day}</span>
            </button>
          );
        })}
      </div>

      {activeDay && (
        <div className="weekly-day-detail" aria-live="polite">
          <strong>{activeDay.day} Summary:</strong> {activeDay.lessons}{' '}
          lesson(s), {activeDay.quizzes} quiz(zes), {activeDay.notes} note(s) (
          {activeDay.totalMinutes} mins)
        </div>
      )}
    </section>
  );
}

export default React.memo(WeeklyProgressChart);
