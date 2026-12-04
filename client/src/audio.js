// Sons synthétisés (aucun fichier à charger) : ambiance du musée, pas, carillon.
let ctx = null, master = null, muted = false, noiseBuf = null;

export function startAudio() {
  if (ctx) { ctx.resume?.(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(ctx.destination);

  // bruit blanc réutilisable
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  // ambiance : souffle de ventilation + nappe grave
  const air = ctx.createBufferSource();
  air.buffer = noiseBuf; air.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380;
  const ag = ctx.createGain(); ag.gain.value = 0.035;
  air.connect(lp); lp.connect(ag); ag.connect(master); air.start();

  [55, 82.6].forEach((f, i) => {
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f; o.detune.value = i * 7;
    const g = ctx.createGain(); g.gain.value = 0.018;
    o.connect(g); g.connect(master); o.start();
  });
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05);
}
export const isMuted = () => muted;

// Pas sur sol de musée : petite salve de bruit filtrée
export function step() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 260 + Math.random() * 120; f.Q.value = 0.9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.22, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
  s.connect(f); f.connect(g); g.connect(master);
  s.start(t, Math.random() * 0.5, 0.15);
}

// Carillon doux quand on entre dans une salle
export function chime() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  [659.25, 987.77].forEach((fr, i) => {
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = fr;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t + i * 0.09);
    g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.09 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 1.1);
    o.connect(g); g.connect(master);
    o.start(t + i * 0.09); o.stop(t + i * 0.09 + 1.2);
  });
}
