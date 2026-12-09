import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, TONE} from '../theme';
import {BRAND, SERIE} from '../content';
import type {Slide as SlideT} from '../content/types';
import {StepProvider, useReveal} from './StepContext';
import {Rich} from './Rich';
import * as L from '../layouts/Layouts';

const Logo: React.FC<{size?: number}> = ({size = 110}) => (
  <div style={{background: '#fff', borderRadius: 18, padding: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.18)'}}>
    <Img src={staticFile('logo.png')} style={{height: size, display: 'block', borderRadius: 10}} />
  </div>
);

const Layout: React.FC<{slide: SlideT}> = ({slide}) => {
  const l = slide.layout;
  const n = slide.sprech.length;
  switch (l.type) {
    case 'bullets': return <L.Bullets l={l} nSprech={n} />;
    case 'cards': return <L.Cards l={l} nSprech={n} />;
    case 'table': return <L.Table l={l} nSprech={n} />;
    case 'compare': return <L.Compare l={l} nSprech={n} />;
    case 'mail': return <L.Mail l={l} nSprech={n} />;
    case 'aufgabe': return <L.Aufgabe l={l} nSprech={n} />;
    case 'flow': return <L.Flow l={l} nSprech={n} />;
    case 'aufbau': return <L.Aufbau l={l} nSprech={n} />;
    case 'analyse': return <L.Analyse l={l} nSprech={n} />;
    case 'quiz': return <L.Quiz l={l} nSprech={n} />;
    case 'satzbau': return <L.Satzbau l={l} nSprech={n} />;
    case 'ende': return <L.Ende l={l} nSprech={n} />;
    default: return null;
  }
};

/** Vollflächige Folien: Titel und Kapitelwechsel */
const Vollbild: React.FC<{slide: SlideT}> = ({slide}) => {
  const l = slide.layout;
  const p = useReveal(0);
  const kicker = l.type === 'title' ? l.kicker : l.type === 'kapitel' ? `Kapitel ${l.nr}` : '';
  const titel = l.type === 'title' || l.type === 'kapitel' ? l.titel : '';
  const sub = l.type === 'title' || l.type === 'kapitel' ? l.untertitel : '';
  return (
    <AbsoluteFill style={{background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navy2} 100%)`, fontFamily: FONT, color: '#fff', justifyContent: 'center', padding: '0 150px'}}>
      <div style={{position: 'absolute', right: 80, top: 70}}><Logo size={130} /></div>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 26, background: C.red}} />
      <div style={{opacity: p, transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`}}>
        <div style={{fontSize: 42, letterSpacing: 4, textTransform: 'uppercase', color: '#9DB4E4', fontWeight: 700}}>{kicker}</div>
        <div style={{fontSize: 130, fontWeight: 800, lineHeight: 1.05, margin: '24px 0 28px'}}>{titel}</div>
        <div style={{width: 220, height: 12, background: C.red, borderRadius: 6, marginBottom: 34}} />
        <div style={{fontSize: 52, color: '#DCE6FA', maxWidth: 1400, lineHeight: 1.3}}>{sub}</div>
      </div>
      <div style={{position: 'absolute', left: 150, bottom: 60, fontSize: 30, color: '#9DB4E4'}}>{BRAND} · {SERIE}</div>
    </AbsoluteFill>
  );
};

export const SlideView: React.FC<{slide: SlideT; starts: number[]; hasAudio: boolean; index: number; total: number}> = ({slide, starts, hasAudio, index, total}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const full = slide.layout.type === 'title' || slide.layout.type === 'kapitel';
  const fade = interpolate(frame, [0, 8, durationInFrames - 8, durationInFrames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <StepProvider starts={starts}>
      <AbsoluteFill style={{opacity: fade}}>
        {hasAudio && <Audio src={staticFile(`audio/${slide.id}.wav`)} />}
        {full ? (
          <Vollbild slide={slide} />
        ) : (
          <AbsoluteFill style={{background: C.bg, fontFamily: FONT}}>
            {/* Kopfzeile */}
            <div style={{height: 150, background: C.navy, display: 'flex', alignItems: 'center', padding: '0 60px', gap: 30, position: 'relative'}}>
              <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: 8, background: C.red}} />
              <div style={{flex: 1}}>
                <div style={{color: '#9DB4E4', fontSize: 28, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase'}}>{slide.kapitel}</div>
                <div style={{color: '#fff', fontSize: 58, fontWeight: 800, lineHeight: 1.15}}>{slide.titel}</div>
              </div>
              <Logo size={86} />
            </div>
            {/* Inhalt */}
            <div style={{position: 'absolute', top: 190, left: 60, right: 60, bottom: 70, display: 'flex', flexDirection: 'column', justifyContent: slide.layout.type === 'table' || slide.layout.type === 'mail' || slide.layout.type === 'aufgabe' ? 'flex-start' : 'center'}}>
              <Layout slide={slide} />
            </div>
            {/* Fußzeile */}
            <div style={{position: 'absolute', left: 60, right: 60, bottom: 16, display: 'flex', alignItems: 'center', gap: 24, fontSize: 24, color: C.grey}}>
              <div style={{flex: 1, height: 8, borderRadius: 4, background: C.line, overflow: 'hidden'}}>
                <div style={{width: `${((index + frame / durationInFrames) / total) * 100}%`, height: '100%', background: C.red}} />
              </div>
              <span>{BRAND} · {SERIE}</span>
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </StepProvider>
  );
};

export const _x = {Rich, TONE};
