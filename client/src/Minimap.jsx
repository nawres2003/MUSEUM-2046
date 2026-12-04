import { useEffect, useRef } from "react";
import { ROOMS } from "./data";
import { PORTALS } from "./navigation";

// Plan du musée vu de dessus : couloir, portails des salles, position du visiteur.
const W = 96, H = 220, Z0 = 8, Z1 = -58; // z du monde affiché
const sx = (x) => W / 2 + (x / 8) * (W / 2 - 6);
const sz = (z) => 8 + ((Z0 - z) / (Z0 - Z1)) * (H - 16);

export default function Minimap({ input, visited, near }) {
  const ref = useRef();
  const stateRef = useRef({ visited, near });
  stateRef.current = { visited, near };

  useEffect(() => {
    const c = ref.current, x = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = W * dpr; c.height = H * dpr; x.scale(dpr, dpr);
    let raf;
    const draw = () => {
      const { visited: v, near: n } = stateRef.current;
      x.clearRect(0, 0, W, H);
      x.fillStyle = "rgba(7,20,38,.82)"; x.fillRect(0, 0, W, H);
      x.strokeStyle = "rgba(36,217,232,.6)"; x.lineWidth = 1.5;
      x.strokeRect(sx(-8), sz(6), sx(8) - sx(-8), sz(-56) - sz(6));
      x.fillStyle = "rgba(36,217,232,.08)"; x.fillRect(sx(-1.5), sz(6), sx(1.5) - sx(-1.5), sz(-56) - sz(6));
      PORTALS.forEach((p) => {
        const r = ROOMS[p.i], px = sx(p.side * 8) + (p.side < 0 ? -4 : 0), py = sz(p.z) - 6;
        x.fillStyle = r.color; x.globalAlpha = v.includes(p.i) ? 1 : 0.45;
        x.fillRect(px, py, 4, 12);
        if (n === p.i) { x.globalAlpha = 1; x.strokeStyle = "#fff"; x.strokeRect(px - 1.5, py - 1.5, 7, 15); }
        x.globalAlpha = 1;
      });
      const pos = input.current.pos;
      if (pos) {
        x.save(); x.translate(sx(pos.x), sz(pos.z)); x.rotate(-pos.yaw);
        x.fillStyle = "#E7B95B"; x.beginPath(); x.moveTo(0, -6); x.lineTo(4.5, 5); x.lineTo(0, 2.5); x.lineTo(-4.5, 5); x.closePath(); x.fill();
        x.restore();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [input]);

  return <canvas ref={ref} className="hud mini" style={{ width: W, height: H }} role="img" aria-label="Plan du musée avec votre position" />;
}
