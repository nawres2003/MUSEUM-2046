import { useCallback, useEffect, useRef, useState } from "react";
import Gallery from "./Gallery";
import Pano from "./Pano";
import { RoomPanel, Nova } from "./Overlays";
import { ROOMS } from "./data";
import { getPortalApproach, PORTALS } from "./navigation";
import Minimap from "./Minimap";
import { startAudio, setMuted, chime } from "./audio";

function useLocal(key, init) {
  const [v, setV] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? init; } catch { return init; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* plein */ } }, [key, v]);
  return [v, setV];
}

// Touches physiques : W A S D (= Z Q S D sur AZERTY) et flèches
const KEYMAP = {
  KeyW: "f", KeyZ: "f", ArrowUp: "f",
  KeyS: "b", ArrowDown: "b",
  ArrowLeft: "l", KeyQ: "sl",
  ArrowRight: "r", KeyD: "sr",
  KeyA: "sl",
  ShiftLeft: "run", ShiftRight: "run",
};

export default function App() {
  const input = useRef({ f: 0, b: 0, l: 0, r: 0, sl: 0, sr: 0, run: 0, tp: null, pos: null, paused: true });
  const [started, setStarted] = useState(false);
  const [near, setNear] = useState(null);
  const [room, setRoom] = useState(null);
  const [pano, setPano] = useState(null);
  const [panel, setPanel] = useState(null); // "menu" | "nova"
  const [visited, setVisited] = useLocal("m46-visited", []);
  const [uploads, setUploads] = useState({}); // photos 360° ajoutées (session)
  const [mute, setMute] = useState(false);

  input.current.paused = !started || room !== null || pano !== null;

  const openRoom = useCallback((i) => {
    setVisited((v) => (v.includes(i) ? v : [...v, i]));
    Object.keys(KEYMAP).forEach((c) => (input.current[KEYMAP[c]] = 0));
    chime();
    setRoom(i);
  }, [setVisited]);

  useEffect(() => {
    const typing = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    const down = (e) => {
      if (e.key === "Escape") { setRoom(null); setPano(null); setPanel(null); return; }
      if (typing(e) || input.current.paused) return;
      const k = KEYMAP[e.code];
      if (k) input.current[k] = 1;
      else if (e.key.toLowerCase() === "e" && near !== null) openRoom(near);
    };
    const up = (e) => { const k = KEYMAP[e.code]; if (k) input.current[k] = 0; };
    addEventListener("keydown", down); addEventListener("keyup", up);
    return () => { removeEventListener("keydown", down); removeEventListener("keyup", up); };
  }, [near, openRoom]);

  const goTo = (i) => {
    const p = PORTALS[i];
    input.current.tp = getPortalApproach(p);
    setPanel(null);
    openRoom(i);
  };
  const hold = (k) => ({
    onPointerDown: (e) => { e.preventDefault(); input.current[k] = 1; },
    onPointerUp: () => (input.current[k] = 0), onPointerLeave: () => (input.current[k] = 0), onPointerCancel: () => (input.current[k] = 0),
  });
  const done = visited.length;

  return (
    <>
      <Gallery input={input} onNear={setNear} visited={visited} onEnter={openRoom} />
      {started && <Minimap input={input} visited={visited} near={near} />}

      <div className="hud top">Musée 2046
        <small>{done} / 8 salles explorées{done >= 3 ? " · Badge Explorateur du temps" : ""}</small>
      </div>
      <div className="hud tr">
        <button className="b" onClick={() => setPano(near ?? 0)}>Visite 360°</button>
        <button className="b" aria-expanded={panel === "menu"} onClick={() => setPanel(panel === "menu" ? null : "menu")}>Plan</button>
        <button className="b" aria-pressed={mute} aria-label={mute ? "Activer le son" : "Couper le son"} onClick={() => { setMute(!mute); setMuted(!mute); }}>{mute ? "🔇" : "🔊"}</button>
        <button className="b" aria-expanded={panel === "nova"} onClick={() => setPanel(panel === "nova" ? null : "nova")}>NOVA</button>
      </div>
      {panel === "menu" && (
        <div className="hud menu">
          {ROOMS.map((r, i) => (
            <button key={r.id} className="b room-link" onClick={() => goTo(i)}>
              <img src={r.image} alt="" />
              <span>{i + 1}. {r.name}</span>
            </button>
          ))}
        </div>
      )}
      {panel === "nova" && <Nova />}
      {near !== null && room === null && pano === null && started && (
        <button className="b p hud ent" onClick={() => openRoom(near)}>Entrer : {ROOMS[near].name} (E)</button>
      )}
      <div className="hud pad" role="group" aria-label="Déplacement">
        <button className="b" aria-label="Avancer" {...hold("f")}>▲</button>
        <button className="b" aria-label="Tourner à gauche" {...hold("l")}>◀</button>
        <button className="b" aria-label="Reculer" {...hold("b")}>▼</button>
        <button className="b" aria-label="Tourner à droite" {...hold("r")}>▶</button>
      </div>

      {room !== null && <RoomPanel room={room} onClose={() => setRoom(null)} onPano={() => { setPano(room); setRoom(null); }} />}
      {pano !== null && <Pano room={pano} setRoom={setPano} uploads={uploads} setUploads={setUploads} onClose={() => setPano(null)} />}

      {!started && (
        <div className="ov"><div className="pn">
          <h1 className="big">Musée 2046</h1>
          <p style={{ fontSize: "1.2rem" }}>Nous sommes en 2046. Le musée garde la mémoire des réussites de l’Humanité depuis 2006. Marchez dans la galerie, entrez dans une salle, interrogez NOVA, puis inventez la suite.</p>
          <p className="note">Souris : glissez pour regarder. Clavier : Z Q S D ou flèches pour marcher, Maj pour courir, E (ou un clic sur le portail) pour entrer. Le son est synthétisé : activez-le pour l’ambiance. Mobile : boutons et glisser. Le menu Plan emmène directement à chaque salle.</p>
          <button className="b p" style={{ fontSize: "1.2rem" }} onClick={() => { startAudio(); setStarted(true); }}>Entrer dans le musée</button>
        </div></div>
      )}
    </>
  );
}
