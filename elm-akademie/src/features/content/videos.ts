import type { CefrLevel } from '@/features/learning/catalog';

import { modelEmails, writingTasks } from './data';

export type VideoCategoryId = 'a1' | 'dtz' | 'dtzEmails' | 'tips';

export type LessonVideo = { id: string; title: string; file: string; level?: CefrLevel };
export type VideoCategory = { id: VideoCategoryId; title: string; videos: LessonVideo[] };

const topic = (id: number) => writingTasks.find((task) => task.id === id)?.topic ?? '';

/** All lesson videos, grouped by category. `file` is relative to the video folder (`videos/` in the repository). */
export const videoCategories: VideoCategory[] = [
  {
    id: 'a1',
    title: 'A1 · Deutsch für Anfänger',
    videos: [
      { id: 'wohnung', title: 'Meine Wohnung', file: 'wohnung/meine_wohnung.mp4', level: 'A1' },
      {
        id: 'tagesablauf',
        title: 'Mein Tagesablauf',
        file: 'tagesablauf/tagesablauf.mp4',
        level: 'A1',
      },
    ],
  },
  {
    id: 'dtz',
    title: 'B1 · DTZ Schreiben',
    videos: [
      { id: 'dtz-email', title: 'E-Mail schreiben', file: 'dtz_email/dtz_email.mp4', level: 'B1' },
      {
        id: 'dtz-alle',
        title: 'Alle 15 Muster-E-Mails (mit Kapiteln)',
        file: 'dtz_muster/dtz_15_muster_emails_16x9.mp4',
        level: 'B1',
      },
    ],
  },
  {
    id: 'dtzEmails',
    title: 'B1 · DTZ Muster-E-Mails einzeln',
    videos: modelEmails.map((email) => ({
      id: `dtz-${email.task}-${email.example}`,
      title: `Aufgabe ${email.task} · Beispiel ${email.example}: ${topic(email.task)}`,
      file: `dtz_muster/ausgabe/dtz_aufgabe${email.task}_beispiel${email.example}.mp4`,
      level: 'B1' as const,
    })),
  },
  {
    id: 'tips',
    title: 'Lerntipps & Lernpause',
    videos: [
      { id: 'lerntipps', title: '5 Lerntipps', file: 'lerntipps/lerntipps.mp4' },
      { id: 'lernpause', title: '6 Übungen für deine Lernpause', file: 'lernpause/lernpause.mp4' },
    ],
  },
];

/** Where the video files are hosted. On the web the default is `/videos`, next to the app. */
export function videoUrl(
  file: string,
  base = process.env.EXPO_PUBLIC_VIDEO_BASE_URL,
): string | null {
  const root = base?.replace(/\/+$/, '') || (process.env.EXPO_OS === 'web' ? '/videos' : '');
  return root ? `${root}/${file}` : null;
}
