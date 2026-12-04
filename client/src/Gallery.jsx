import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { fitImage } from "./imageLayout";
import { ROOMS } from "./data";
import { PORTALS } from "./navigation";

const DOMES = [-12, -34];
const REDUCED = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const VBOX = new THREE.BoxGeometry(1.4, 1.7, 1.4);

function planetTexture(c1, c2) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(200, 180, 20, 256, 256, 260);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) {
    x.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`;
    x.beginPath();
    x.ellipse(Math.random() * 512, Math.random() * 512, 10 + Math.random() * 60, 4 + Math.random() * 18, Math.random() * 3, 0, 7);
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Geo({ kind }) {
  switch (kind) {
    case 0: return <torusKnotGeometry args={[0.45, 0.14, 64, 8]} />;
    case 1: return <icosahedronGeometry args={[0.6, 0]} />;
    case 2: return <octahedronGeometry args={[0.65, 0]} />;
    case 3: return <dodecahedronGeometry args={[0.6, 0]} />;
    case 4: return <tetrahedronGeometry args={[0.7, 0]} />;
    case 5: return <torusGeometry args={[0.5, 0.16, 12, 32]} />;
    case 6: return <icosahedronGeometry args={[0.6, 1]} />;
    default: return <boxGeometry args={[0.8, 0.8, 0.8]} />;
  }
}

// Vitrine en verre + objet doré qui tourne (image de référence n°2).
// Pour un vrai modèle Blender : remplacer <mesh ref>…</mesh> par <primitive object={useGLTF("/models/x.glb").scene} />
function Vitrine({ x, z, color, kind }) {
  const ref = useRef();
  useFrame((s, dt) => {
    if (REDUCED) return;
    ref.current.rotation.y += dt * 0.8;
    ref.current.position.y = 1.75 + Math.sin(s.clock.elapsedTime * 1.4 + kind) * 0.08;
  });
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.4, 1, 1.4]} />
        <meshStandardMaterial color="#dfeaf2" emissive="#8fd8ff" emissiveIntensity={0.35} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <boxGeometry args={[1.4, 1.7, 1.4]} />
        <meshBasicMaterial color="#9fe8ff" transparent opacity={0.13} />
      </mesh>
      <lineSegments position={[0, 1.85, 0]}>
        <edgesGeometry args={[VBOX]} />
        <lineBasicMaterial color={color} />
      </lineSegments>
      <mesh ref={ref} position={[0, 1.75, 0]}>
        <Geo kind={kind} />
        <meshStandardMaterial color="#E7B95B" emissive="#7a5512" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}

function PortalArt({ p }) {
  const r = ROOMS[p.i];
  const texture = useTexture(r.image);
  texture.colorSpace = THREE.SRGBColorSpace;
  const image = texture.image;
  const { width, height } = fitImage(
    image.naturalWidth || image.width,
    image.naturalHeight || image.height,
    2.8,
    2.5,
  );
  const rotY = -p.side * Math.PI / 2;

  return (
    <group position={[p.side * 7.66, 2.65, p.z + 1.7]} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, -0.035]}>
        <boxGeometry args={[width + 0.28, height + 0.38, 0.14]} />
        <meshStandardMaterial color="#0d2033" metalness={0.78} roughness={0.28} emissive={r.color} emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, height / 2 + 0.13, 0.045]}>
        <boxGeometry args={[width + 0.12, 0.045, 0.035]} />
        <meshBasicMaterial color={r.color} />
      </mesh>
      <Text position={[0, -height / 2 - 0.12, 0.05]} fontSize={0.105} color={r.color} anchorX="center" anchorY="middle">
        {`ARCHIVE · ${r.short.toUpperCase()}`}
      </Text>
    </group>
  );
}

function Portal({ p }) {
  const r = ROOMS[p.i];
  const rotY = -p.side * Math.PI / 2;
  return (
    <group>
      <mesh position={[p.side * 7.75, 2.3, p.z]} rotation={[0, rotY, 0]}>
        <planeGeometry args={[3.4, 4.4]} />
        <meshBasicMaterial color={r.color} transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>
      <PortalArt p={p} />
      <Text position={[p.side * 7.2, 5, p.z]} rotation={[0, rotY, 0]} fontSize={0.6} color={r.color} anchorX="center">
        {r.short}
      </Text>
      <Vitrine x={p.side * 4.8} z={p.z} color={r.color} kind={p.i} />
    </group>
  );
}

// Table ronde avec planète lumineuse (image de référence n°1)
function Dome({ z }) {
  const tex = useMemo(() => planetTexture("#6bd6ff", "#0b3a7a"), []);
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[1.9, 2.1, 0.7, 48]} />
        <meshStandardMaterial color="#0a1626" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.7, 48]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.85, 0.07, 12, 64]} />
        <meshBasicMaterial color="#24D9E8" />
      </mesh>
      <mesh position={[0, 0.74, 0]} scale={[1, 0.35, 1]}>
        <sphereGeometry args={[1.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#9fe8ff" transparent opacity={0.12} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Planet({ pos, r, c1, c2 }) {
  const tex = useMemo(() => planetTexture(c1, c2), [c1, c2]);
  return (
    <mesh position={pos}>
      <sphereGeometry args={[r, 40, 28]} />
      <meshBasicMaterial map={tex} fog={false} />
    </mesh>
  );
}

function Hall() {
  const lights = [2, -3, -8, -13, -18, -23, -28, -33, -38, -43, -48, -53];
  return (
    <>
      <ambientLight intensity={0.8} color="#7ea0c8" />
      {[2, -14, -30, -46].map((z) => <pointLight key={z} position={[0, 5, z]} intensity={20} distance={26} color="#9fe8ff" />)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -24]}>
        <planeGeometry args={[16, 64]} />
        <meshStandardMaterial color="#0b1e36" metalness={0.6} roughness={0.35} />
      </mesh>
      {[0, -16, -32, -48].map((z) => <gridHelper key={z} args={[16, 16, "#24D9E8", "#123C65"]} position={[0, 0.01, z]} />)}
      {[-8, 8].map((x) => (
        <mesh key={x} position={[x, 3, -24]}><boxGeometry args={[0.4, 6, 64]} /><meshStandardMaterial color="#0d2745" roughness={0.8} /></mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6, -24]}><planeGeometry args={[16, 64]} /><meshStandardMaterial color="#081a30" /></mesh>
      {lights.map((z) => <mesh key={z} position={[0, 5.95, z]}><boxGeometry args={[1.4, 0.05, 2.8]} /><meshBasicMaterial color="#f2fbff" /></mesh>)}
      {[-3.2, 3.2].flatMap((x) => [5.95, 0.03].map((y) => (
        <mesh key={`${x}${y}`} position={[x, y, -24]}><boxGeometry args={[0.12, 0.04, 64]} /><meshBasicMaterial color="#cfefff" /></mesh>
      )))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -24]}><planeGeometry args={[1.6, 64]} /><meshStandardMaterial color="#05101e" metalness={0.8} roughness={0.3} /></mesh>
      {[-0.8, 0.8].map((x) => <mesh key={x} position={[x, 0.04, -24]}><boxGeometry args={[0.05, 0.05, 64]} /><meshBasicMaterial color="#24D9E8" /></mesh>)}
      <mesh position={[0, 3, -56]}><planeGeometry args={[16, 6]} /><meshBasicMaterial color="#0a2038" /></mesh>
      <Planet pos={[-4.6, 3.1, -54.5]} r={2.6} c1="#9fe8ff" c2="#0b3a7a" />
      <Planet pos={[0.6, 3.5, -54.5]} r={1.6} c1="#ffd08a" c2="#8a2f0a" />
      <Planet pos={[5, 2.9, -54.5]} r={2.2} c1="#d6b3ff" c2="#2a1a6a" />
      <Text position={[0, 4.1, -3]} fontSize={0.52} color="#24D9E8" anchorX="center">MUSEUM 2046</Text>
      <Text position={[0, 5.3, -55]} fontSize={0.7} color="#E7B95B" anchorX="center">Message aux générations futures</Text>
      {PORTALS.map((p) => <Portal key={p.i} p={p} />)}
      {DOMES.map((z) => <Dome key={z} z={z} />)}
    </>
  );
}

function Player({ input, onNear }) {
  const { camera, gl } = useThree();
  const yaw = useRef(0), pitch = useRef(0), drag = useRef(null), near = useRef(null);

  useEffect(() => {
    camera.rotation.order = "YXZ";
    camera.position.set(0, 1.7, 4);
    const el = gl.domElement;
    const down = (e) => { drag.current = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); };
    const move = (e) => {
      if (!drag.current) return;
      yaw.current -= (e.clientX - drag.current.x) * 0.004;
      pitch.current = THREE.MathUtils.clamp(pitch.current - (e.clientY - drag.current.y) * 0.003, -0.9, 0.9);
      drag.current = { x: e.clientX, y: e.clientY };
    };
    const up = () => { drag.current = null; };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); };
  }, [camera, gl]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05), k = input.current;
    if (k.tp) { camera.position.set(k.tp.x, 1.7, k.tp.z); yaw.current = k.tp.yaw; pitch.current = 0; k.tp = null; }
    if (!k.paused) {
      yaw.current += (k.l - k.r) * 1.6 * dt;
      const f = k.f - k.b, s = k.sr - k.sl, sp = 5 * dt;
      const fx = -Math.sin(yaw.current), fz = -Math.cos(yaw.current), rx = Math.cos(yaw.current), rz = -Math.sin(yaw.current);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x + (fx * f + rx * s) * sp, -6.6, 6.6);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z + (fz * f + rz * s) * sp, -54, 6);
      for (const dz of DOMES) { // collision avec les tables rondes
        const dx = camera.position.x, dd = camera.position.z - dz, l = Math.hypot(dx, dd);
        if (l < 2.6 && l > 0) { camera.position.x = (dx / l) * 2.6; camera.position.z = dz + (dd / l) * 2.6; }
      }
    }
    camera.rotation.set(pitch.current, yaw.current, 0);
    let n = null, bd = 4.4;
    for (const p of PORTALS) {
      const d = Math.hypot(camera.position.x - p.side * 7.2, camera.position.z - p.z);
      if (d < bd) { bd = d; n = p.i; }
    }
    if (n !== near.current) { near.current = n; onNear(n); }
  });
  return null;
}

export default function Gallery({ input, onNear }) {
  return (
    <Canvas style={{ position: "fixed", inset: 0, touchAction: "none" }} camera={{ fov: 70, position: [0, 1.7, 4] }} dpr={[1, 2]}>
      <color attach="background" args={["#071426"]} />
      <fog attach="fog" args={["#071426", 8, 46]} />
      <Hall />
      <Player input={input} onNear={onNear} />
    </Canvas>
  );
}
