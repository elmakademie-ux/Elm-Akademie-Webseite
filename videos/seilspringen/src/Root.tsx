import {Composition} from 'remotion';
import {Seil} from './Seil';
import timeline from '../public/timeline.json';

export const RemotionRoot = () => (
  <Composition id="Seil" component={Seil} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(timeline.total * 30)} />
);
