import {Composition} from 'remotion';
import {Aussage} from './Aussage';
import timeline from '../public/timeline.json';

export const RemotionRoot = () => (
  <Composition id="Aussage" component={Aussage} fps={30} width={1080} height={1920}
    durationInFrames={Math.ceil(timeline.total * 30)} />
);
