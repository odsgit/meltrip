import { useEffect, useRef } from 'react';
import type { DayPlan } from '../data/itinerary';

interface Props {
  days: DayPlan[];
  selectedDay: number;
  onSelect: (dayNumber: number) => void;
}

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

function getDayOfWeek(dateStr: string): string {
  const d = new Date(dateStr);
  return DAY_NAMES[d.getDay()];
}

function getShortDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default function DayNav({ days, selectedDay, onSelect }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (activeRef.current && scrollRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [selectedDay]);

  return (
    <nav className="day-nav">
      <div className="day-nav-scroll" ref={scrollRef}>
        {days.map((day) => {
          const isActive = day.dayNumber === selectedDay;
          const dow = getDayOfWeek(day.date);
          const isWeekend = dow === '토' || dow === '일';
          return (
            <button
              key={day.dayNumber}
              ref={isActive ? activeRef : null}
              className={`day-tab ${isActive ? 'active' : ''} ${isWeekend ? 'weekend' : ''}`}
              onClick={() => onSelect(day.dayNumber)}
            >
              <span className="day-tab-emoji">{day.emoji}</span>
              <span className="day-tab-num">Day {day.dayNumber}</span>
              <span className="day-tab-date">{getShortDate(day.date)}</span>
              <span className={`day-tab-dow ${isWeekend ? 'weekend-text' : ''}`}>({dow})</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
