import {Composition} from 'remotion';
import {SeilVideo} from './Video';
import {SeilShort} from './Short';
import timeline from '../public/timeline.json';

const D = Math.ceil(timeline.total * 30);
export const RemotionRoot = () => (
  <>
    <Composition id="SeilVideo" component={SeilVideo} fps={30} width={1920} height={1080} durationInFrames={D} />
    <Composition id="SeilShort" component={SeilShort} fps={30} width={1080} height={1920} durationInFrames={D} />
  </>
);
