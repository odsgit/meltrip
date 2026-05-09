import { useState } from 'react';
import type { DayPlan, Category } from '../data/itinerary';
import { CATEGORY_META } from '../data/itinerary';
import ActivityCard from './ActivityCard';

interface Props {
  day: DayPlan;
}

const FILTERS: { key: 'all' | Category; label: string; emoji: string }[] = [
  { key: 'all',      label: '전체',     emoji: '📋' },
  { key: 'visit',    label: '관광',     emoji: '📍' },
  { key: 'eat',      label: '식사',     emoji: '🍽️' },
  { key: 'enjoy',    label: '액티비티', emoji: '🎉' },
  { key: 'transport',label: '이동',     emoji: '🚌' },
  { key: 'hotel',    label: '숙소',     emoji: '🏨' },
];

function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr);
  const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${days[d.getDay()]}`;
}

export default function DayView({ day }: Props) {
  const [filter, setFilter] = useState<'all' | Category>('all');

  const filtered = filter === 'all'
    ? day.activities
    : day.activities.filter((a) => a.category === filter);

  const counts = day.activities.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="day-view">
      <div className="day-header-card">
        <div className="day-header-top">
          <div>
            <div className="day-header-label">DAY {day.dayNumber}</div>
            <div className="day-header-date">{formatFullDate(day.date)}</div>
            <h2 className="day-header-title">
              <span className="day-header-emoji">{day.emoji}</span>
              {day.title}
            </h2>
            <p className="day-header-theme">{day.theme}</p>
          </div>
          <div className="day-stats">
            {(Object.entries(counts) as [Category, number][]).map(([cat, count]) => (
              <div key={cat} className="day-stat-chip" style={{ backgroundColor: CATEGORY_META[cat].color + '18', color: CATEGORY_META[cat].color }}>
                {CATEGORY_META[cat].emoji} {count}
              </div>
            ))}
          </div>
        </div>

        <div className="day-highlights">
          {day.highlights.map((h) => (
            <span key={h} className="highlight-tag">✦ {h}</span>
          ))}
        </div>
      </div>

      <div className="filter-bar">
        {FILTERS.filter(f => f.key === 'all' || counts[f.key]).map((f) => (
          <button
            key={f.key}
            className={`filter-btn ${filter === f.key ? 'active' : ''}`}
            onClick={() => setFilter(f.key)}
            style={filter === f.key && f.key !== 'all'
              ? { backgroundColor: CATEGORY_META[f.key as Category].color, color: '#fff', borderColor: CATEGORY_META[f.key as Category].color }
              : {}}
          >
            {f.emoji} {f.label}
            {f.key !== 'all' && counts[f.key] && (
              <span className="filter-count">{counts[f.key]}</span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-filter">해당 카테고리의 일정이 없습니다.</div>
      ) : (
        <div className="timeline">
          {filtered.map((activity, idx) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              isLast={idx === filtered.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
