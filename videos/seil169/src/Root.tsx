import {Composition} from 'remotion';
import {SeilVideo} from './Video';
import {SeilShort} from './Short';
import timeline from '../public/timeline.json';
import timeline60 from '../public/timeline60.json';

const D = Math.ceil(timeline.total * 30);
export const RemotionRoot = () => (
  <>
    <Composition id="SeilVideo" component={SeilVideo} fps={30} width={1920} height={1080} durationInFrames={D} />
    <Composition id="SeilShort" component={SeilShort} fps={30} width={1080} height={1920} durationInFrames={D} />
    <Composition id="SeilShort60" component={SeilShort} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(timeline60.total * 30)}
      defaultProps={{tl: timeline60, musik: 'musik60.wav', sfx: 'sfx60.wav'}} />
    <Composition id="SeilShortDari" component={SeilShort} fps={30} width={1080} height={1920} durationInFrames={D} defaultProps={{dari: true}} />
    <Composition id="SeilShort60Dari" component={SeilShort} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(timeline60.total * 30)}
      defaultProps={{tl: timeline60, musik: 'musik60.wav', sfx: 'sfx60.wav', dari: true}} />
  </>
);
