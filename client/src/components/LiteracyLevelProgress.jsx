import React from 'react';
import { Award, Sparkles } from 'lucide-react';

const LEVELS = [
  { title: 'First Steps', minimum: 0 },
  { title: 'Budget Builder', minimum: 100 },
  { title: 'Steady Saver', minimum: 250 },
  { title: 'Goal Achiever', minimum: 500 },
  { title: 'Money Mentor', minimum: 1000 },
];

export const getFinancialLiteracyLevel = (points = 0) => {
  const safePoints = Number.isFinite(Number(points)) ? Math.max(0, Number(points)) : 0;
  const levelIndex = LEVELS.reduce(
    (current, level, index) => (safePoints >= level.minimum ? index : current),
    0
  );
  const currentLevel = LEVELS[levelIndex];
  const nextLevel = LEVELS[levelIndex + 1];

  if (!nextLevel) {
    return { ...currentLevel, level: levelIndex + 1, progress: 100, pointsToNext: 0, nextTitle: null };
  }

  const progress = ((safePoints - currentLevel.minimum) / (nextLevel.minimum - currentLevel.minimum)) * 100;
  return {
    ...currentLevel,
    level: levelIndex + 1,
    progress: Math.max(0, Math.min(100, progress)),
    pointsToNext: nextLevel.minimum - safePoints,
    nextTitle: nextLevel.title,
  };
};

export function LiteracyLevelProgress({ points = 0, compact = false }) {
  const current = getFinancialLiteracyLevel(points);

  return (
    <section className={`literacy-level-card${compact ? ' is-compact' : ''}`} aria-label="Financial literacy game level">
      <div className="literacy-level-heading">
        <span className="literacy-level-icon"><Award size={18} aria-hidden="true" /></span>
        <div>
          <p>Level {current.level} · {current.title}</p>
          <small>{current.nextTitle ? `${current.pointsToNext} XP to ${current.nextTitle}` : 'Top level reached — keep learning!'}</small>
        </div>
        <Sparkles className="literacy-level-sparkle" size={18} aria-hidden="true" />
      </div>
      <div
        className="literacy-level-track"
        role="progressbar"
        aria-label={`Progress to ${current.nextTitle || 'maximum level'}`}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={Math.round(current.progress)}
      >
        <span style={{ width: `${current.progress}%` }} />
      </div>
      {!compact && <p className="literacy-level-caption">Learn, practise, and earn XP to unlock your next money-skills level.</p>}
    </section>
  );
}
