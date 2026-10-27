import { audioService } from './audio';
import nawawiData from '../data/nawawi40.json';

export interface NawawiHadithItem {
  id: number;
  number: number;
  numberName: string;
  title: string;
  text: string;
  explanation: string;
}

const HADITHS = nawawiData as NawawiHadithItem[];
let lastNawawiIndex = -1;

export function getRandomNawawiHadith(): { hadith: NawawiHadithItem; index: number } {
  let index: number;
  do {
    index = Math.floor(Math.random() * HADITHS.length);
  } while (index === lastNawawiIndex && HADITHS.length > 1);

  lastNawawiIndex = index;
  return { hadith: HADITHS[index], index };
}

export function sendNawawiNotification(customHadith?: NawawiHadithItem): NawawiHadithItem {
  const item = customHadith || getRandomNawawiHadith().hadith;
  const title = `📜 الأربعون النووية: ${item.title}`;
  
  // Clean snippet for notification preview (max ~130 chars)
  const cleanSnippet = item.text.replace(/\s+/g, ' ').slice(0, 140) + '...';
  const body = `${item.numberName}: ${cleanSnippet}`;

  // 1. Windows Native Notification via Electron IPC
  if (window.electronAPI) {
    window.electronAPI.showNotification(title, body);
  } else if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: './icon.png' });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          new Notification(title, { body, icon: './icon.png' });
        }
      });
    }
  }

  // 2. Play subtle soft harmonic chime
  audioService.playChime(0.4);

  // 3. Dispatch in-app UI event for instant visual feedback
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('nawawi-notification-pop', {
        detail: item
      })
    );
  }

  return item;
}
