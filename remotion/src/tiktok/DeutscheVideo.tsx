import timeline from "../timelines/tiktok-deutsche.json";
import { D1, D2, D3, D4, D5, D6, D7 } from "./DeutscheScenes";
import { createTikTok, TikTokTimeline } from "./TikTokVideo";

const T = timeline as unknown as TikTokTimeline;
export const DEUTSCHE_FRAMES = T.totalFrames;
/** TikTok "Woran erkennt man einen Deutschen?" (ca. 60 s): Hook, 5 Beobachtungen, Kommentar-Aufruf. */
export const DeutscheVideo = createTikTok(T, { 1: D1, 2: D2, 3: D3, 4: D4, 5: D5, 6: D6, 7: D7 });
