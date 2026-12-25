import React, { useState, useEffect } from 'react';
import { Check, Flame } from 'lucide-react';
import { PrayerName } from '../../types/prayer';

const DAILY_PRAYERS: { id: PrayerName; label: string }[] = [
  { id: 'Fajr', label: 'الفجر' },
  { id: 'Dhuhr', label: 'الظهر' },
  { id: 'Asr', label: 'العصر' },
  { id: 'Maghrib', label: 'المغرب' },
  { id: 'Isha', label: 'العشاء' }
];

type PrayerLog = Record<string, Partial<Record<PrayerName, boolean>>>;
const STORAGE_KEY = 'noor_prayer_checkin_log';

function getDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadLog(): PrayerLog {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const PrayerTrackerCard: React.FC = () => {
  const [log, setLog] = useState<PrayerLog>(() => loadLog());
  const todayKey = getDateKey(new Date());
  const todayMap = log[todayKey] || {};

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(log));
    } catch {
      // ignore
    }
  }, [log]);

  const togglePrayer = (id: PrayerName) => {
    setLog((prev) => {
      const currentDay = prev[todayKey] || {};
      return {
        ...prev,
        [todayKey]: {
          ...currentDay,
          [id]: !currentDay[id]
        }
      };
    });
  };

  const completedToday = DAILY_PRAYERS.filter((p) => todayMap[p.id]).length;

  // Compute consecutive full days (5/5) streak ending today or yesterday
  const computeStreak = (): number => {
    let streak = 0;
    const cursor = new Date();
    const todayComplete = DAILY_PRAYERS.every((p) => log[getDateKey(cursor)]?.[p.id]);
    if (!todayComplete) {
      cursor.setDate(cursor.getDate() - 1);
    }
    for (let i = 0; i < 365; i++) {
      const key = getDateKey(cursor);
      const dayComplete = DAILY_PRAYERS.every((p) => log[key]?.[p.id]);
      if (dayComplete) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  // Last 7 days mini-overview
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = getDateKey(d);
    const count = DAILY_PRAYERS.filter((p) => log[key]?.[p.id]).length;
    return {
      key,
      dayLabel: d.toLocaleDateString('ar-EG', { weekday: 'narrow' }),
      count
    };
  });

  const streak = computeStreak();

  return (
    <div className="bg-white dark:bg-[#121f1a] border border-slate-200/90 dark:border-[#1e332a] p-5 rounded-none">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">متابعة الصلوات الخمس اليوم</h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            أنجزت {completedToday} من 5 صلوات اليوم
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
          <Flame size={13} />
          <span>{streak} يوم</span>
        </div>
      </div>

      {/* 5 Prayer Check Buttons */}
      <div className="grid grid-cols-5 gap-2 mb-4">
        {DAILY_PRAYERS.map((prayer) => {
          const done = !!todayMap[prayer.id];
          return (
            <button
              key={prayer.id}
              type="button"
              onClick={() => togglePrayer(prayer.id)}
              className={`py-2.5 px-1 border text-center flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                done
                  ? 'bg-emerald-800 border-emerald-800 text-white'
                  : 'bg-slate-50 dark:bg-[#172620] border-slate-200 dark:border-[#233b31] text-slate-700 dark:text-slate-300 hover:border-emerald-500'
              }`}
            >
              <span
                className={`w-5 h-5 border flex items-center justify-center ${
                  done
                    ? 'bg-white/15 border-white/40 text-white'
                    : 'bg-white dark:bg-[#121f1a] border-slate-300 dark:border-[#2c473b]'
                }`}
              >
                {done && <Check size={13} strokeWidth={3} />}
              </span>
              <span className="text-xs font-semibold">{prayer.label}</span>
            </button>
          );
        })}
      </div>

      {/* 7-Day Mini Consistency Bar */}
      <div className="pt-3 border-t border-slate-100 dark:border-[#1e332a]">
        <div className="flex items-center justify-between gap-1.5">
          {last7Days.map((day) => {
            const fill =
              day.count === 5
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : day.count > 0
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-[#172620] border-slate-200 dark:border-[#233b31] text-slate-400';
            return (
              <div key={day.key} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full h-7 border flex items-center justify-center text-[10px] font-bold ${fill}`}
                  title={`${day.count}/5`}
                >
                  {day.count}/5
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">{day.dayLabel}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
