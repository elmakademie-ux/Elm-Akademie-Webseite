// Mini-3D-Engine fuer leuchtende Strichzeichnungen (Canvas 2D, eigene Projektion).
// Welt in Metern: x rechts, y oben, z in die Tiefe.
const W = 1080, H = 1920, MITTE_Y = 1090;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const g = cv.getContext('2d');
const WEISS = '#ece6da', GOLD = '#e9b85c', ROT = '#ff4a36', BLAU = '#9fc6ff', DUNKEL = 'rgba(9,9,10,.93)';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k;
const mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const weich = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const aus = k => 1 - Math.pow(1 - clamp(k), 3);
const v3 = { add: (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(...a), norm: a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); } };
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

let K, T = 0, items = [];
function kamera(pos, ziel, fov = 1500) {
  const s = [Math.sin(T * .7) * .018, Math.sin(T * .9 + 1) * .014, 0];
  pos = v3.add(pos, s);
  const f = v3.norm(v3.sub(ziel, pos)), r = v3.norm(v3.cross([0, 1, 0], f)), u = v3.cross(f, r);
  K = { pos, f, r, u, fov };
}
const sicht = p => { const d = v3.sub(p, K.pos); return [v3.dot(d, K.r), v3.dot(d, K.u), v3.dot(d, K.f)]; };
const bild = c => [W / 2 + c[0] / c[2] * K.fov, MITTE_Y - c[1] / c[2] * K.fov, c[2]];
const proj = p => bild(sicht(p));
const NAH = .12;
function wackel(p) { // leichtes "Zittern" wie von Hand gezeichnet
  const b = Math.floor(T * 7), s = p[0] * 13.1 + p[1] * 7.7 + p[2] * 3.3, a = .0035;
  return [p[0] + (hash(s + b) - .5) * a, p[1] + (hash(s + b + 50) - .5) * a, p[2]];
}
function schneiden(cs, zu) {
  const o = [], n = cs.length;
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = cs[i], b = cs[(i + 1) % n], ia = a[2] > NAH, ib = b[2] > NAH;
    if (ia) o.push(a);
    if (ia !== ib) o.push(mix3(a, b, (NAH - a[2]) / (b[2] - a[2])));
  }
  if (!zu && n && cs[n - 1][2] > NAH) o.push(cs[n - 1]);
  return o;
}
const item = (z, f) => items.push({ z, f });
const tiefe = pts => pts.reduce((s, p) => s + sicht(p)[2], 0) / pts.length;
function pfad(pts) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); }

// Linie/Flaeche. o: zu, fuell, col, w (m), a (Alpha), p (0..1 gezeichnet), vor (Sortier-Versatz)
function L(pts, o = {}) {
  const cs = schneiden(pts.map(p => sicht(wackel(p))), o.zu);
  if (cs.length < 2) return;
  const z = cs.reduce((s, c) => s + c[2], 0) / cs.length, ps = cs.map(bild);
  item(z - (o.vor || 0), () => {
    if ((o.p ?? 1) <= 0) return;
    g.globalAlpha = o.a ?? 1; pfad(ps); if (o.zu) g.closePath();
    if (o.fuell) { g.fillStyle = o.fuell === true ? DUNKEL : o.fuell; g.fill(); }
    if (o.col !== null) {
      g.strokeStyle = o.col || WEISS; g.lineWidth = clamp((o.w || .012) * K.fov / z, 1.3, 9);
      if ((o.p ?? 1) < 1) { let l = 0; ps.forEach((p, i) => { if (i) l += Math.hypot(p[0] - ps[i - 1][0], p[1] - ps[i - 1][1]); }); l += 4000 * !!o.zu * 0; g.setLineDash([l * o.p, l * 3]); }
      g.stroke(); g.setLineDash([]);
    }
    g.globalAlpha = 1;
  });
}
const kreis = (c, r, a = [1, 0, 0], b = [0, 1, 0], n = 36, von = 0, bis = 1) =>
  Array.from({ length: n + (bis - von < 1) }, (_, i) => { const w = (von + (bis - von) * i / n) * 2 * Math.PI; return v3.add(v3.add(c, a, Math.cos(w) * r), b, Math.sin(w) * r); });

