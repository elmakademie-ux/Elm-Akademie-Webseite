import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import timeline from '../public/timeline.json';

const FONT = '"Inter", "DejaVu Sans", "Helvetica Neue", Arial, sans-serif';
const SERIF = '"DejaVu Serif", Georgia, serif';
const GOLD = '#e3c27a';
// Afghanische Flaggenfarben als dezente Akzente
const AF = ['#111111', '#be0000', '#007a36'];

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const fadeIO = (f: number, dur: number, n = 12) => interpolate(f, [0, n, dur - n, dur], [0, 1, 1, 0], clamp);

// Filmischer Look: leichte Vignette und Körnung über allem
const Grade = () => (
  <AbsoluteFill style={{pointerEvents: 'none',
    background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
);

const KenBurns = ({src, dur, from = 1.04, to = 1.14, x = 0, y = 0, pos = 'center', contain = false}: any) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], [from, to], clamp);
  const tx = interpolate(f, [0, dur], [0, x], clamp);
  const ty = interpolate(f, [0, dur], [0, y], clamp);
  const img = (
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: contain ? 'contain' : 'cover', objectPosition: pos,
      transform: `scale(${s}) translate(${tx}px, ${ty}px)`, filter: 'contrast(1.04) saturate(1.04)'}} />
  );
  if (!contain) return <AbsoluteFill style={{overflow: 'hidden'}}>{img}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#0b0d12'}}>
      <Img src={staticFile(src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
        filter: 'blur(40px) brightness(0.45)', transform: 'scale(1.2)'}} />
      {img}
    </AbsoluteFill>
  );
};

const Credit = ({text}: {text: string}) => (
  <div style={{position: 'absolute', right: 28, bottom: 26, fontFamily: FONT, fontSize: 20, color: 'rgba(255,255,255,0.75)',
    textShadow: '0 1px 3px rgba(0,0,0,0.8)'}}>{text}</div>
);

const Reveal = ({children, delay = 0, y = 40, style = {}}: any) => {
  const f = useCurrentFrame() - delay;
  const a = interpolate(f, [0, 18], [0, 1], {...clamp, easing: ease});
  return <div style={{opacity: a, transform: `translateY(${(1 - a) * y}px)`, ...style}}>{children}</div>;
};

const Subtitles = ({subs, offset}: {subs: any[]; offset: number}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps + offset;
  const cur = subs.find((s) => t >= s.start && t < s.end);
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', bottom: 330, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(8,10,14,0.72)', color: '#fff', fontFamily: FONT, fontSize: 52, fontWeight: 700,
        padding: '14px 28px', borderRadius: 14, maxWidth: 960, textAlign: 'center', lineHeight: 1.25}}>{cur.text}</div>
    </div>
  );
};

const LowerThird = ({name, sub}: {name: string; sub: string}) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 20], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{position: 'absolute', left: 70, top: 1080, fontFamily: FONT}}>
      <div style={{height: 6, width: 160 * w, background: GOLD, marginBottom: 18, borderRadius: 3}} />
      <Reveal><div style={{color: '#fff', fontSize: 66, fontWeight: 800, textShadow: '0 2px 12px rgba(0,0,0,0.6)'}}>{name}</div></Reveal>
      <Reveal delay={8}><div style={{color: '#e8ecf3', fontSize: 38, fontWeight: 500, marginTop: 10, letterSpacing: 1,
        textShadow: '0 2px 10px rgba(0,0,0,0.6)'}}>{sub}</div></Reveal>
    </div>
  );
};

// Schematische Darstellung: Herzmuskelzellen, die sich gemeinsam rhythmisch zusammenziehen
const Cells = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.1)), 6);
  const cells = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
    const x = c * 150 + (r % 2) * 75 - 20, y = r * 84;
    const delay = (c + r) * 0.02;
    const k = Math.pow(Math.max(0, Math.sin((t - delay) * Math.PI * 2 * 1.1)), 6);
    cells.push(
      <div key={`${r}-${c}`} style={{position: 'absolute', left: x, top: y, width: 140, height: 62, borderRadius: 31,
        background: `rgba(214, 92, 92, ${0.55 + 0.25 * k})`, border: '2px solid rgba(255,190,190,0.7)',
        transform: `scaleX(${1 - 0.12 * k})`, boxShadow: `0 0 ${10 + 20 * k}px rgba(255,120,120,0.45)`}}>
        <div style={{position: 'absolute', left: 58, top: 22, width: 22, height: 18, borderRadius: 9, background: 'rgba(110,30,60,0.8)'}} />
      </div>,
    );
  }
  return (
    <div style={{position: 'absolute', left: 90, top: 600, width: 900, height: 600, overflow: 'hidden', borderRadius: 24,
      background: 'rgba(20,8,12,0.55)', border: '1px solid rgba(255,255,255,0.15)', transform: `scale(${1 + 0.01 * beat})`}}>
      <div style={{position: 'absolute', left: 20, top: 20}}>{cells}</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '10px 24px', background: 'rgba(10,4,6,0.75)', fontFamily: FONT, fontSize: 22, color: 'rgba(255,255,255,0.85)'}}>
        Schematische Darstellung · nicht maßstabsgetreu</div>
    </div>
  );
};

