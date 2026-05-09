import { useState } from 'react';
import type { DayPlan, Activity, Category } from '../data/itinerary';
import { CATEGORY_META } from '../data/itinerary';
import ActivityCard from './ActivityCard';
import ActivityEditModal from './ActivityEditModal';

interface Props {
  day: DayPlan;
  onUpsertActivity: (dayNumber: number, activity: Activity) => void;
  onDeleteActivity: (dayNumber: number, activityId: string) => void;
  onUpdateDay: (dayNumber: number, patch: Partial<Pick<DayPlan, 'title' | 'theme' | 'emoji' | 'highlights'>>) => void;
}

const FILTERS: { key: 'all' | Category; label: string; emoji: string }[] = [
  { key: 'all',       label: '전체',      emoji: '📋' },
  { key: 'visit',     label: '관광',      emoji: '📍' },
  { key: 'eat',       label: '식사',      emoji: '🍽️' },
  { key: 'enjoy',     label: '액티비티',  emoji: '🎉' },
  { key: 'transport', label: '이동',      emoji: '🚌' },
  { key: 'hotel',     label: '숙소',      emoji: '🏨' },
];

function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr);
  const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${days[d.getDay()]}`;
}

export default function DayView({ day, onUpsertActivity, onDeleteActivity, onUpdateDay }: Props) {
  const [filter, setFilter] = useState<'all' | Category>('all');
  const [modalActivity, setModalActivity] = useState<Partial<Activity> | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Day header editing
  const [editingHeader, setEditingHeader] = useState(false);
  const [headerForm, setHeaderForm] = useState({
    title: day.title,
    theme: day.theme,
    emoji: day.emoji,
    highlights: day.highlights.join(', '),
  });

  const openEdit = (activity: Activity) => {
    setModalActivity(activity);
    setModalOpen(true);
  };

  const openAdd = () => {
    setModalActivity({});
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalActivity(null);
  };

  const handleSaveActivity = (activity: Activity) => {
    onUpsertActivity(day.dayNumber, activity);
  };

  const handleDeleteActivity = (activityId: string) => {
    onDeleteActivity(day.dayNumber, activityId);
  };

  const handleSaveHeader = () => {
    onUpdateDay(day.dayNumber, {
      title: headerForm.title.trim() || day.title,
      theme: headerForm.theme.trim() || day.theme,
      emoji: headerForm.emoji.trim() || day.emoji,
      highlights: headerForm.highlights.split(',').map(s => s.trim()).filter(Boolean),
    });
    setEditingHeader(false);
  };

  const filtered = filter === 'all'
    ? day.activities
    : day.activities.filter(a => a.category === filter);

  const counts = day.activities.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="day-view">
      {/* ── Day Header Card ── */}
      <div className="day-header-card">
        {editingHeader ? (
          <div className="header-edit-form">
            <div className="form-row-2" style={{ marginBottom: 10 }}>
              <div className="form-group" style={{ flex: '0 0 64px' }}>
                <label>이모지</label>
                <input
                  type="text" value={headerForm.emoji} maxLength={4}
                  onChange={e => setHeaderForm(p => ({ ...p, emoji: e.target.value }))}
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>제목</label>
                <input
                  type="text" value={headerForm.title}
                  onChange={e => setHeaderForm(p => ({ ...p, title: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: 10 }}>
              <label>테마 (부제목)</label>
              <input
                type="text" value={headerForm.theme}
                onChange={e => setHeaderForm(p => ({ ...p, theme: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>하이라이트 (쉼표로 구분)</label>
              <input
                type="text" value={headerForm.highlights}
                onChange={e => setHeaderForm(p => ({ ...p, highlights: e.target.value }))}
                placeholder="예: 퀸 빅토리아 마켓, NGV 갤러리"
              />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setEditingHeader(false)}>취소</button>
              <button className="btn-primary" onClick={handleSaveHeader}>저장</button>
            </div>
          </div>
        ) : (
          <>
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
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                <button
                  className="header-edit-btn"
                  onClick={() => {
                    setHeaderForm({ title: day.title, theme: day.theme, emoji: day.emoji, highlights: day.highlights.join(', ') });
                    setEditingHeader(true);
                  }}
                  title="하루 일정 제목 수정"
                >
                  ✏️ 헤더 수정
                </button>
                <div className="day-stats">
                  {(Object.entries(counts) as [Category, number][]).map(([cat, count]) => (
                    <div key={cat} className="day-stat-chip" style={{ backgroundColor: CATEGORY_META[cat].color + '18', color: CATEGORY_META[cat].color }}>
                      {CATEGORY_META[cat].emoji} {count}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="day-highlights">
              {day.highlights.map(h => (
                <span key={h} className="highlight-tag">✦ {h}</span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── Filter Bar ── */}
      <div className="filter-bar">
        {FILTERS.filter(f => f.key === 'all' || counts[f.key]).map(f => (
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

      {/* ── Timeline ── */}
      {filtered.length === 0 ? (
        <div className="empty-filter">해당 카테고리의 일정이 없습니다.</div>
      ) : (
        <div className="timeline">
          {filtered.map((activity, idx) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              isLast={idx === filtered.length - 1}
              onEdit={() => openEdit(activity)}
            />
          ))}
        </div>
      )}

      {/* ── Add Activity Button ── */}
      <button className="add-activity-btn" onClick={openAdd}>
        ＋ 일정 추가
      </button>

      {/* ── Edit Modal ── */}
      {modalOpen && (
        <ActivityEditModal
          activity={modalActivity}
          dayNumber={day.dayNumber}
          onSave={handleSaveActivity}
          onDelete={handleDeleteActivity}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
