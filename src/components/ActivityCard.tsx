import { useState } from 'react';
import type { Activity } from '../data/itinerary';
import { CATEGORY_META } from '../data/itinerary';

interface Props {
  activity: Activity;
  isLast: boolean;
  onEdit: () => void;
}

export default function ActivityCard({ activity, isLast, onEdit }: Props) {
  const [expanded, setExpanded] = useState(false);
  const meta = CATEGORY_META[activity.category];

  const openMap = () => {
    const query = encodeURIComponent(activity.location + ' ' + activity.address);
    window.open(`https://maps.google.com/?q=${query}`, '_blank');
  };

  return (
    <div className="activity-wrapper">
      <div className="timeline-dot" style={{ backgroundColor: meta.color }} />
      {!isLast && <div className="timeline-line" />}

      <div
        className={`activity-card ${expanded ? 'expanded' : ''}`}
        onClick={() => setExpanded(!expanded)}
        style={{ borderLeftColor: meta.color }}
      >
        <div className="activity-header">
          <div className="activity-time-block">
            <span className="activity-time">{activity.time}</span>
            <span className="activity-time-end">~ {activity.endTime}</span>
          </div>

          <div className="activity-body">
            <div className="activity-top-row">
              <span
                className="category-badge"
                style={{ backgroundColor: meta.color + '20', color: meta.color, borderColor: meta.color + '40' }}
              >
                {meta.emoji} {meta.label}
              </span>
              <div className="activity-top-actions">
                <button
                  className="edit-icon-btn"
                  title="일정 수정"
                  onClick={e => { e.stopPropagation(); onEdit(); }}
                >
                  ✏️
                </button>
                <span className="expand-icon">{expanded ? '▲' : '▼'}</span>
              </div>
            </div>

            <h3 className="activity-title">{activity.title}</h3>
            <p className="activity-subtitle">{activity.subtitle}</p>

            <div className="activity-location">
              <span className="location-icon">📍</span>
              <span>{activity.location}</span>
            </div>
          </div>
        </div>

        {expanded && (
          <div className="activity-details" onClick={e => e.stopPropagation()}>
            <div className="divider" />
            <p className="activity-description">{activity.description}</p>

            <div className="activity-meta-grid">
              {activity.cost && (
                <div className="meta-item">
                  <span className="meta-icon">💰</span>
                  <div>
                    <span className="meta-label">비용</span>
                    <span className="meta-value">{activity.cost}</span>
                  </div>
                </div>
              )}
              {activity.tips && (
                <div className="meta-item tip">
                  <span className="meta-icon">💡</span>
                  <div>
                    <span className="meta-label">팁</span>
                    <span className="meta-value">{activity.tips}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="activity-actions">
              <button className="btn-map" onClick={openMap}>🗺️ 지도 보기</button>
              <button className="btn-edit-detail" onClick={() => { onEdit(); }}>✏️ 수정</button>
              <button className="btn-collapse" onClick={() => setExpanded(false)}>닫기 ▲</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
