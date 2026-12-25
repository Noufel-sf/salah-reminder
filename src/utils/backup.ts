export interface NoorBackupPayload {
  app: 'noor-pray-reminder';
  version: 1;
  exportedAt: string;
  data: Record<string, string>;
}

export function exportNoorBackup(): number {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('noor')) {
      const value = localStorage.getItem(key);
      if (value !== null) {
        data[key] = value;
      }
    }
  }

  const payload: NoorBackupPayload = {
    app: 'noor-pray-reminder',
    version: 1,
    exportedAt: new Date().toISOString(),
    data
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStr = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `noor-backup-${dateStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return Object.keys(data).length;
}

export async function importNoorBackup(file: File): Promise<number> {
  const raw = await file.text();
  const parsed = JSON.parse(raw) as Partial<NoorBackupPayload>;

  if (parsed?.app !== 'noor-pray-reminder' || typeof parsed.data !== 'object' || !parsed.data) {
    throw new Error('ملف النسخة الاحتياطية غير صالح أو لا يخص تطبيق نور.');
  }

  let restored = 0;
  for (const [key, value] of Object.entries(parsed.data)) {
    if (key.startsWith('noor') && typeof value === 'string') {
      localStorage.setItem(key, value);
      restored++;
    }
  }
  return restored;
}
