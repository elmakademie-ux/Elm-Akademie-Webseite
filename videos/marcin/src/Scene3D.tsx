import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useMemo} from 'react';
import * as THREE from 'three';

// Deterministischer Zufall, damit jedes Bild gleich gerendert wird
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const BLUE = new THREE.Color('#1e5ab4');
const GOLD = new THREE.Color('#e8b54a');
const PALETTE = ['#1e5ab4', '#e8b54a', '#d9e3f0', '#4fa3a5', '#c0574f', '#8a7fc4'].map((c) => new THREE.Color(c));

const Points = ({count, look, t, level}: {count: number; look: string; t: number; level: number}) => {
  const data = useMemo(() => {
    const r = rng(look.length * 977 + 13);
    return Array.from({length: count}, (_, i) => {
      const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1), rad = 3 + r() * 9;
      return {
        sph: [rad * Math.sin(b) * Math.cos(a), rad * Math.sin(b) * Math.sin(a) * 0.55, rad * Math.cos(b) - 4],
        grid: [((i % 40) - 19.5) * 0.42, (Math.floor(i / 40) % 20 - 9.5) * 0.42, -6],
        ring: [Math.cos((i / count) * Math.PI * 2) * (5 + (i % 3) * 0.6), Math.sin((i / count) * Math.PI * 2) * (5 + (i % 3) * 0.6) * 0.6, -5 + (i % 5) * 0.3],
        phase: r() * 10, col: PALETTE[i % PALETTE.length], size: 0.03 + r() * 0.05,
      };
    });
  }, [count, look]);
  const mesh = useMemo(() => new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 10),
    new THREE.MeshStandardMaterial({roughness: 0.4, metalness: 0.2, emissiveIntensity: 0.6}), count), [count]);
  const m = new THREE.Matrix4();
  data.forEach((d, i) => {
    let p = d.sph;
    if (look === 'zahlen') p = d.grid;
    if (look === 'gemeinschaft') p = d.ring;
    if (look === 'spiegel') p = [d.sph[0] < 0 ? d.sph[0] - 1 : d.sph[0] + 1, d.sph[1], d.sph[2]];
    const wob = Math.sin(t * 0.6 + d.phase) * 0.15;
    const s = d.size * (look === 'zahlen' ? 1.4 : 1) * (1 + level * 0.6);
    m.compose(new THREE.Vector3(p[0] + wob, p[1] + Math.cos(t * 0.5 + d.phase) * 0.15, p[2]),
      new THREE.Quaternion(), new THREE.Vector3(s, s, s));
    mesh.setMatrixAt(i, m);
    let c = look === 'gemeinschaft' ? d.col : BLUE.clone().lerp(new THREE.Color('#ffffff'), (i % 7) / 14);
    if (look === 'spiegel') c = d.sph[0] < 0 ? BLUE : GOLD;
    mesh.setColorAt(i, c);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return <primitive object={mesh} />;
};

// "3D-Moderator": ruhige, leuchtende Kugel, die mit der Stimme pulsiert
const Orb = ({t, level}: {t: number; level: number}) => {
  const s = 1.6 + level * 0.5;
  return (
    <group position={[3.2, 0, -2]} rotation={[t * 0.1, t * 0.2, 0]}>
      <mesh scale={[s, s, s]}>
        <icosahedronGeometry args={[1, 4]} />
        <meshStandardMaterial color="#1e5ab4" emissive="#0d2d66" emissiveIntensity={0.8 + level} wireframe />
      </mesh>
      <mesh scale={[s * 0.82, s * 0.82, s * 0.82]}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshStandardMaterial color="#e8b54a" emissive="#7a5410" emissiveIntensity={0.5 + level * 1.5} roughness={0.25} metalness={0.5} />
      </mesh>
    </group>
  );
};

export const Scene3D = ({look, level = 0, transparent = false}: {look: string; level?: number; transparent?: boolean}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;
  const count = look === 'zahlen' ? 800 : look === 'gemeinschaft' ? 360 : 500;
  return (
    <ThreeCanvas width={width} height={height} gl={{alpha: true}} camera={{fov: 50, position: [Math.sin(t * 0.05) * 1.2, 0, 6 - t * 0.02]}}>
      {!transparent && <color attach="background" args={['#070b14']} />}
      {!transparent && <fog attach="fog" args={['#070b14', 6, 20]} />}
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={60} color="#ffffff" />
      <pointLight position={[-6, -2, 2]} intensity={30} color="#e8b54a" />
      <Points count={count} look={look} t={t} level={look === 'orb' ? 0 : level * 0.3} />
      {look === 'orb' && <Orb t={t} level={level} />}
    </ThreeCanvas>
  );
};
