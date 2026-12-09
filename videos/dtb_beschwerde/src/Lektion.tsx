import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {SlideView} from './components/Slide';
import {TIMELINE} from './timing';

export const Lektion: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Audio src={staticFile('audio/musik.mp3')} volume={0.05} loop />
    {TIMELINE.items.map((it, i) => (
      <Sequence key={it.slide.id} from={it.from} durationInFrames={it.frames} layout="none">
        <Sequence from={0} durationInFrames={it.frames}>
          <SlideView slide={it.slide} starts={it.starts} hasAudio={it.hasAudio} index={i} total={TIMELINE.items.length} />
        </Sequence>
      </Sequence>
    ))}
  </AbsoluteFill>
);
