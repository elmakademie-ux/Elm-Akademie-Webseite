import {Composition} from 'remotion';
import {Jebran} from './Jebran';
import timeline from '../public/timeline.json';

export const RemotionRoot = () => (
  <>
    <Composition id="Jebran" component={Jebran} fps={30} width={1080} height={1920}
      durationInFrames={Math.ceil(timeline.total * 30)} defaultProps={{scale: 1}} />
    <Composition id="Jebran4K" component={Jebran} fps={30} width={2160} height={3840}
      durationInFrames={Math.ceil(timeline.total * 30)} defaultProps={{scale: 2}} />
  </>
);
