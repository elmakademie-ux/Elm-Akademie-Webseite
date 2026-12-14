import {Composition} from 'remotion';
import {Video} from './Video';
import timeline from '../public/timeline.json';

export const FPS = 30;
export const RemotionRoot = () => (
  <Composition id="Marcin" component={Video} fps={FPS} width={1920} height={1080}
    durationInFrames={Math.ceil(timeline.total * FPS)} />
);
