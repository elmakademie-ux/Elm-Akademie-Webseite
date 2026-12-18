import {continueRender, delayRender} from 'remotion';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import timeline from '../public/timeline.json';

const FONT = '"Inter", "DejaVu Sans", "Helvetica Neue", Arial, sans-serif';
const RED = '#e5484d';
const GOLD = '#e3c27a';
const fontHandle = delayRender('Vazirmatn');
new FontFace('Vazirmatn', `url(${staticFile('fonts/Vazirmatn-Bold.ttf')})`).load()
  .then((f) => { (document as any).fonts.add(f); continueRender(fontHandle); })
  .catch(() => continueRender(fontHandle));

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const fadeIO = (f: number, dur: number, n = 10) => interpolate(f, [0, n, dur - n, dur], [0, 1, 1, 0], clamp);

const Reveal = ({children, delay = 0, y = 40, style = {}}: any) => {
  const f = useCurrentFrame() - delay;
  const a = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  return <div style={{opacity: a, transform: `translateY(${(1 - a) * y}px)`, ...style}}>{children}</div>;
};

// Hintergrund: Bilder aus dem Bericht, stark unscharf und abgedunkelt
const Bg = ({from = 0, dim = 0.45}: {from?: number; dim?: number}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#07090d', overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile('clips/omid.mp4')} muted startFrom={Math.round(from * fps)}
        style={{width: '100%', height: '100%', objectFit: 'cover', filter: `blur(18px) brightness(${dim}) saturate(0.6)`, transform: 'scale(1.15)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

const Subtitles = ({subs}: {subs: any[]}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const cur = subs.find((s) => t >= s.start && t < s.end);
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', bottom: 640, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(8,10,14,0.78)', color: '#fff', fontFamily: FONT, fontSize: 52, fontWeight: 700,
        padding: '14px 28px', borderRadius: 14, maxWidth: 960, textAlign: 'center', lineHeight: 1.25}}>{cur.text}</div>
    </div>
  );
};

const Title = ({text, top = 250}: {text: string; top?: number}) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 18], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top, fontFamily: FONT}}>
      <div style={{height: 8, width: 140 * w, background: RED, borderRadius: 4, marginBottom: 22}} />
      <Reveal><div style={{color: '#fff', fontSize: 76, fontWeight: 900, lineHeight: 1.08, textShadow: '0 4px 24px rgba(0,0,0,0.6)'}}>{text}</div></Reveal>
    </div>
  );
};

const Card = ({c}: {c: any}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.round((c.end - c.start) * fps);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 500, opacity: fadeIO(f, dur, 8), fontFamily: FONT}}>
      <Reveal>
        <div style={{background: 'rgba(12,14,20,0.82)', border: '1px solid rgba(255,255,255,0.14)', borderLeft: `10px solid ${c.quote ? RED : c.proverb ? '#5fbf7f' : GOLD}`,
          borderRadius: 22, padding: '40px 44px'}}>
          {c.quote && <div style={{color: RED, fontSize: 30, fontWeight: 800, letterSpacing: 3, marginBottom: 14}}>ORIGINALZITAT</div>}
          {c.proverb && <div style={{color: '#5fbf7f', fontSize: 30, fontWeight: 800, letterSpacing: 3, marginBottom: 14}}>SPRICHWORT AUS AFGHANISTAN</div>}
          <div style={{color: c.quote ? '#fff' : GOLD, fontSize: c.big.length > 40 ? 58 : c.big.length > 14 ? 70 : 120, fontWeight: c.quote ? 700 : 900,
            fontStyle: c.quote || c.proverb ? 'italic' : 'normal', lineHeight: 1.15}}>{c.big}</div>
          {c.fa && <div style={{fontFamily: 'Vazirmatn', direction: 'rtl', color: '#ffe08a', fontSize: 44, lineHeight: 1.5, marginTop: 18}}>{c.fa}</div>}
          {c.label && <div style={{color: '#fff', fontSize: 42, fontWeight: 600, lineHeight: 1.25, marginTop: 18}}>{c.label}</div>}
          {c.source && <div style={{color: 'rgba(255,255,255,0.7)', fontSize: 24, lineHeight: 1.3, marginTop: 22}}>{c.source}</div>}
        </div>
      </Reveal>
    </div>
  );
};

const Segment = ({s}: {s: any}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.round(s.duration * fps);
  let body = null;
  if (s.kind === 'clip') {
    body = (<>
      <Bg from={s.clipFrom} dim={0.35} />
      <OffthreadVideo src={staticFile('clips/omid.mp4')} startFrom={Math.round(s.clipFrom * fps)}
        style={{position: 'absolute', top: 190, width: 1080, height: 1208}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, height: 70, background: 'rgba(11,13,18,0.85)', display: 'flex', alignItems: 'center',
        paddingLeft: 30, fontFamily: FONT, fontSize: 26, color: 'rgba(255,255,255,0.85)'}}>{s.source}</div>
    </>);
  } else if (s.kind === 'end') {
    body = (<>
      <Bg from={30} dim={0.25} />
      <Reveal style={{position: 'absolute', left: 70, right: 70, top: 720, textAlign: 'center', fontFamily: FONT}}>
        <div style={{color: '#fff', fontSize: 74, fontWeight: 900, lineHeight: 1.1}}>Täter benennen.<br /><span style={{color: GOLD}}>Nicht Völker.</span></div>
      </Reveal>
      <Reveal delay={12} style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20}}>
        <Img src={staticFile('logo.png')} style={{height: 90, borderRadius: 10}} />
        <div style={{fontFamily: FONT, color: '#fff', fontSize: 46, fontWeight: 800}}>ELM Akademie</div>
      </Reveal>
    </>);
  } else {
    const from = {s1: 2, s2: 10, s3: 17, s4: 24, s5: 31}[s.id as 's1'] ?? 0;
    body = (<>
      <Bg from={from} />
      <Title text={s.title} />
      {s.cards.map((c: any, i: number) => (
        <Sequence key={i} from={Math.round(c.start * fps)} durationInFrames={Math.max(1, Math.round((c.end - c.start) * fps))} layout="none">
          <Card c={c} />
        </Sequence>
      ))}
      <div style={{position: 'absolute', right: 28, bottom: 26, fontFamily: FONT, fontSize: 20, color: 'rgba(255,255,255,0.6)'}}>
        Hintergrund: Video von Omid Mouazzen (unscharf)</div>
    </>);
  }
  return (
    <AbsoluteFill style={{opacity: fadeIO(f, dur, s.kind === 'clip' ? 4 : 8)}}>
      {body}
      <Subtitles subs={s.subs} />
      {s.audio && <Sequence from={Math.round(s.voiceAt * fps)} layout="none"><Audio src={staticFile(s.audio)} /></Sequence>}
    </AbsoluteFill>
  );
};

export const Aussage = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {timeline.segments.map((s: any) => (
        <Sequence key={s.id} from={Math.round(s.start * fps)} durationInFrames={Math.round(s.duration * fps)}>
          <Segment s={s} />
        </Sequence>
      ))}
      <Img src={staticFile('logo.png')} style={{position: 'absolute', top: 40, right: 36, height: 52, borderRadius: 6, opacity: 0.9}} />
    </AbsoluteFill>
  );
};
