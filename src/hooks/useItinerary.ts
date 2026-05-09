import { useState, useCallback } from 'react';
import { DAYS as DEFAULT_DAYS } from '../data/itinerary';
import type { DayPlan, Activity } from '../data/itinerary';

const STORAGE_KEY = 'meltrip_itinerary_v2';

function load(): DayPlan[] {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (s) return JSON.parse(s);
  } catch {}
  return DEFAULT_DAYS;
}

function persist(days: DayPlan[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(days));
}

export function useItinerary() {
  const [days, setDays] = useState<DayPlan[]>(load);

  const updateDay = useCallback(
    (dayNumber: number, patch: Partial<Pick<DayPlan, 'title' | 'theme' | 'emoji' | 'highlights'>>) => {
      setDays(prev => {
        const next = prev.map(d => d.dayNumber === dayNumber ? { ...d, ...patch } : d);
        persist(next);
        return next;
      });
    },
    []
  );

  const upsertActivity = useCallback((dayNumber: number, activity: Activity) => {
    setDays(prev => {
      const next = prev.map(d => {
        if (d.dayNumber !== dayNumber) return d;
        const exists = d.activities.some(a => a.id === activity.id);
        const activities = exists
          ? d.activities.map(a => a.id === activity.id ? activity : a)
          : [...d.activities, activity];
        activities.sort((a, b) => a.time.localeCompare(b.time));
        return { ...d, activities };
      });
      persist(next);
      return next;
    });
  }, []);

  const deleteActivity = useCallback((dayNumber: number, activityId: string) => {
    setDays(prev => {
      const next = prev.map(d =>
        d.dayNumber === dayNumber
          ? { ...d, activities: d.activities.filter(a => a.id !== activityId) }
          : d
      );
      persist(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setDays(DEFAULT_DAYS);
  }, []);

  return { days, updateDay, upsertActivity, deleteActivity, reset };
}
