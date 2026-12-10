import type {Slide} from './types';
import {K0_K1} from './k0_k1';
import {K2_K3} from './k2_k3';
import {K4_K5} from './k4_k5';
import {K6_K7} from './k6_k7';
import {K8_K10} from './k8_k10';
import {KURZ} from './kurz';

/** Alle Folien der Langfassung (zum Wiederverwenden); kurz.ts überschreibt/ergänzt per ID. */
const LANG: Slide[] = [...K0_K1, ...K2_K3, ...K4_K5, ...K6_K7, ...K8_K10];
const BY_ID: Record<string, Slide> = {...Object.fromEntries(LANG.map((s) => [s.id, s])), ...KURZ};

const patch = (id: string, p: Partial<Slide>): Slide => ({...BY_ID[id], ...p});

/** Kurzfassung: nur die Prüfungsaufgabe „Auf Beschwerden reagieren“ (≈ 17 Min.). */
const ORDER: (string | Slide)[] = [
  'intro', 'fragen', 'wichtig_hinweis',
  // Die Prüfung
  'k1_was_ist_dtb', 'k1_lesen_schreiben', 'k1_zeit', 'k1_bewertung', 'k1_einfach_vs_b2',
  // Aufgabe lesen
  patch('k2_aufgabe', {kapitelStart: true}), 'k2_methode', 'k2_leon', 'k2_leon_tabelle', 'k2_stemmler', 'k2_plan',
  // Redemittel
  'k3_start', 'k3_grund', 'k3_loesung', 'k3_schluss',
  // Grammatik
  'k4_nebensaetze', 'k4_konnektoren', 'k4_passiv', 'k4_konjunktiv', 'k4_formell',
  // Musterantwort
  'k7_antwort', 'k7_analyse_antwort', patch('k7_antwort_analyse', {kapitel: 'Musterantwort'}),
  // Fehler & Tipps
  'k8_fehler_a', 'k8_fehler_b', 'k8_tipps',
  // Quiz
  'k9_q1', 'k9_q2',
  patch('k9_q4', {titel: 'Frage 3 · Welcher Satz ist korrekt?', sprech: BY_ID.k9_q4.sprech.map((t, i) => (i === 0 ? 'Frage drei. Welcher Satz ist korrekt?' : t))}),
  patch('k9_q5', {titel: 'Frage 4 · Was fehlt?', sprech: BY_ID.k9_q5.sprech.map((t) => t.replace('Frage fünf, die schwierigste', 'Frage vier, die schwierigste'))}),
  // Abschluss
  'aufloesung', 'k10_abschluss',
];

export const SLIDES: Slide[] = ORDER.map((o) => (typeof o === 'string' ? BY_ID[o] : o));
export const BRAND = 'ELM Akademie';
export const SERIE = 'DTB B2 · Lesen und Schreiben';