// Quader mit Mittelpunkt c, Groesse s, Drehung um z (rot) und y (dreh)
function quader(c, s, o = {}) {
  const cr = Math.cos(o.rot || 0), sr = Math.sin(o.rot || 0), cd = Math.cos(o.dreh || 0), sd = Math.sin(o.dreh || 0);
  const P = (x, y, z) => { const X = x * s[0] / 2, Y = y * s[1] / 2, Z = z * s[2] / 2, x1 = X * cr - Y * sr; return [c[0] + x1 * cd + Z * sd, c[1] + X * sr + Y * cr, c[2] - x1 * sd + Z * cd]; };
  const F = [[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]], [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]], [[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]],
    [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]], [[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]], [[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]];
  const z = sicht(c)[2] - (o.vor || 0), fl = [];
  for (const q of F) {
    const p = q.map(a => P(...a)), m = p.reduce((s, v) => v3.add(s, v, .25), [0, 0, 0]);
    if (v3.dot(v3.sub(m, c), v3.sub(K.pos, m)) <= 0) continue;
    const cs = schneiden(p.map(a => sicht(wackel(a))), true); if (cs.length > 2) fl.push(cs.map(bild));
  }
  item(z, () => {
    g.globalAlpha = o.a ?? 1; g.lineJoin = 'round';
    for (const ps of fl) { pfad(ps); g.closePath(); g.fillStyle = 'rgb(9,9,10)'; g.fill(); if (o.fuell) { g.fillStyle = o.fuell; g.fill(); }
      g.strokeStyle = o.col || WEISS; g.lineWidth = clamp((o.w || .012) * K.fov / Math.max(z, .3), 1.3, 8); g.stroke(); }
    if (o.text) { // Schrift auf der Vorderseite (o.seite: 'x' = Seite -x, sonst -z)
      const A = o.seite === 'x' ? [P(-1, 1, 1), P(-1, 1, -1), P(-1, -1, 1)] : [P(-1, 1, -1), P(1, 1, -1), P(-1, -1, -1)];
      flaechentext(A[0], A[1], A[2], o.text, o.tcol || ROT, .5, o.ta ?? 1);
    }
    g.globalAlpha = 1;
  });
}
// Text auf ein Rechteck (Ecken: links oben, rechts oben, links unten) projizieren
function flaechentext(lo, ro, lu, txt, col, hoehe = .5, a = 1, font = '700', links = false, familie = 'Cormorant') {
  const p = [lo, ro, lu].map(proj); if (p.some(q => q[2] < NAH)) return;
  const b = v3.len(v3.sub(ro, lo)) * 400, h = v3.len(v3.sub(lu, lo)) * 400;
  g.save(); g.globalAlpha *= a;
  g.transform((p[1][0] - p[0][0]) / b, (p[1][1] - p[0][1]) / b, (p[2][0] - p[0][0]) / h, (p[2][1] - p[0][1]) / h, p[0][0], p[0][1]);
  g.font = `${font} ${h * hoehe}px ${familie}`; const w = g.measureText(txt).width, k = Math.min(1, b * .9 / w);
  g.translate(links ? 0 : b / 2, h / 2); g.scale(k, k); g.textAlign = links ? 'left' : 'center'; g.textBaseline = 'middle';
  g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 14; g.fillText(txt, 0, h * .03); g.restore();
}
function schein(p, r, col, a = 1, vor = 0) { // additives Leuchten
  const q = proj(p); if (q[2] < NAH) return; const R = r * K.fov / q[2];
  item(q[2] - vor, () => { const G = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], R);
    G.addColorStop(0, `rgba(${col},${.55 * a})`); G.addColorStop(.4, `rgba(${col},${.2 * a})`); G.addColorStop(1, `rgba(${col},0)`);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = G; g.fillRect(q[0] - R, q[1] - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over'; });
}
const WARM = '240,146,62', KALT = '150,185,255', ROTL = '255,50,30';
function kegel(spitze, r0, r1, unten, col, a) { // Lichtkegel
  const o = proj(spitze), u = proj([spitze[0], unten, spitze[2]]); if (o[2] < NAH || u[2] < NAH) return;
  const s = K.fov / o[2], t = K.fov / u[2];
  item(o[2] - .02, () => { g.globalCompositeOperation = 'lighter';
    for (const q of [1, .8, .62]) { const G = g.createLinearGradient(0, o[1], 0, u[1]); G.addColorStop(0, `rgba(${col},${.16 * a})`); G.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = G; g.beginPath(); g.moveTo(o[0] - r0 * s * q, o[1]); g.lineTo(o[0] + r0 * s * q, o[1]); g.lineTo(u[0] + r1 * t * q, u[1]); g.lineTo(u[0] - r1 * t * q, u[1]); g.fill(); }
    g.globalCompositeOperation = 'source-over'; });
}

// Zweigelenk: Ellbogen/Knie zwischen a und b, knickt Richtung k
function gelenk(a, b, l1, l2, k) {
  let d = v3.sub(b, a), D = v3.len(d); if (D > (l1 + l2) * .999) { b = v3.add(a, d, (l1 + l2) * .999 / D); d = v3.sub(b, a); D = v3.len(d); }
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = d.map(v => v / D);
  k = v3.norm(v3.sub(k, n.map(v => v * v3.dot(k, n)))); return [a, v3.add(v3.add(a, n, x), k, h), b];
}
// Figur. o: x,z,huefte,yaw(0 = blickt nach hinten),lehn,lh,rh (Handziele),lf,rf (Fuesse),col,haar,s,kopf[seitlich,vor],licht
function figur(o) {
  const s = o.s || 1, yaw = o.yaw || 0, f = [Math.sin(yaw), 0, Math.cos(yaw)], r = [Math.cos(yaw), 0, -Math.sin(yaw)], y0 = o.y || 0;
  const hue = [o.x, y0 + o.huefte, o.z], lehn = o.lehn ?? .05, col = o.col || WEISS;
  const hals = v3.add(v3.add(hue, [0, .52 * s * Math.cos(lehn), 0]), f, .52 * s * Math.sin(lehn));
  const kp = v3.add(v3.add(v3.add(hals, [0, (o.kh ?? .235) * s, 0]), f, (.03 + (o.kopf?.[1] || 0)) * s), r, (o.kopf?.[0] || 0) * s);
  const kr = .155 * s * (o.kr || 1);
  const schl = v3.add(hals, r, -.12 * s), schr = v3.add(hals, r, .12 * s), hl = v3.add(hue, r, -.08 * s), hr = v3.add(hue, r, .08 * s);
  const standL = o.lf || v3.add([o.x, y0, o.z], r, -.1 * s), standR = o.rf || v3.add([o.x, y0, o.z], r, .1 * s);
  const arm = (a, h, sg) => gelenk(a, h || v3.add(v3.add(a, [0, -.5 * s, 0]), f, .08 * s), .27 * s, .27 * s, v3.add(v3.add([0, -.7, 0], f, -.6), r, sg * .5));
  const bein = (a, b) => gelenk(a, b, .45 * s, .45 * s, v3.add(f, [0, .25, 0]));
  const A = [arm(schl, o.lh, -1), arm(schr, o.rh, 1)], B = [bein(hl, standL), bein(hr, standR)];
  const rumpf = [v3.add(hue, [0, .02, 0]), v3.add(mix3(hue, hals, .5), f, -.02 * s), v3.add(hals, [0, -.02 * s, 0])];
  const P = q => { const c = sicht(q); c[2] = Math.max(c[2], NAH); return bild(c); };
  const z = tiefe([hue, hals]) - (o.vor || 0), sk = K.fov / Math.max(z, .3), lw = clamp(.0135 * sk, 1.6, 8);
  const zv = A.map(a => tiefe([a[1], a[2]])), vorn = zv[0] < zv[1] ? 0 : 1, vz = q => q.map(P);
  item(z, () => {
    g.lineJoin = g.lineCap = 'round'; g.globalAlpha = o.a ?? 1;
    const tube = (list, innen) => { for (const [p, w] of [0, 1].flatMap(i => list.map(l => [l, i]))) { pfad(p[0]); const b = p[1] * s * sk;
      g.lineWidth = w ? Math.max(1, b - 2 * lw) : b; g.strokeStyle = w ? innen : col; g.stroke(); } };
    const innen = o.innen || '#17130f';
    tube([[vz(A[1 - vorn]), .075]], innen);
    tube([...B.map(b => [vz(b), .09]), [vz(rumpf), .2], [[P(schl), P(schr)], .1]], innen);
    tube([[vz(A[vorn]), .075]], '#2a2015');
    const k = P(kp), R = kr * K.fov / k[2], fr = o.fr ?? v3.dot(f, K.r), hin = v3.dot(f, K.f);
    if (o.kopfrot) { g.translate(k[0], k[1]); g.rotate(o.kopfrot); g.translate(-k[0], -k[1]); }
    const haarK = (x, y, rr) => { g.beginPath(); g.arc(k[0] + x * R, k[1] + y * R, rr * R, 0, 7); g.fillStyle = '#1b150e'; g.fill(); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
    if (o.haar === 'dutt') haarK(-fr * .75, -.98, .42);
    if (o.haar === 'zopf') { g.beginPath(); g.moveTo(k[0] - fr * R * .8, k[1] - R * .5); const sx = Math.abs(fr) > .3 ? -Math.sign(fr) : .8;
      g.bezierCurveTo(k[0] + sx * R * 1.9, k[1] - R * .9, k[0] + sx * R * 1.9, k[1] + R * .6, k[0] + sx * R * 1.45, k[1] + R * 1.2);
      g.bezierCurveTo(k[0] + sx * R * 1.4, k[1] + R * .4, k[0] + sx * R * 1.2, k[1], k[0] + sx * R * .85, k[1] + R * .1); g.fillStyle = '#1b150e'; g.fill(); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
    g.beginPath(); g.arc(k[0], k[1], R, 0, 7); const G = g.createRadialGradient(k[0] + (o.licht ?? 0) * R, k[1] + R * .3, R * .1, k[0], k[1], R * 1.1);
    G.addColorStop(0, '#0c0c0d'); G.addColorStop(.75, '#15110d'); G.addColorStop(1, '#4a3315'); g.fillStyle = G; g.fill(); g.strokeStyle = col; g.lineWidth = lw; g.stroke();
    g.lineWidth = lw * .75; // Haarlinie
    if (o.haar && hin < .5) { g.beginPath(); g.moveTo(k[0] - R * .93, k[1] - R * .36); g.quadraticCurveTo(k[0] + fr * R * .9, k[1] - R * .95, k[0] + R * .93, k[1] - R * .36); g.stroke(); }
    if (o.haar === 'kind') { g.beginPath(); g.moveTo(k[0], k[1] - R); g.quadraticCurveTo(k[0] + R * .1, k[1] - R * 1.5, k[0] + R * .5, k[1] - R * 1.35); g.stroke(); }
    if (hin < .45 && o.mund !== null) { // schlichte Mimik: Augen + Mund
      const ex = k[0] + fr * R * .42, hv = clamp(1 - Math.abs(fr) * .55, .4, 1); g.fillStyle = col; const zu = o.zu || (T * .37 + o.x) % 1 < .035;
      for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(ex + sg * R * .3 * hv, k[1] - R * .02 + (o.blick || 0) * R, R * .062, zu ? R * .015 : R * .085, 0, 0, 7); g.fill(); }
      const m = o.mund ?? 0, my = k[1] + R * .42 + (o.blick || 0) * R, mw = R * .24 * hv, sp = o.spricht || 0;
      g.beginPath(); if (sp > .05) { g.ellipse(ex, my, mw * .75, R * (.03 + .13 * sp), 0, 0, 7); g.fill(); }
      else { g.moveTo(ex - mw, my - m * R * .1); g.quadraticCurveTo(ex, my + m * R * .2, ex + mw, my - m * R * .1); g.stroke(); } }
    g.globalAlpha = 1;
  });
  return { kopf: kp, hals };
}

// ---------------------------------------------------------- Hintergrund, Nachbearbeitung, Text
const neu = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rauch = neu(540, 960), korn = neu(256, 256), klein = neu(W / 4, H / 4);
{ const r = rauch.getContext('2d'); for (let i = 0; i < 90; i++) { const x = hash(i) * 540, y = hash(i + 200) * 960, R = 40 + hash(i + 400) * 130, G = r.createRadialGradient(x, y, 0, x, y, R);
    G.addColorStop(0, `rgba(120,118,112,${.02 + .035 * hash(i + 600)})`); G.addColorStop(1, 'rgba(120,118,112,0)'); r.fillStyle = G; r.fillRect(x - R, y - R, 2 * R, 2 * R); }
  const k = korn.getContext('2d'), d = k.createImageData(256, 256); for (let i = 0; i < 65536; i++) { d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = hash(i * .731) * 13; } k.putImageData(d, 0, 0); }
function start() { items = []; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#060607'; g.fillRect(0, 0, W, H);
  g.drawImage(rauch, -40 + Math.sin(T * .13) * 40, -40 + Math.cos(T * .1) * 40, W + 80, H + 80); }
function malen() { items.sort((a, b) => b.z - a.z); for (const i of items) { g.save(); i.f(); g.restore(); } }
function nachher(ton, a) {
  const k = klein.getContext('2d'); k.globalCompositeOperation = 'copy'; k.filter = 'blur(7px)'; k.drawImage(cv, 0, 0, W / 4, H / 4); k.filter = 'none';
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6; g.drawImage(klein, 0, 0, W, H); g.globalAlpha = 1;
  if (ton) { const G = g.createRadialGradient(W / 2, 1050, 0, W / 2, 1050, 900); G.addColorStop(0, `rgba(${ton},${a})`); G.addColorStop(1, `rgba(${ton},0)`); g.fillStyle = G; g.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = 'source-over';
  let G = g.createRadialGradient(W / 2, 1000, 420, W / 2, 1000, 1080); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, 'rgba(0,0,0,.92)'); g.fillStyle = G; g.fillRect(0, 0, W, H);
  G = g.createLinearGradient(0, 1300, 0, 1560); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = G; g.fillRect(0, 1300, W, 620);
  g.fillStyle = g.createPattern(korn, 'repeat'); const b = Math.floor(T * 12); g.save(); g.translate(-hash(b) * 256, -hash(b + 9) * 256); g.fillRect(0, 0, W + 256, H + 256); g.restore();
}
function wort(txt, x, y, font, col, k, glanz) { // Wort blendet weich und unscharf ein
  g.save(); g.font = font; g.globalAlpha = aus(k); if (k < 1) g.filter = `blur(${((1 - aus(k)) * 16).toFixed(1)}px)`;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; y += (1 - aus(k)) * 18;
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 18; g.fillStyle = col; g.fillText(txt, x, y);
  if (glanz) { g.shadowColor = glanz; g.shadowBlur = 34; g.fillText(txt, x, y); } g.restore();
}
// Tafeln aus "text" zerlegen: || Tafel, | Zeile, *rot*, _gold_
function tafeln(z) { let i = 0; return z.text.split('||').map(b => b.split('|').map(r => { let art = null; return r.trim().split(/\s+/).map(w => {
  if (/^[*_]/.test(w)) art = w[0]; const a = art; if (/[*_]\W*$/.test(w.slice(a ? 1 : 0)) || (a && w.slice(1).includes(a))) art = null;
  return { t: w.replace(/[*_]/g, ''), art: a, ...z.woerter[i++] }; }); })); }
function grosstext(z, ende) {
  if (z.gross === false) return; const B = z._b ||= tafeln(z);
  B.forEach((b, n) => {
    const a = b[0][0].a - .06, e = n + 1 < B.length ? B[n + 1][0][0].a - .06 : Math.min(ende, z.t1 + .75); if (T < a || T >= e) return;
    const weg = clamp((e - T) / .14), rows = b.map(r => { const f = r.some(w => w.art) ? 700 : 600; g.font = `${f} 100px Cormorant`; const lw = r.reduce((s, w) => s + g.measureText(w.t).width, 0) + (r.length - 1) * 24;
      return { r, f, lw, gr: Math.min(r.some(w => w.art) ? 178 : 132, 900 / lw * 100) }; });
    const hoehe = rows.reduce((s, q) => s + q.gr * .98, 0); let y = 520 - hoehe / 2;
    g.save(); const G = g.createRadialGradient(W / 2, 500, 50, W / 2, 500, 620); G.addColorStop(0, `rgba(0,0,0,${.62 * weg})`); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(0, 0, W, 1120); g.restore();
    const zoom = 1 + .035 * clamp((T - a) / 3); g.save(); g.translate(W / 2, 520); g.scale(zoom, zoom); g.translate(-W / 2, -520);
    for (const q of rows) { y += q.gr * .98; const s = q.gr / 100; let x = W / 2 - q.lw * s / 2;
      for (const w of q.r) { g.font = `${q.f} 100px Cormorant`; const ww = g.measureText(w.t).width * s, k = (T - w.a + .06) / .26;
        if (k > 0) { const c = w.art === '*' ? '#ff4a36' : w.art === '_' ? '#ffd787' : '#f6f0e4'; g.globalAlpha = 1; wort(w.t, x, y - q.gr * .22, `${q.f} ${q.gr}px Cormorant`, c, Math.min(k, 1) * (weg < 1 ? weg : 1), w.art && (w.art === '*' ? 'rgba(255,50,30,.75)' : 'rgba(255,190,80,.6)')); }
        x += ww + 24 * s; } }
    g.restore();
  });
}
function untertitel(z, ende) {
  if (z.gross === false) return; // Satz steht schon gross im Heft
  const st = z._u ||= tafeln(z).flatMap(b => { const w = b.flat(), len = a => a.map(q => q.t).join(' ').length; if (len(w) <= 34) return [w]; // lange Tafel moeglichst gleichmaessig teilen
    let best = 1; for (let i = 1; i < w.length; i++) if (Math.abs(len(w.slice(0, i)) - len(w.slice(i))) < Math.abs(len(w.slice(0, best)) - len(w.slice(best)))) best = i; return [w.slice(0, best), w.slice(best)]; });
  st.forEach((c, n) => { const a = c[0].a - .1, e = n + 1 < st.length ? st[n + 1][0].a - .1 : Math.min(ende, z.t1 + .4); if (T < a || T >= e) return;
    g.save(); g.font = '700 50px Inter'; g.textBaseline = 'alphabetic'; const sp = 13, l = c.map(w => g.measureText(w.t).width); let x = W / 2 - (l.reduce((s, v) => s + v, 0) + sp * (c.length - 1)) / 2;
    { const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, 'rgba(0,0,0,.5)'); G.addColorStop(.5, 'rgba(0,0,0,.36)'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(W / 2, 1415); g.scale(W / 2 - x + 130, 75); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.restore(); }
    g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 14; c.forEach((w, i) => { const an = T >= w.a - .04; g.fillStyle = !an ? 'rgba(255,255,255,.42)' : T < w.b + .05 ? '#ffe08a' : '#fff'; for (let q = 0; q < 2; q++) g.fillText(w.t, x, 1432); x += l[i] + sp; }); g.restore(); });
}
