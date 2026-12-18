import {Composition} from 'remotion';
import {Medien} from './Medien';
import timeline from '../public/timeline.json';

export const RemotionRoot = () => (
  <Composition id="Medien" component={Medien} fps={30} width={1080} height={1920}
    durationInFrames={Math.ceil(timeline.total * 30)} />
);