const FlagAccent = () => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 30], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{position: 'absolute', left: 70, top: 960, display: 'flex', gap: 8}}>
      {AF.map((c, i) => <div key={i} style={{width: 90 * w, height: 8, background: c, borderRadius: 4,
        border: c === '#111111' ? '1px solid rgba(255,255,255,0.35)' : 'none'}} />)}
    </div>
  );
};

const Headline = ({lines, top, size = 74}: any) => (
  <div style={{position: 'absolute', left: 70, right: 70, top, fontFamily: FONT}}>
    {lines.map((l: string, i: number) => (
      <Reveal key={i} delay={i * 10}>
        <div style={{color: i === lines.length - 1 ? GOLD : '#fff', fontSize: size, fontWeight: 900, lineHeight: 1.08,
          letterSpacing: 1, textShadow: '0 4px 24px rgba(0,0,0,0.6)'}}>{l}</div>
      </Reveal>
    ))}
  </div>
);

const Scene = ({sc}: {sc: any}) => {
  const {fps} = useVideoConfig();
  const dur = Math.round((sc.end - sc.start) * fps);
  const f = useCurrentFrame();
  let body = null;
  if (sc.kind === 'clip') {
    body = (<>
      <OffthreadVideo src={staticFile('clips/jebran_handy.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <Credit text="Videoausschnitt" />
    </>);
  } else if (sc.kind === 's1') {
    body = (<>
      <KenBurns src="img/portrait.jpg" dur={dur} from={1.0} to={1.12} y={-20} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.8) 100%)'}} />
      <Headline top={1040} lines={['EIN AFGHANISCHER ARZT –', 'EINE BESONDERE', 'ERFOLGSGESCHICHTE']} />
      <Credit text="Foto: Universitätsmedizin Göttingen" />
    </>);
  } else if (sc.kind === 's2') {
    body = (<>
      <OffthreadVideo src={staticFile('clips/jebran_handy.mp4')} startFrom={Math.round(6 * fps)} muted
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + f * 0.0004})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 100%)'}} />
      <LowerThird name="Dr. Ahmad-Fawad Jebran" sub="Herzchirurg | Wissenschaftler | Göttingen" />
      <Credit text="Videoausschnitt" />
    </>);
  } else if (sc.kind === 's3') {
    body = (<>
      <KenBurns src="img/labor.jpg" dur={dur} from={1.05} to={1.2} x={-30} pos="62% 50%" />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.6) 100%)'}} />
      <Headline top={230} size={70} lines={['Herzpflaster', 'aus Stammzellen']} />
      <Reveal delay={20} style={{position: 'absolute', left: 70, right: 70, top: 440}}>
        <div style={{fontFamily: FONT, color: '#eef1f6', fontSize: 40, fontWeight: 500, lineHeight: 1.3, textShadow: '0 2px 10px rgba(0,0,0,0.7)'}}>
          Neue Möglichkeiten der regenerativen Herzmedizin</div>
      </Reveal>
      <Sequence from={Math.round((sc.cues?.cells ?? 5.5) * fps)} layout="none"><Reveal><Cells /></Reveal></Sequence>
      <Credit text="Foto: HNA / Universitätsmedizin Göttingen" />
    </>);
  } else if (sc.kind === 's4') {
    const second = Math.round((sc.cues?.second ?? 6.5) * fps) - 6;
    body = (<>
      <KenBurns src="img/preis.jpg" dur={dur} from={1.0} to={1.08} contain />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.6) 100%)'}} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 250, fontFamily: FONT}}>
        <Sequence durationInFrames={second} layout="none">
          <Award year="2025" name="Wilhelm P. Winterstein-Preis" by="Deutsche Herzstiftung" dur={second} />
        </Sequence>
        <Sequence from={second} layout="none">
          <Award year="2026" name="Ernst-Derra-Preis" by="Deutsche Gesellschaft für Thorax-, Herz- und Gefäßchirurgie" dur={dur - second} />
        </Sequence>
      </div>
      <Credit text="Foto: Deutsche Herzstiftung" />
    </>);
  } else if (sc.kind === 's5') {
    body = (<>
      <KenBurns src="img/portrait.jpg" dur={dur} from={1.12} to={1.0} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.85) 100%)'}} />
      <FlagAccent />
      <Headline top={1000} size={78} lines={['Wissenschaft kennt', 'keine Grenzen.']} />
      <Sequence from={Math.round((sc.cues?.congrats ?? 5) * fps)} layout="none">
        <Reveal style={{position: 'absolute', left: 70, right: 70, top: 1200}}>
          <div style={{fontFamily: SERIF, color: '#fff', fontSize: 54, fontStyle: 'italic', lineHeight: 1.25, textShadow: '0 2px 14px rgba(0,0,0,0.7)'}}>
            Herzlichen Glückwunsch,<br />Dr. Ahmad-Fawad Jebran!</div>
        </Reveal>
      </Sequence>
      <Sequence from={dur - Math.round(1.8 * fps)} layout="none">
        <Reveal style={{position: 'absolute', left: 0, right: 0, bottom: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18}}>
          <Img src={staticFile('logo.png')} style={{height: 70, borderRadius: 8}} />
          <div style={{fontFamily: FONT, color: '#fff', fontSize: 36, fontWeight: 700}}>ELM Akademie</div>
        </Reveal>
      </Sequence>
      <Credit text="Foto: Universitätsmedizin Göttingen" />
    </>);
  }
  return (
    <AbsoluteFill style={{opacity: fadeIO(f, dur, sc.kind === 'clip' ? 1 : 12)}}>
      {body}
      <Grade />
      <Subtitles subs={sc.subs} offset={sc.start} />
      {sc.audio && <Sequence from={Math.round(sc.voiceAt * fps)} layout="none"><Audio src={staticFile(sc.audio)} /></Sequence>}
    </AbsoluteFill>
  );
};

