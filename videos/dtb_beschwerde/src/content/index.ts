import type {Slide} from './types';
import {K0_K1} from './k0_k1';
import {K2_K3} from './k2_k3';
import {K4_K5} from './k4_k5';
import {K6_K7} from './k6_k7';
import {K8_K10} from './k8_k10';
import {KURZ} from './kurz';
import {FEHLER_KURZ, KOMPAKT} from './kompakt';

/** Alle Folien der Langfassung (zum Wiederverwenden); kurz.ts überschreibt/ergänzt per ID. */
const LANG: Slide[] = [...K0_K1, ...K2_K3, ...K4_K5, ...K6_K7, ...K8_K10];
const BY_ID: Record<string, Slide> = {...Object.fromEntries(LANG.map((s) => [s.id, s])), ...KURZ, k8_fehler_kurz: FEHLER_KURZ};

/** Kompaktfassung: nur die Prüfungsaufgabe „Auf Beschwerden reagieren“ (≈ 10–12 Min.). */
const ORDER: string[] = [
  'intro', 'fragen',
  'k2_aufgabe', 'k2_methode', 'k2_leon', 'k2_stemmler', 'k2_plan',
  'k3_start', 'k3_grund', 'k3_loesung', 'k3_schluss',
  'k4_nebensaetze', 'k4_konnektoren', 'k4_konjunktiv', 'k4_formell',
  'k7_antwort', 'k7_analyse_antwort',
  'k8_fehler_kurz',
  'k9_q1', 'k9_q4', 'k9_q5',
  'aufloesung', 'k10_abschluss',
];

export const SLIDES: Slide[] = ORDER.map((id) => ({...BY_ID[id], ...KOMPAKT[id]}) as Slide);
export const BRAND = 'ELM Akademie';
export const SERIE = 'DTB B2 · Lesen und Schreiben';
