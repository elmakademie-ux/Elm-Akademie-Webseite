import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {createContext, useContext} from 'react';
import {Scene3D} from './Scene3D';

const FONT = '"Inter", "DejaVu Sans", "Helvetica Neue", Arial, sans-serif';
const BLUE = '#1e5ab4';
const GOLD = '#e8b54a';
const FADE = 12;
export const Vert = createContext(false);

const fadeInOut = (frame: number, dur: number) =>
  interpolate(frame, [0, FADE, dur - FADE, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Brand = () => (
  <div style={{position: 'absolute', top: 36, right: 48, display: 'flex', alignItems: 'center', gap: 14, opacity: 0.9}}>
    <Img src={staticFile('logo.png')} style={{height: 54, borderRadius: 6}} />
  </div>
);

const Subtitles = ({subs}: {subs: any[]}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const v = useContext(Vert);
  const cur = subs.find((s) => t >= s.start - 0.05 && t <= s.end + 0.25);
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', bottom: v ? 330 : 70, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(5,8,15,0.78)', color: 'white', fontFamily: FONT, fontSize: v ? 54 : 46, fontWeight: 700,
        padding: '16px 30px', borderRadius: 14, maxWidth: v ? 960 : 1500, textAlign: 'center', lineHeight: 1.3}}>
        {cur.text}
      </div>
    </div>
  );
};

const Card = ({c}: {c: any}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.round((c.end - c.start + 2.5) * fps);
  const a = fadeInOut(frame, dur);
  const y = interpolate(frame, [0, FADE], [30, 0], {extrapolateRight: 'clamp'});
  const v = useContext(Vert);
  return (
    <div style={{position: 'absolute', right: v ? 70 : 110, top: v ? 640 : 230, width: v ? 940 : 720, opacity: a, transform: `translateY(${y}px)`,
      background: 'rgba(255,255,255,0.96)', borderLeft: `14px solid ${BLUE}`, borderRadius: 18, padding: '34px 40px',
      fontFamily: FONT, boxShadow: '0 20px 60px rgba(0,0,0,0.45)'}}>
      <div style={{fontSize: c.big.length > 14 ? 54 : 92, fontWeight: 800, color: BLUE, lineHeight: 1.1}}>{c.big}</div>
      {c.label && <div style={{fontSize: 32, fontWeight: 600, color: '#1b2233', marginTop: 14, lineHeight: 1.3}}>{c.label}</div>}
      {c.source && <div style={{fontSize: 22, color: '#5b6475', marginTop: 18}}>{c.source}</div>}
    </div>
  );
};

