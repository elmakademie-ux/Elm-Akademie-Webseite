import timeline from "../timelines/tiktok-deutsche.json";
import { P1, P2, P3, P4, P5, P6, P7 } from "./PanelScenes";
import { createTikTok, TikTokTimeline } from "./TikTokVideo";

const T = timeline as unknown as TikTokTimeline;
export const BILDER_FRAMES = T.totalFrames;
/** Wie "tiktok-deutsche", aber mit den Storyboard-Bildern statt der selbst gezeichneten Illustrationen. */
export const BilderVideo = createTikTok(T, { 1: P1, 2: P2, 3: P3, 4: P4, 5: P5, 6: P6, 7: P7 }, 1290);   // Untertitel im Randbereich unter dem Bild
