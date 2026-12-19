// Hauptkomposition: Szenen mit Überblendung, Stimme, Musik (unter der Stimme leiser), Soundeffekte, Untertitel.
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from '../public/timeline.json';
import {SCENES} from './Scenes';
import {Subtitles, clamp} from './ui';

const XF = 12; // Überblendung in Bildern

const SceneWrap = ({seg}: {seg: any}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.round(seg.duration * fps);
  const t = f / fps;
  const S = SCENES[seg.id];
  const o = interpolate(f, [0, XF, dur, dur + XF], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{opacity: seg.id === 'intro' ? interpolate(f, [0, 20, dur, dur + XF], [0, 1, 1, 0], clamp) : o}}>
      <S t={t} seg={seg} />
      <Subtitles lines={seg.lines} t={t} />
    </AbsoluteFill>
  );
};

export const SeilVideo = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const f = useCurrentFrame();
  const T = f / fps;
  const duck = Math.max(0, ...timeline.segments.map((s: any) =>
    interpolate(T, [s.start + s.voiceAt - 0.4, s.start + s.voiceAt, s.start + s.voiceEnd, s.start + s.voiceEnd + 0.8], [0, 1, 1, 0], clamp)));
  const music = interpolate(f, [0, 30, durationInFrames - 60, durationInFrames], [0, 1, 1, 0], clamp) * (0.42 - 0.3 * duck);
  return (
    <AbsoluteFill style={{background: '#071027'}}>
      {timeline.segments.map((s: any) => (
        <Sequence key={s.id} from={Math.round(s.start * fps)} durationInFrames={Math.round(s.duration * fps) + XF}>
          <SceneWrap seg={s} />
        </Sequence>
      ))}
      <Img src={staticFile('logo.png')} style={{position: 'absolute', top: 36, right: 40, height: 58, borderRadius: 6, opacity: 0.9}} />
      <div style={{position: 'absolute', left: 40, top: 44, fontFamily: 'Inter, DejaVu Sans, sans-serif', fontSize: 18, color: 'rgba(255,255,255,0.45)'}}>
        3D-Animation KI-generiert (Google Flow) · Schematische Darstellung</div>
      {timeline.segments.map((s: any) => (
        <Sequence key={`v${s.id}`} from={Math.round((s.start + s.voiceAt) * fps)} layout="none"><Audio src={staticFile(s.audio)} /></Sequence>
      ))}
      <Audio src={staticFile('musik.wav')} volume={() => music} />
      <Audio src={staticFile('sfx.wav')} volume={0.8} />
    </AbsoluteFill>
  );
};