// Hintergrund: Standbild von Marcin aus dem Podcast, langsam gezoomt und abgedunkelt
const PHOTOS = ['bg/ff_4.png', 'bg/ff_15.png', 'bg/ff_26.png'];
const PhotoBg = ({idx}: {idx: number}) => {
  const frame = useCurrentFrame();
  const scale = 1.05 + frame * 0.0004;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#070b14'}}>
      <Img src={staticFile(PHOTOS[idx % PHOTOS.length])} style={{width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${scale})`, filter: 'blur(3px) brightness(0.55) saturate(0.85)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,11,20,0.55) 0%, rgba(7,11,20,0.15) 40%, rgba(7,11,20,0.7) 100%)'}} />
    </AbsoluteFill>
  );
};

const Speech = ({seg}: {seg: any}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const audio = useAudioData(staticFile(seg.audio));
  let level = 0;
  if (audio) {
    const v = visualizeAudio({fps, frame, audioData: audio, numberOfSamples: 16});
    level = Math.min(1, (v.slice(0, 6).reduce((a, b) => a + b, 0) / 6) * 4);
  }
  const titleA = interpolate(frame, [6, 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const v = useContext(Vert);
  const isQuote = !!seg.quote;
  return (
    <AbsoluteFill>
      <PhotoBg idx={seg.id.length + seg.id.charCodeAt(seg.id.length - 1)} />
      <AbsoluteFill style={{opacity: 0.55}}>
        <Scene3D look={isQuote ? 'intro' : seg.look} level={level} transparent />
      </AbsoluteFill>
      <AbsoluteFill style={{background: v ? 'rgba(7,11,20,0.15)' : 'linear-gradient(90deg, rgba(7,11,20,0.75) 0%, rgba(7,11,20,0.1) 55%, rgba(7,11,20,0) 100%)'}} />
      <div style={{position: 'absolute', left: v ? 70 : 110, top: v ? 230 : 120, opacity: titleA, fontFamily: FONT}}>
        <div style={{color: GOLD, fontSize: v ? 34 : 26, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase'}}>{isQuote ? 'Originalzitat' : 'Gegenrede'}</div>
        <div style={{color: 'white', fontSize: v ? 78 : 64, fontWeight: 800, marginTop: 10, maxWidth: v ? 940 : 900, lineHeight: 1.1}}>{seg.title}</div>
        <div style={{width: 120, height: 6, background: BLUE, marginTop: 24, borderRadius: 3}} />
      </div>
      {isQuote && (
        <div style={{position: 'absolute', left: v ? 70 : 110, right: v ? 70 : 110, top: v ? 620 : 330, opacity: titleA, fontFamily: FONT,
          background: 'rgba(255,255,255,0.96)', borderLeft: `14px solid ${GOLD}`, borderRadius: 18, padding: '36px 42px'}}>
          <div style={{fontSize: v ? 48 : 44, fontWeight: 700, color: '#1b2233', lineHeight: 1.35, fontStyle: 'italic'}}>{seg.quote.text}</div>
          <div style={{fontSize: v ? 26 : 24, color: '#5b6475', marginTop: 22}}>{seg.quote.source}</div>
          <div style={{fontSize: v ? 22 : 20, color: '#8a92a3', marginTop: 6}}>Wortlaut nach den YouTube-Untertiteln</div>
        </div>
      )}
      {!isQuote && seg.cards.map((c: any, i: number) => (
        <Sequence key={i} from={Math.round(c.start * fps)} durationInFrames={Math.round((c.end - c.start + 2.5) * fps)} layout="none">
          <Card c={c} />
        </Sequence>
      ))}
      {!isQuote && <Subtitles subs={seg.subs} />}
      <Audio src={staticFile(seg.audio)} />
    </AbsoluteFill>
  );
};

// Statt der unkenntlich gemachten Flugzeug-Bilder: Foto von Marcin (scharf, langsamer Zoom)
const ClipPhoto = ({from}: {from: number}) => {
  const frame = useCurrentFrame() - from;
  const a = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: a, overflow: 'hidden', background: '#070b14'}}>
      <Img src={staticFile('bg/ff_15.png')} style={{width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${1.08 + frame * 0.0006})`, filter: 'brightness(0.8)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,11,20,0.35) 0%, rgba(7,11,20,0) 35%, rgba(7,11,20,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

const Clip = ({seg}: {seg: any}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const v = useContext(Vert);
  const a = interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {seg.missing ? (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT, color: '#9aa6bd', fontSize: 44}}>
          Originalausschnitt [{seg.stamp}] folgt
        </AbsoluteFill>
      ) : (
        <OffthreadVideo src={staticFile(seg.file)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      )}
      {seg.photo_from != null && frame >= seg.photo_from * fps && <ClipPhoto from={Math.round(seg.photo_from * fps)} />}
      <div style={{position: 'absolute', left: 60, top: v ? 150 : 50, opacity: a, fontFamily: FONT, background: 'rgba(5,8,15,0.78)',
        padding: '16px 26px', borderRadius: 12, borderLeft: `8px solid ${GOLD}`, maxWidth: v ? 960 : 1400}}>
        <div style={{color: 'white', fontSize: v ? 40 : 32, fontWeight: 700}}>{seg.label}</div>
        <div style={{color: '#c9d2e3', fontSize: v ? 26 : 22, marginTop: 6}}>{seg.source}{seg.stamp ? ` · [${seg.stamp}]` : ''}</div>
      </div>
      {seg.subs && seg.subs.length > 0 && <Subtitles subs={seg.subs} />}
    </AbsoluteFill>
  );
};

const End = () => {
  const frame = useCurrentFrame();
  const a = (d: number) => interpolate(frame, [d, d + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Scene3D look="gemeinschaft" />
      <AbsoluteFill style={{background: 'rgba(7,11,20,0.55)', justifyContent: 'center', alignItems: 'center', fontFamily: FONT, textAlign: 'center'}}>
        <div style={{color: 'white', fontSize: useContext(Vert) ? 64 : 76, fontWeight: 800, opacity: a(5), letterSpacing: 2}}>EINZELNE TÄTER.</div>
        <div style={{color: 'white', fontSize: useContext(Vert) ? 64 : 76, fontWeight: 800, opacity: a(25), letterSpacing: 2}}>INDIVIDUELLE VERANTWORTUNG.</div>
        <div style={{color: GOLD, fontSize: useContext(Vert) ? 64 : 76, fontWeight: 800, opacity: a(45), letterSpacing: 2, marginTop: 20}}>KEINE KOLLEKTIVE SCHULD.</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 70, opacity: a(70)}}>
          <Img src={staticFile('logo.png')} style={{height: 80, borderRadius: 8}} />
          <div style={{color: 'white', fontSize: 40, fontWeight: 700}}>ELM Akademie</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Video = ({timeline, vertical = false}: {timeline: any; vertical?: boolean}) => {
  const {fps} = useVideoConfig();
  return (
    <Vert.Provider value={vertical}>
    <AbsoluteFill style={{background: '#070b14'}}>
      {timeline.segments.map((seg: any) => {
        const from = Math.round(seg.start * fps);
        const dur = Math.round(seg.duration * fps);
        return (
          <Sequence key={seg.id} from={from} durationInFrames={dur}>
            <FadeWrap dur={dur}>
              {seg.kind === 'speech' ? <Speech seg={seg} /> : seg.kind === 'clip' ? <Clip seg={seg} /> : <End />}
            </FadeWrap>
          </Sequence>
        );
      })}
      <Brand />
    </AbsoluteFill>
    </Vert.Provider>
  );
};

const FadeWrap = ({dur, children}: {dur: number; children: any}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{opacity: fadeInOut(frame, dur)}}>{children}</AbsoluteFill>;
};
