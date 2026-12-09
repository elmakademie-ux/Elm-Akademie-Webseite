/**
 * Inhalts-Modell der Lektion.
 *
 * Jede Folie hat einen Sprechtext in Schritten (`sprech`). Schritt k wird gesprochen,
 * und genau dann blendet die Folie das k-te Element ein. So bleiben Stimme und Bild synchron.
 *
 * Inline-Markierung in allen Texten:  {r|Text} rot · {y|Text} gelb · {b|Text} blau · {g|Text} grün
 * Optional mit Schritt-Nummer:        {y2|Text}  → wird erst ab Schritt 2 markiert.
 */
export type Tone = 'r' | 'y' | 'b' | 'g';

export type Item = {text: string; note?: string; at?: number};

export type Layout =
  | {type: 'title'; kicker?: string; titel: string; untertitel?: string}
  | {type: 'kapitel'; nr: string; titel: string; untertitel?: string}
  | {type: 'bullets'; items: Item[]; spalten?: 1 | 2}
  | {type: 'cards'; cards: {label: string; ton?: Tone; phrasen: string[]; hinweis?: string; at?: number}[]}
  | {type: 'table'; kopf: string[]; zeilen: string[][]; breiten?: number[]; at?: number[]}
  | {type: 'compare'; paare: {falsch: string; richtig: string; warum?: string; at?: number}[]; kopfLinks?: string; kopfRechts?: string}
  | {type: 'mail'; label?: string; kopf: {von?: string; an?: string; betreff?: string; info?: string}; absaetze: {text: string; at?: number; ton?: Tone}[]; legende?: {ton: Tone; text: string}[]}
  | {type: 'aufgabe'; absaetze: {text: string; at?: number}[]; mail2?: {kopf: {von: string; an: string; betreff: string; info?: string}; absaetze: {text: string; at?: number}[]}; auftrag?: {text: string; at?: number}}
  | {type: 'flow'; schritte: {nr: string; titel: string; text: string; at?: number}[]; senkrecht?: boolean}
  | {type: 'aufbau'; bausteine: {nr: string; titel: string; text: string; ton?: Tone; at?: number}[]}
  | {type: 'analyse'; kopf?: {betreff?: string}; saetze: {text: string; label: string; ton: Tone; erklaerung: string; at?: number}[]}
  | {type: 'quiz'; frage: string; optionen: string[]; loesung: number; erklaerung: string}
  | {type: 'satzbau'; zeilen: {label: string; teile: {text: string; ton?: Tone}[]; at?: number}[]}
  | {type: 'ende'; titel: string; items: string[]; at?: number[]};

export type Slide = {
  id: string;
  kapitel: string;      // Kapitelname fuer Kopfzeile und YouTube-Kapitel
  titel: string;        // Folientitel (Kopfzeile)
  sprech: string[];     // Sprechtext, ein Eintrag = ein Schritt
  layout: Layout;
  kapitelStart?: boolean; // erste Folie eines Kapitels (fuer Zeitmarken)
};
