import React from 'react';
import { MoonStar } from 'lucide-react';
import { PrayerItem } from '../../types/prayer';
import { calculateNightTimes } from '../../utils/prayerTimes';

interface NightTimesCardProps {
  prayers: PrayerItem[];
}

export const NightTimesCard: React.FC<NightTimesCardProps> = ({ prayers }) => {
  const maghrib = prayers.find((p) => p.id === 'Maghrib');
  const fajr = prayers.find((p) => p.id === 'Fajr');

  if (!maghrib || !fajr) return null;

  const { midnight, lastThird } = calculateNightTimes(new Date(maghrib.time), new Date(fajr.time));

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

  // Check if current time is within the active Last Third of the Night window
  const now = new Date();
  const nowMs = now.getTime();
  const fajrTime = new Date(fajr.time).getTime();
  const isBeforeFajrMorning = now.getHours() < 12 && nowMs < fajrTime;
  const activeStartMs = isBeforeFajrMorning
    ? lastThird.getTime() - 24 * 60 * 60 * 1000
    : lastThird.getTime();
  const activeEndMs = isBeforeFajrMorning
    ? fajrTime
    : fajrTime + 24 * 60 * 60 * 1000;
  const isInLastThird = nowMs >= activeStartMs && nowMs < activeEndMs;

  return (
    <div className="bg-white dark:bg-[#121f1a] border border-slate-200/90 dark:border-[#1e332a] p-5 rounded-none">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            <MoonStar size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">أوقات الليل وقيام الليل</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">محسوبة فلكياً بين المغرب والفجر</p>
          </div>
        </div>

        {isInLastThird && (
          <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-700/50 text-amber-800 dark:text-amber-300">
            الآن الثلث الأخير ✨
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-slate-50 dark:bg-[#172620] border border-slate-200/80 dark:border-[#233b31]">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">منتصف الليل الشرعي</span>
          <strong className="text-sm font-bold text-slate-900 dark:text-slate-100">{formatTime(midnight)}</strong>
        </div>

        <div className={`p-3 border ${
          isInLastThird
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600/60'
            : 'bg-slate-50 dark:bg-[#172620] border-slate-200/80 dark:border-[#233b31]'
        }`}>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">الثلث الأخير من الليل</span>
          <strong className="text-sm font-bold text-emerald-800 dark:text-emerald-300">{formatTime(lastThird)}</strong>
        </div>
      </div>

      <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 font-amiri text-center leading-relaxed">
        «يَنْزِلُ رَبُّنَا تَبَارَكَ وَتَعَالَى كُلَّ لَيْلَةٍ إِلَى السَّمَاءِ الدُّنْيَا حِينَ يَبْقَى ثُلُثُ اللَّيْلِ الآخِرُ»
      </p>
    </div>
  );
};
