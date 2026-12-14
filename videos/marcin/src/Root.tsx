import {Composition} from 'remotion';
import {Video} from './Video';
import timeline from '../public/timeline.json';
import timelineShort from '../public/timeline_short.json';

export const FPS = 30;
export const RemotionRoot = () => (
  <>
    <Composition id="Marcin" component={Video} fps={FPS} width={1920} height={1080}
      durationInFrames={Math.ceil(timeline.total * FPS)} defaultProps={{timeline, vertical: false}} />
    <Composition id="MarcinShort" component={Video} fps={FPS} width={1080} height={1920}
      durationInFrames={Math.ceil(timelineShort.total * FPS)} defaultProps={{timeline: timelineShort, vertical: true}} />
  </>
);
