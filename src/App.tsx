import { useState } from 'react';
import { DAYS } from './data/itinerary';
import DayNav from './components/DayNav';
import DayView from './components/DayView';
import './App.css';

export default function App() {
  const [selectedDay, setSelectedDay] = useState(1);
  const day = DAYS.find((d) => d.dayNumber === selectedDay)!;
  const totalActivities = DAYS.reduce((s, d) => s + d.activities.length, 0);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <span className="header-flag">🇦🇺</span>
            <div>
              <h1 className="header-title">멜버른 여행 플래너</h1>
              <p className="header-subtitle">Melbourne, Australia · 2026.05.17 – 05.31</p>
            </div>
          </div>
          <div className="header-meta">
            <div className="header-badge">
              <span className="badge-num">15</span>
              <span className="badge-text">일간</span>
            </div>
            <div className="header-badge">
              <span className="badge-num">{totalActivities}</span>
              <span className="badge-text">일정</span>
            </div>
          </div>
        </div>
      </header>

      <div className="nav-sticky">
        <DayNav days={DAYS} selectedDay={selectedDay} onSelect={setSelectedDay} />
      </div>

      <main className="app-main">
        <DayView key={selectedDay} day={day} />
      </main>

      <footer className="app-footer">
        <p>🦘 즐거운 멜버른 여행 되세요! · Have a wonderful trip to Melbourne!</p>
      </footer>
    </div>
  );
}
