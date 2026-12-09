import React from 'react';
import {TONE} from '../theme';
import type {Tone} from '../content/types';
import {useStep} from './StepContext';

/**
 * Rendert Text mit Inline-Markierung: {y|Text} {y2|Text} (ab Schritt 2) und \n als Zeilenumbruch.
 */
export const Rich: React.FC<{text: string; style?: React.CSSProperties}> = ({text, style}) => {
  const {step} = useStep();
  const re = /\{([rygb])(\d*)\|([^}]*)\}/g;
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  const plain = (s: string) =>
    s.split('\n').forEach((line, i, arr) => {
      if (line) nodes.push(<React.Fragment key={`p${k++}`}>{line.replace(/E-Mail/g, 'E\u2011Mail')}</React.Fragment>);
      if (i < arr.length - 1) nodes.push(<br key={`b${k++}`} />);
    });
  while ((m = re.exec(text))) {
    plain(text.slice(last, m.index));
    const tone = m[1] as Tone;
    const from = m[2] ? parseInt(m[2], 10) : 0;
    const on = step >= from;
    nodes.push(
      <span
        key={`h${k++}`}
        style={{
          background: on ? TONE[tone].bg : 'transparent',
          color: on ? TONE[tone].ink : 'inherit',
          fontWeight: 700,
          borderRadius: 8,
          padding: '0 8px',
          margin: '0 -2px',
          boxDecorationBreak: 'clone',
          WebkitBoxDecorationBreak: 'clone',
          transition: 'none',
        }}
      >
        {m[3]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  plain(text.slice(last));
  return <span style={style}>{nodes}</span>;
};
