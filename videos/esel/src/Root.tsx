import {Composition} from 'remotion';
import {Fabel} from './Fabel';
import TL from '../public/timeline.json';

export const RemotionRoot = () => (
  <Composition id="Fabel" component={Fabel} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TL.total * 30)} />
);
