import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT} from './theme';

/** YouTube-Thumbnail 1280×720 – nur eigene Gestaltung, keine Fremdbilder. */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navy2} 100%)`, fontFamily: FONT, color: '#fff'}}>
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 22, background: C.red}} />
    <div style={{position: 'absolute', left: 70, top: 60, background: C.red, color: '#fff', fontSize: 64, fontWeight: 800, padding: '8px 34px', borderRadius: 16}}>DTB B2</div>
    <div style={{position: 'absolute', left: 70, top: 165, fontSize: 104, fontWeight: 800, lineHeight: 1.04}}>
      Beschwerde-E-Mail
      <br /><span style={{color: '#FFE88A'}}>richtig antworten</span>
    </div>
    <div style={{position: 'absolute', left: 70, top: 400, fontSize: 44, color: '#DCE6FA', lineHeight: 1.3, maxWidth: 760}}>
      Lesen und Schreiben · Methode · Redemittel · Musterbrief
    </div>
    {/* E-Mail-Fenster */}
    <div style={{position: 'absolute', right: 60, top: 440, width: 400, background: '#fff', borderRadius: 22, boxShadow: '0 14px 50px rgba(0,0,0,0.4)', overflow: 'hidden', transform: 'rotate(-3deg)'}}>
      <div style={{background: C.red, height: 54, color: '#fff', fontSize: 28, fontWeight: 800, display: 'flex', alignItems: 'center', padding: '0 22px'}}>! Beschwerde</div>
      <div style={{padding: '22px 26px', color: C.text, fontSize: 28, lineHeight: 1.5}}>
        <b>Sehr geehrte Frau Leon,</b>
        <div style={{marginTop: 10, color: C.grey}}>leider bin ich mit Ihrem Service gar nicht mehr zufrieden …</div>
        <div style={{marginTop: 14, height: 14, background: C.line, borderRadius: 7}} />
        <div style={{marginTop: 10, height: 14, background: C.line, borderRadius: 7, width: '80%'}} />
      </div>
    </div>
    <div style={{position: 'absolute', left: 70, bottom: 50, background: '#fff', borderRadius: 18, padding: 8}}>
      <Img src={staticFile('logo.png')} style={{height: 110, display: 'block', borderRadius: 10}} />
    </div>
  </AbsoluteFill>
);
