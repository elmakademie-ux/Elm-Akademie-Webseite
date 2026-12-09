import React from 'react';
import {Composition} from 'remotion';
import {Lektion} from './Lektion';
import {TIMELINE} from './timing';
import {FPS, H, W} from './theme';

export const Root: React.FC = () => (
  <Composition id="Lektion" component={Lektion} durationInFrames={Math.max(1, TIMELINE.total)} fps={FPS} width={W} height={H} />
);
