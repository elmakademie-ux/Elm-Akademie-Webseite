import {Composition} from 'remotion';
import {SeilVideo} from './Video';
import timeline from '../public/timeline.json';

export const RemotionRoot = () => (
  <Composition id="SeilVideo" component={SeilVideo} fps={30} width={1920} height={1080} durationInFrames={Math.ceil(timeline.total * 30)} />
);
