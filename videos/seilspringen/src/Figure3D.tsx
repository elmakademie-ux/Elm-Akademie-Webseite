import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import * as THREE from 'three';

// Welt-Einheiten = Pixel; Ursprung = Bildmitte (540, 960); y nach oben.
export const FLOOR_Y = -600;
export const L1 = 225, L2 = 225, FOOT_H = 24;
export const YAW = -0.32; // leicht gedreht, damit die Figur plastisch wirkt
const rad = (d: number) => (d * Math.PI) / 180;

export function pose(t: number, knee: number, period: number) {
  const p = (t / period) % 1;
  const contact = 0.36;
  const k = p < contact ? knee * Math.sin((Math.PI * p) / contact) + 3 : 3;
  const air = p < contact ? 0 : 46 * Math.sin((Math.PI * (p - contact)) / (1 - contact));
  const phi = 2 * Math.PI * (p - (contact + (1 - contact) / 2)) + Math.PI / 2;
  const landing = p < contact ? Math.sin((Math.PI * p) / contact) : 0;
  return {k, air, phi, landing};
}

export function kneeScreen(t: number, knee: number, period: number) {
  const {k, air} = pose(t, knee, period);
  const hipY = FLOOR_Y + FOOT_H + (L1 + L2) * Math.cos(rad(k)) + air;
  const kx = Math.sin(rad(k)) * L1, ky = hipY - Math.cos(rad(k)) * L1;
  return [540 + kx * Math.cos(YAW), 960 - ky, k] as const;
}

// Rotationskörper aus Radius-Profil (t von 0 = Gelenk oben bis 1 = unten)
function lathe(len: number, prof: number[], seg = 28) {
  const pts: THREE.Vector2[] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = u * (prof.length - 1);
    const a = Math.floor(x), b = Math.min(prof.length - 1, a + 1), f = x - a;
    const s = f * f * (3 - 2 * f);
    let r = prof[a] * (1 - s) + prof[b] * s;
    if (i === 0 || i === n) r = Math.max(0.5, r * 0.15);
    pts.push(new THREE.Vector2(r, -u * len));
  }
  return new THREE.LatheGeometry(pts, seg);
}

const useGeo = () => useMemo(() => ({
  thigh: lathe(L1 + 22, [36, 50, 52, 48, 40, 32, 24]),
  quad: lathe(L1 * 0.8, [18, 28, 30, 24, 14]),
  calf: lathe(L2 * 0.7, [22, 36, 38, 28, 16]),
  shin: lathe(L2 + 6, [18, 16, 14, 12, 10, 10]),
  torsoLow: lathe(150, [62, 56, 50, 54, 60].reverse()),
  chest: lathe(170, [52, 66, 72, 70, 60].reverse()),
  upperArm: lathe(156, [24, 24, 25, 21, 16]),
  forearm: lathe(140, [19, 21, 17, 13, 10]),
  neck: lathe(54, [19, 19, 22]),
  bone: lathe(1, [1, 0.8, 0.8, 0.8, 1]),
  sphere: new THREE.SphereGeometry(1, 40, 28),
}), []);

const Limb = ({geo, mat, pos = [0, 0, 0], scale = [1, 1, 1]}: any) => (
  <mesh geometry={geo} material={mat} position={pos} scale={scale} />
);

const Leg = ({k, z, g, m, calfGlow, shinGlow, legGlow}: any) => {
  const glowMat = (base: THREE.MeshPhysicalMaterial, v: number) => {
    const mm = base.clone();
    mm.emissive = new THREE.Color('#ff7a1a');
    mm.emissiveIntensity = v * 0.9;
    return mm;
  };
  const calfMat = Math.max(calfGlow, legGlow) > 0.01 ? glowMat(m.muscle, Math.max(calfGlow, legGlow)) : m.muscle;
  const thighMat = legGlow > 0.01 ? glowMat(m.muscle, legGlow) : m.muscle;
  return (
    <group position={[0, 0, z]} rotation={[0, 0, rad(k)]}>
      {/* Oberschenkel */}
      {m.xray && <mesh geometry={g.bone} material={m.bone} scale={[8, L1, 8]} />}
      <Limb geo={g.thigh} mat={thighMat} pos={[-4, 10, 0]} scale={[0.95, 1, 0.9]} />
      <Limb geo={g.quad} mat={thighMat} pos={[16, -20, 0]} scale={[0.8, 1, 0.75]} />
      <group position={[0, -L1, 0]} rotation={[0, 0, rad(-2 * k)]}>
        {/* Knie */}
        <mesh geometry={g.sphere} material={m.bone} position={[8, 0, 0]} scale={[14, 16, 14]} />
        <mesh geometry={g.bone} material={m.bone} position={[-14, -40, 0]} scale={[4, L2 * 0.75, 4]} />
        {/* Unterschenkel */}
        {m.xray && <mesh geometry={g.bone} material={m.bone} position={[2, 0, 0]} scale={[7, L2, 7]} />}
        <Limb geo={g.shin} mat={shinGlow > 0.01 ? glowMat(m.muscle, shinGlow) : m.muscle} pos={[4, -4, 0]} scale={[0.85, 1, 0.85]} />
        <Limb geo={g.calf} mat={calfMat} pos={[-12, -14, 0]} scale={[0.95, 1, 0.85]} />
        {shinGlow > 0.01 && <mesh geometry={g.bone} material={m.hot} position={[8, 0, 0]} scale={[10, L2, 10]} />}
        <group position={[0, -L2, 0]} rotation={[0, 0, rad(k)]}>
          {/* Fuß (Knochen) */}
          <mesh geometry={g.sphere} material={m.bone} position={[0, 0, 0]} scale={[14, 14, 14]} />
          <mesh geometry={g.sphere} material={m.bone} position={[24, -FOOT_H + 8, 0]} scale={[48, 11, 16]} rotation={[0, 0, -0.12]} />
          <mesh geometry={g.sphere} material={m.bone} position={[-14, -FOOT_H + 8, 0]} scale={[16, 12, 13]} />
          <mesh geometry={g.sphere} material={m.bone} position={[70, -FOOT_H + 4, 0]} scale={[20, 6, 15]} />
        </group>
      </group>
    </group>
  );
};

