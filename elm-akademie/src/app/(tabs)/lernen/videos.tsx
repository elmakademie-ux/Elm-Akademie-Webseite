import { Header, Screen } from '@/components/ui';
import { VideoLibrary } from '@/features/content/video-library';
import { t } from '@/i18n';

export default function VideosScreen() {
  return (
    <Screen>
      <Header
        title={t.content.videos.title}
        subtitle={t.content.videos.subtitle}
        backHref="/lernen"
      />
      <VideoLibrary />
    </Screen>
  );
}
