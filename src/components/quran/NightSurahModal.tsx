import React, { useState, useEffect } from 'react';
import { Moon, X, Check, ZoomIn, ZoomOut, Copy } from 'lucide-react';
import {
  SURAH_AL_MULK_METADATA,
  SURAH_AL_MULK_AYAHS,
  BAQARAH_LAST_TWO_METADATA,
  BAQARAH_LAST_TWO_AYAHS
} from '../../data/nightSurahs';

interface NightSurahModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NightSurahModal: React.FC<NightSurahModalProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState<'mulk' | 'baqarah'>('mulk');
  const [fontSize, setFontSize] = useState<number>(26);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);

  const now = new Date();
  const nightDate = new Date(now);
  if (now.getHours() < 5) {
    nightDate.setDate(nightDate.getDate() - 1);
  }
  const nightKey = `${nightDate.getFullYear()}-${nightDate.getMonth() + 1}-${nightDate.getDate()}`;
  const storageKey = `noor_night_surah_read_${nightKey}`;

  useEffect(() => {
    try {
      setIsCompleted(localStorage.getItem(storageKey) === 'true');
    } catch {
      // ignore
    }
  }, [storageKey, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isMulk = activeSection === 'mulk';
  const metadata = isMulk ? SURAH_AL_MULK_METADATA : BAQARAH_LAST_TWO_METADATA;
  const ayahs = isMulk ? SURAH_AL_MULK_AYAHS : BAQARAH_LAST_TWO_AYAHS;

  const handleToggleCompleted = () => {
    const next = !isCompleted;
    setIsCompleted(next);
    try {
      localStorage.setItem(storageKey, String(next));
    } catch {
      // ignore
    }
  };

  const handleCopyAyah = (num: number, text: string) => {
    const surahLabel = isMulk ? 'سورة الملك' : 'سورة البقرة';
    navigator.clipboard.writeText(`﴿ ${text} ﴾ [${surahLabel} - الآية ${num}]`);
    setCopiedAyah(num);
    setTimeout(() => setCopiedAyah(null), 1500);
  };

  const toArabicNumber = (n: number) => n.toLocaleString('ar-EG');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in font-readex">
      <div className="bg-white dark:bg-[#0e1914] border-2 border-emerald-700/60 dark:border-emerald-500/40 w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl rounded-none overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-emerald-950 text-white border-b border-emerald-700/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-800/80 border border-emerald-500/40 flex items-center justify-center">
              <Moon size={18} className="text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-bold">ورد النوم • سورة الملك وأواخر البقرة</h2>
              <p className="text-xs text-emerald-200/80">
                {metadata.name} ({metadata.revelationType}) • {toArabicNumber(metadata.numberOfAyahs)} آيات
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-emerald-200 hover:text-white hover:bg-emerald-800/60 transition-colors cursor-pointer"
            title="إغلاق (Esc)"
          >
            <X size={20} />
          </button>
        </div>

        {/* Controls & Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-slate-50 dark:bg-[#121f1a] border-b border-slate-200 dark:border-[#1e332a] shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSection('mulk')}
              className={`px-3.5 py-1.5 text-xs font-bold border cursor-pointer transition-colors ${
                isMulk
                  ? 'bg-emerald-800 text-white border-emerald-800'
                  : 'bg-white dark:bg-[#172620] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#243c31] hover:border-emerald-500'
              }`}
            >
              سورة الملك (30 آية)
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('baqarah')}
              className={`px-3.5 py-1.5 text-xs font-bold border cursor-pointer transition-colors ${
                !isMulk
                  ? 'bg-emerald-800 text-white border-emerald-800'
                  : 'bg-white dark:bg-[#172620] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#243c31] hover:border-emerald-500'
              }`}
            >
              أواخر سورة البقرة (285-286)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(18, s - 2))}
              className="p-1.5 border border-slate-200 dark:border-[#243c31] bg-white dark:bg-[#172620] text-slate-700 dark:text-slate-200 hover:border-emerald-500 cursor-pointer"
              title="تصغير الخط"
            >
              <ZoomOut size={15} />
            </button>
            <span className="text-xs text-slate-500 dark:text-slate-400 min-w-[28px] text-center">{fontSize}</span>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(40, s + 2))}
              className="p-1.5 border border-slate-200 dark:border-[#243c31] bg-white dark:bg-[#172620] text-slate-700 dark:text-slate-200 hover:border-emerald-500 cursor-pointer"
              title="تكبير الخط"
            >
              <ZoomIn size={15} />
            </button>
          </div>
        </div>

        {/* Reading Area */}
        <div className="flex-1 overflow-y-auto px-6 py-6 bg-[#f8faf8] dark:bg-[#0b1411]">
          <div className="mb-5 p-3 bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/40 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed text-center font-amiri text-base">
            {metadata.virtue}
          </div>

          {isMulk && (
            <p className="font-amiri text-center text-2xl text-emerald-800 dark:text-emerald-300 mb-6">
              بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
            </p>
          )}

          <div
            dir="rtl"
            className="font-amiri text-right text-slate-900 dark:text-slate-100 leading-[2.2] bg-white dark:bg-[#121f1a] border border-slate-200 dark:border-[#1e332a] p-6"
            style={{ fontSize: `${fontSize}px` }}
          >
            {ayahs.map((ayah) => (
              <span
                key={ayah.numberInSurah}
                onClick={() => handleCopyAyah(ayah.numberInSurah, ayah.text)}
                title="اضغط لنسخ الآية"
                className="cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
              >
                {ayah.text}{' '}
                <span className="inline-flex items-center justify-center text-emerald-700 dark:text-emerald-400 text-[0.75em] mx-1 font-bold">
                  ﴿{toArabicNumber(ayah.numberInSurah)}﴾
                </span>{' '}
              </span>
            ))}
          </div>

          {copiedAyah !== null && (
            <p className="mt-3 text-center text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-1.5">
              <Copy size={13} />
              تم نسخ الآية {toArabicNumber(copiedAyah)} إلى الحافظة
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-white dark:bg-[#121f1a] border-t border-slate-200 dark:border-[#1e332a] shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            يعمل 100% بدون إنترنت • اضغط على أي آية لنسخها
          </span>

          <div className="flex items-center gap-2">
            {isMulk && (
              <button
                type="button"
                onClick={() => setActiveSection('baqarah')}
                className="px-3.5 py-2 text-xs font-bold border border-emerald-600/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer transition-colors"
              >
                التالي: أواخر البقرة ←
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleCompleted}
              className={`px-4 py-2 text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                isCompleted
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-emerald-800 hover:bg-emerald-700 text-white border-emerald-800'
              }`}
            >
              <Check size={14} />
              <span>{isCompleted ? 'تمت القراءة الليلة ✓' : 'أتممت القراءة الليلة'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
