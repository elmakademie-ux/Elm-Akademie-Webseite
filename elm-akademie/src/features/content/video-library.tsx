import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Button, Card, ChoiceGroup, Notice } from '@/components/ui';
import { t } from '@/i18n';
import { radius, spacing } from '@/theme';

import { videoCategories, videoUrl, type LessonVideo } from './videos';

function Player({ url }: { url: string }) {
  const player = useVideoPlayer(url, (instance) => {
    instance.loop = false;
  });
  return <VideoView player={player} style={styles.video} nativeControls contentFit="contain" />;
}

function VideoCard({ video }: { video: LessonVideo }) {
  const [open, setOpen] = useState(false);
  const url = videoUrl(video.file);
  return (
    <Card>
      <View style={styles.stack}>
        <View style={styles.head}>
          <AppText variant="subheading" style={styles.headText}>
            {video.title}
          </AppText>
          {video.level && <Badge label={video.level} />}
        </View>
        {!url ? (
          <AppText variant="small" color="textMuted">
            {t.content.videos.noUrl}
          </AppText>
        ) : open ? (
          <Player url={url} />
        ) : (
          <Button
            title={t.content.videos.play}
            icon="play"
            variant="secondary"
            onPress={() => setOpen(true)}
          />
        )}
      </View>
    </Card>
  );
}

export function VideoLibrary() {
  const [filter, setFilter] = useState<string>('all');
  const text = t.content.videos;
  const total = videoCategories.reduce((sum, category) => sum + category.videos.length, 0);
  const shown = videoCategories.filter((category) => filter === 'all' || category.id === filter);

  return (
    <>
      {!videoUrl('x') && <Notice message={text.noUrl} />}
      <ChoiceGroup
        label={text.filter}
        hideLabel
        layout="chips"
        value={filter}
        onChange={setFilter}
        choices={[
          { value: 'all', title: text.all(total) },
          ...videoCategories.map((category) => ({
            value: category.id,
            title: `${category.title} (${category.videos.length})`,
          })),
        ]}
      />
      {shown.map((category) => (
        <View key={category.id} style={styles.stack}>
          <AppText variant="heading" headingLevel={2}>
            {category.title}
          </AppText>
          {category.videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headText: { flex: 1 },
  video: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.md, backgroundColor: '#000' },
});