const Award = ({year, name, by, dur}: any) => {
  const f = useCurrentFrame();
  return (
    <div style={{opacity: fadeIO(f, dur, 10)}}>
      <Reveal><div style={{color: GOLD, fontSize: 96, fontWeight: 900, textShadow: '0 4px 20px rgba(0,0,0,0.6)'}}>{year}</div></Reveal>
      <Reveal delay={8}><div style={{color: '#fff', fontSize: 64, fontWeight: 800, lineHeight: 1.1, textShadow: '0 4px 20px rgba(0,0,0,0.6)'}}>{name}</div></Reveal>
      <Reveal delay={16}><div style={{color: '#e8ecf3', fontSize: 34, fontWeight: 500, marginTop: 14, textShadow: '0 2px 10px rgba(0,0,0,0.7)'}}>{by}</div></Reveal>
    </div>
  );
};

export const Jebran = ({scale = 1, withMusic = false}: {scale?: number; withMusic?: boolean}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const f = useCurrentFrame();
  const t = f / fps;
  // Musik unter der Stimme leiser (weich ein- und ausblenden)
  const duck = Math.max(0, ...((timeline as any).voices || []).map(([a, b]: number[]) =>
    interpolate(t, [a - 0.35, a, b, b + 0.6], [0, 1, 1, 0], clamp)));
  const music = interpolate(f, [0, 20, durationInFrames - 60, durationInFrames], [0, 0.55, 0.55, 0], clamp) * (1 - 0.68 * duck);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{width: 1080, height: 1920, transform: `scale(${scale})`, transformOrigin: 'top left'}}>
        {timeline.scenes.map((sc: any) => (
          <Sequence key={sc.id} from={Math.round(sc.start * fps)} durationInFrames={Math.round((sc.end - sc.start) * fps)}>
            <Scene sc={sc} />
          </Sequence>
        ))}
        <Img src={staticFile('logo.png')} style={{position: 'absolute', top: 40, right: 40, height: 56, borderRadius: 6, opacity: 0.9}} />
      </AbsoluteFill>
      {withMusic && <Audio src={staticFile('musik.wav')} volume={() => music} />}
      {timeline.voice && <Audio src={staticFile(timeline.voice)} />}
    </AbsoluteFill>
  );
};
