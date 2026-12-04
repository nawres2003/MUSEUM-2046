import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { ROOMS, INVENTIONS } from "./data";

function placeholder(room) {
  const c = document.createElement("canvas");
  c.width = 2048; c.height = 1024;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, "#0a2038"); g.addColorStop(0.5, "#123C65"); g.addColorStop(1, "#071426");
  x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
  x.strokeStyle = "rgba(36,217,232,.35)"; x.lineWidth = 2;
  for (let a = 0; a <= 2048; a += 128) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, 1024); x.stroke(); }
  for (let b = 0; b <= 1024; b += 128) { x.beginPath(); x.moveTo(0, b); x.lineTo(2048, b); x.stroke(); }
  x.textAlign = "center";
  [256, 768, 1280, 1792].forEach((px) => {
    x.fillStyle = ROOMS[room].color; x.font = "bold 96px sans-serif"; x.fillText(ROOMS[room].short, px, 480);
    x.fillStyle = "#E8F1F8"; x.font = "40px sans-serif"; x.fillText("Ajoutez une photo 360°", px, 560);
  });
  return new THREE.CanvasTexture(c);
}

// Ordre : photo ajoutée par le visiteur, puis /public/panos/room-N.jpg (photos du projet), puis démonstration.
function Sphere({ room, uploaded, onSource }) {
  const [tex, setTex] = useState(null);
  useEffect(() => {
    let dead = false;
    const loader = new THREE.TextureLoader();
    const urls = [uploaded, `/panos/room-${room}.jpg`].filter(Boolean);
    const apply = (t, source) => {
      if (dead) return;
      t.colorSpace = THREE.SRGBColorSpace;
      setTex(t);
      onSource?.(source);
    };
    const next = (k) => (
      k >= urls.length
        ? apply(placeholder(room), "fallback")
        : loader.load(
          urls[k],
          (t) => apply(t, k === 0 && uploaded ? "uploaded" : "project"),
          undefined,
          () => next(k + 1),
        )
    );
    next(0);
    return () => { dead = true; };
  }, [room, uploaded, onSource]);
  if (!tex) return null;
  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[50, 64, 48]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} />
    </mesh>
  );
}

export default function Pano({ room, setRoom, uploads, setUploads, onClose }) {
  const [source, setSource] = useState("project");
  const list = INVENTIONS.filter((i) => i.room === room);

  const onFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const s = Math.min(1, 2048 / im.width), c = document.createElement("canvas");
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        setUploads((u) => ({ ...u, [room]: c.toDataURL("image/jpeg", 0.85) }));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(f);
    e.target.value = "";
  };

  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);

  return (
    <div className="pano" role="dialog" aria-label="Visite à 360 degrés">
      <Canvas camera={{ fov: 75, position: [0, 0, 0.1] }}>
        <Sphere room={room} uploaded={uploads[room]} onSource={setSource} />
        <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={-0.35} />
      </Canvas>
      <div className="bar">
        <button className="b" onClick={onClose}>Fermer (Échap)</button>
        <label htmlFor="ps">Salle</label>
        <select id="ps" value={room} onChange={(e) => setRoom(+e.target.value)}>
          {ROOMS.map((r, i) => <option key={r.id} value={i}>{i + 1}. {r.name}</option>)}
        </select>
        <label className="b">Ajouter ma photo 360° <input type="file" accept="image/*" onChange={onFile} style={{ maxWidth: 160 }} /></label>
      </div>
      <div className="info" aria-live="polite">
        <b>{ROOMS[room].name}</b>
        {source === "uploaded" && <i> · Votre photo 360° importée.</i>}
        {source === "project" && <i> · Photo panoramique du projet.</i>}
        {source === "fallback" && <i> · Vue de démonstration — ajoutez une photo panoramique 360°.</i>}
        <br />
        {list.length ? list.map((i) => `${i.name} (${i.year}, ${i.status})`).join(" · ") : room === 0 ? "Toutes les époques, de 2006 à 2046." : "C’est ici que vous inventez la suite."}
      </div>
    </div>
  );
}
