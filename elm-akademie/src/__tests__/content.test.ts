import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { apartmentVocabulary, modelEmails, writingTasks } from '@/features/content/data';
import { videoCategories, videoUrl } from '@/features/content/videos';

describe('lesson content', () => {
  it('has 15 model emails, three for each of the five tasks', () => {
    expect(modelEmails).toHaveLength(15);
    for (const task of writingTasks) {
      expect(modelEmails.filter((email) => email.task === task.id)).toHaveLength(3);
    }
  });

  it('only points at task points that exist', () => {
    for (const email of modelEmails) {
      const task = writingTasks.find((item) => item.id === email.task)!;
      for (const { point } of email.paragraphs) {
        if (point !== null) expect(task.points[point]).toBeDefined();
      }
    }
  });

  it('gives every word an article', () => {
    expect(apartmentVocabulary.length).toBeGreaterThan(0);
    for (const word of apartmentVocabulary) expect(['der', 'die', 'das']).toContain(word.article);
  });

  it('lists 21 videos and every file exists in the repository', () => {
    const videos = videoCategories.flatMap((category) => category.videos);
    expect(videos).toHaveLength(21);
    for (const video of videos) {
      expect(existsSync(join(__dirname, '../../../videos', video.file))).toBe(true);
    }
  });

  it('builds video addresses from a base URL', () => {
    expect(videoUrl('a/b.mp4', 'https://example.org/videos/')).toBe(
      'https://example.org/videos/a/b.mp4',
    );
    expect(videoUrl('a/b.mp4', '')).toBeNull();
  });
});