const Arm = ({z, phi, g, m}: any) => (
  <group position={[0, 0, z]} rotation={[0, 0, rad(-12)]}>
    <mesh geometry={g.sphere} material={m.muscle} position={[0, 0, 0]} scale={[24, 26, 24]} />
    {m.xray && <mesh geometry={g.bone} material={m.bone} scale={[7, 150, 7]} />}
    <Limb geo={g.upperArm} mat={m.muscle} pos={[0, -6, 0]} />
    <group position={[0, -150, 0]} rotation={[0, 0, rad(74)]}>
      <mesh geometry={g.sphere} material={m.bone} scale={[13, 13, 13]} />
      <Limb geo={g.forearm} mat={m.muscle} />
      <group position={[0, -138, 0]}>
        {/* Hand mit Griff */}
        <mesh geometry={g.sphere} material={m.bone} scale={[17, 22, 13]} position={[3 * Math.cos(phi), -6, 0]} />
        <mesh geometry={g.bone} material={m.grip} position={[4, 20, 0]} scale={[8, 70, 8]} rotation={[0, 0, Math.PI]} />
      </group>
    </group>
  </group>
);

export const Figure3D = ({t, knee, period, xray, focus}: {t: number; knee: number; period: number; xray: boolean; focus: Record<string, number>}) => {
  const g = useGeo();
  const {k, air, phi, landing} = pose(t, knee, period);
  const m = useMemo(() => {
    const muscle = new THREE.MeshPhysicalMaterial({color: '#cf1f2b', roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.35,
      sheen: 0.6, sheenColor: new THREE.Color('#ff8f8f'), transparent: true, opacity: 1});
    const bone = new THREE.MeshPhysicalMaterial({color: '#f3f5f8', roughness: 0.3, clearcoat: 0.5, emissive: new THREE.Color('#9fb4d8'), emissiveIntensity: 0.12});
    const hot = new THREE.MeshBasicMaterial({color: '#ffb066', transparent: true, opacity: 0.8});
    const grip = new THREE.MeshStandardMaterial({color: '#2a2e38', roughness: 0.6});
    const rope = new THREE.MeshStandardMaterial({color: '#f4efe4', roughness: 0.5});
    return {muscle, bone, hot, grip, rope, xray: false};
  }, []);
  m.muscle.opacity = xray ? 0.2 : 1;
  m.muscle.transparent = xray;
  m.xray = xray;
  m.muscle.depthWrite = !xray;
  m.bone.emissiveIntensity = 0.12 + (focus.bones ?? 0) * 0.9 + (xray ? 0.25 : 0);
  m.bone.emissive = new THREE.Color((focus.bones ?? 0) > 0.05 ? '#5cc8ff' : '#9fb4d8');

  const hipY = FLOOR_Y + FOOT_H + (L1 + L2) * Math.cos(rad(k)) + air;
  const lean = 4 + k * 0.25;
  const glow = (v?: number) => (v ?? 0) * (0.35 + 0.65 * landing);
  // Seil (in Weltkoordinaten der gedrehten Figur)
  const shoulderY = hipY + 300;
  const headTop = shoulderY + 175;
  const C = new THREE.Vector3(30, (headTop + 70 + FLOOR_Y - 10) / 2, 0);
  const R = [300, (headTop + 70 - (FLOOR_Y - 10)) / 2];
  const handPos = (z: number) => {
    const sx = Math.sin(rad(lean)) * 300, sy = shoulderY;
    const ex = sx - Math.sin(rad(12)) * 150, ey = sy - Math.cos(rad(12)) * 150;
    return new THREE.Vector3(ex + Math.sin(rad(62)) * 138, ey - Math.cos(rad(62)) * 138, z);
  };
  const ropeGeo = useMemo(() => {
    const hl = handPos(60), hr = handPos(-60);
    const a = new THREE.Vector3(C.x + R[0] * Math.cos(phi), C.y - R[1] * Math.sin(phi), 0);
    const push = (p: THREE.Vector3, d: number) => {
      const o = p.clone().sub(C); o.z = 0;
      return p.clone().add(o.normalize().multiplyScalar(d));
    };
    const m1 = push(hr.clone().lerp(a, 0.5), 110); m1.z = -40;
    const m2 = push(hl.clone().lerp(a, 0.5), 110); m2.z = 40;
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([hr, m1, a, m2, hl]), 90, 2.8, 6, false);
  }, [t]);

  return (
    <ThreeCanvas orthographic width={1080} height={1920} gl={{alpha: true, antialias: true}}
      camera={{left: -540, right: 540, top: 960, bottom: -960, near: -3000, far: 3000, position: [0, 0, 1500], zoom: 1}}>
      <ambientLight intensity={0.35} color="#8fa6ff" />
      <hemisphereLight args={['#ffe2b0', '#1a2350', 0.7]} />
      <directionalLight position={[-300, 900, 700]} intensity={2.4} color="#ffe6c4" />
      <directionalLight position={[600, 200, -500]} intensity={1.6} color="#7ab8ff" />
      <directionalLight position={[200, -200, 800]} intensity={0.5} color="#ffffff" />
      <group rotation={[0, YAW, 0]}>
        <group position={[0, hipY, 0]}>
          {/* hinteres Bein und Arm */}
          <Leg k={k} z={-44} g={g} m={m} calfGlow={glow(focus.calf)} shinGlow={glow(focus.shin)} legGlow={glow(focus.legs)} />
          {/* Becken, Gesäß */}
          <mesh geometry={g.sphere} material={m.bone} position={[0, 8, 0]} scale={[34, 22, 54]} />
          <mesh geometry={g.sphere} material={m.muscle} position={[-18, 0, 20]} scale={[34, 40, 28]} />
          <mesh geometry={g.sphere} material={m.muscle} position={[-18, 0, -20]} scale={[34, 40, 28]} />
          {/* Rumpf */}
          <group rotation={[0, 0, rad(-lean)]}>
            <mesh geometry={g.torsoLow} material={m.muscle} position={[0, 150, 0]} scale={[0.72, 1, 1.05]} />
            <mesh geometry={g.chest} material={m.muscle} position={[4, 320, 0]} scale={[0.72, 1, 1.12]} />
            <mesh geometry={g.sphere} material={m.muscle} position={[30, 250, 20]} scale={[16, 28, 24]} />
            <mesh geometry={g.sphere} material={m.muscle} position={[30, 250, -20]} scale={[16, 28, 24]} />
            {/* Bauchmuskeln */}
            {[0, 1, 2].map((i) => [-1, 1].map((s) => (
              <mesh key={`${i}${s}`} geometry={g.sphere} material={m.muscle} position={[38, 70 + i * 40, s * 12]} scale={[8, 15, 10]} />
            )))}
            {/* Wirbelsäule und Rippen */}
            {xray && Array.from({length: 14}, (_, i) => (
              <mesh key={i} geometry={g.sphere} material={m.bone} position={[-40 + Math.sin(i / 3) * 6, 30 + i * 21, 0]} scale={[11, 8, 11]} />
            ))}
            {xray && Array.from({length: 7}, (_, i) => (
              <mesh key={`r${i}`} position={[2, 200 + i * 15, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.bone} scale={[1, 1.25 - i * 0.03, 1]}>
                <torusGeometry args={[46 - Math.abs(i - 3) * 2, 3.2, 8, 40]} />
              </mesh>
            ))}
            {/* Hals, Kopf */}
            <mesh geometry={g.neck} material={m.muscle} position={[8, 352, 0]} rotation={[0, 0, Math.PI]} />
            <group position={[18, 412, 0]}>
              <mesh geometry={g.sphere} material={m.bone} scale={[46, 52, 40]} />
              <mesh geometry={g.sphere} material={m.bone} position={[22, -40, 0]} scale={[28, 22, 32]} />
              <mesh geometry={g.sphere} position={[32, 2, 15]} scale={[12, 13, 10]}><meshStandardMaterial color="#1a1d26" /></mesh>
              <mesh geometry={g.sphere} position={[32, 2, -15]} scale={[12, 13, 10]}><meshStandardMaterial color="#1a1d26" /></mesh>
              <mesh geometry={g.sphere} position={[47, -14, 0]} scale={[6, 7, 6]}><meshStandardMaterial color="#1a1d26" /></mesh>
            </group>
            <group position={[0, 300, 0]} rotation={[0, 0, rad(lean)]}>
              <Arm z={-60} phi={phi} g={g} m={m} />
              <Arm z={60} phi={phi} g={g} m={m} />
            </group>
          </group>
          {/* vorderes Bein */}
          <Leg k={k} z={44} g={g} m={m} calfGlow={glow(focus.calf)} shinGlow={glow(focus.shin)} legGlow={glow(focus.legs)} />
        </group>
        <mesh geometry={ropeGeo} material={m.rope} />
      </group>
    </ThreeCanvas>
  );
};
