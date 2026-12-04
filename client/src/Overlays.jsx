import { useEffect, useRef, useState } from "react";
import { ROOMS, INVENTIONS, DOMAINS, getTimelineMilestone } from "./data";
import { getIdeas, postIdea } from "./api";

// Fiche d'invention. Photo réelle si disponible, sinon illustration de la salle.
function Card({ inv }) {
  const room = ROOMS[inv.room];
  const [img, setImg] = useState(`/images/inv-${inv.id}.png`);
  return (
    <details className="card">
      <summary>
        <span className={"tag" + (inv.status === "Réel" ? " real" : "")}>{inv.status}</span>
        {inv.name} <small>({inv.year})</small>
      </summary>
      {img && <img className="ph" src={img} alt={`Illustration de l’exposition : ${inv.name}`} loading="lazy" onError={() => setImg(img === room.image ? null : room.image)} />}
      <p>{inv.text}</p>
      {inv.status !== "Réel" && <p><i>Contenu imaginé : ce n’est pas un fait historique.</i></p>}
    </details>
  );
}

function Timeline() {
  const [y, setY] = useState(2026);
  const list = INVENTIONS.filter((i) => Math.abs(i.year - y) <= 2);
  const milestone = getTimelineMilestone(y);
  const progress = ((y - 2006) / (2046 - 2006)) * 100;
  return (
    <>
      <label htmlFor="yr">Année : <b>{y}</b></label>
      <input id="yr" type="range" min="2006" max="2046" value={y} onChange={(e) => setY(+e.target.value)} aria-valuetext={`${y}, ${Math.round(progress)} % du parcours`} />
      <div className="timeline-progress" role="progressbar" aria-label="Progression dans la frise" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progress)}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <figure className="timeline-feature" aria-live="polite">
        <img src={`/images/${y}.png`} alt={`Illustration de l’année ${y}`} />
        <figcaption>
          <span>{milestone.year} · {milestone.status}</span>
          <strong>{milestone.name}</strong>
          <small>Étape la plus proche de {y}</small>
        </figcaption>
      </figure>
      <div aria-live="polite">{list.length ? list.map((i) => <Card key={i.id} inv={i} />) : <p>Aucune entrée proche de cette année.</p>}</div>
    </>
  );
}

function Lab() {
  const empty = { name: "", domain: DOMAINS[0], year: 2040, problem: "", solution: "", impact: "" };
  const [f, setF] = useState(empty);
  const [ideas, setIdeas] = useState([]);
  const [err, setErr] = useState("");
  useEffect(() => { getIdeas().then(setIdeas); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async () => {
    if (!f.name.trim() || !f.problem.trim() || !f.solution.trim() || !f.impact.trim()) return setErr("Remplissez le nom, le problème, la solution et l’impact.");
    if (!(f.year >= 2026 && f.year <= 2046)) return setErr("L’année doit être comprise entre 2026 et 2046.");
    const row = await postIdea({ ...f, year: +f.year });
    setErr(row.validated ? "" : "Merci ! Votre idée apparaîtra après validation.");
    if (row.validated) setIdeas([row, ...ideas]);
    setF(empty);
  };
  return (
    <>
      <p>Proposez une invention pour résoudre un problème humain.</p>
      <label htmlFor="in">Nom de l’invention</label><input id="in" type="text" value={f.name} onChange={set("name")} maxLength={80} />
      <label htmlFor="id">Domaine</label><select id="id" value={f.domain} onChange={set("domain")}>{DOMAINS.map((d) => <option key={d}>{d}</option>)}</select>
      <label htmlFor="iy">Année envisagée (2026–2046)</label><input id="iy" type="number" min="2026" max="2046" value={f.year} onChange={set("year")} />
      <label htmlFor="ip">Problème identifié</label><textarea id="ip" rows={2} value={f.problem} onChange={set("problem")} maxLength={500} />
      <label htmlFor="is">Solution proposée</label><textarea id="is" rows={2} value={f.solution} onChange={set("solution")} maxLength={500} />
      <label htmlFor="ii">Impact attendu</label><textarea id="ii" rows={2} value={f.impact} onChange={set("impact")} maxLength={500} />
      <p className="err" role="alert">{err}</p>
      <button className="b p" onClick={submit}>Ajouter à la galerie</button>
      <h3>Galerie des idées</h3>
      {ideas.length ? ideas.map((v) => (
        <div className="card" key={v.id}>
          <b>{v.name}</b> <small>({v.year}, {v.domain})</small><span className="tag" style={{ marginLeft: ".4rem" }}>Fictif</span>
          <p><b>Problème :</b> {v.problem}<br /><b>Solution :</b> {v.solution}<br /><b>Impact :</b> {v.impact}</p>
        </div>
      )) : <p>Aucune idée pour l’instant. Soyez le premier inventeur.</p>}
    </>
  );
}

export function RoomPanel({ room, onClose, onPano }) {
  const ref = useRef();
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="ov" role="dialog" aria-modal="true" aria-label={ROOMS[room].name}>
      <div className="pn" ref={ref} tabIndex={-1}>
        <button className="b" onClick={onClose}>Fermer (Échap)</button>{" "}
        <button className="b" onClick={onPano}>Visite 360° de cette salle</button>
        <h2>{ROOMS[room].name}</h2>
        {room === 0 ? <Timeline /> : room === 7 ? <Lab /> : INVENTIONS.filter((i) => i.room === room).map((i) => <Card key={i.id} inv={i} />)}
      </div>
    </div>
  );
}

const KEYS = [
  [/médec|santé|soin|crispr|vaccin/, 1], [/planète|écolog|climat|\beau\b|énergie/, 2], [/\bia\b|intelligence|robot|chatgpt/, 3],
  [/espace|mars|fusée/, 4], [/transport|voiture|train/, 5], [/société|handicap|inclus/, 6], [/temps|année|histoire/, 0], [/inventer|idée|invention/, 7],
];
function answer(q) {
  q = q.toLowerCase();
  const inv = INVENTIONS.find((i) => q.includes(i.name.toLowerCase().split(",")[0]));
  if (inv) return `${inv.name} (${inv.year}, ${inv.status}) : ${inv.text}`;
  const k = KEYS.find(([re]) => re.test(q));
  return k ? `Je vous conseille la salle « ${ROOMS[k[1]].name} ». Ouvrez le menu Plan pour vous y rendre.` : "Je n’ai pas compris. Essayez : médecine, planète, IA, espace, transports ou société.";
}

export function Nova() {
  const [log, setLog] = useState([{ c: "n", t: "Je suis NOVA. Demandez-moi une salle ou une invention." }]);
  const [q, setQ] = useState("");
  const send = () => {
    if (!q.trim()) return;
    setLog((l) => [...l, { c: "u", t: q }, { c: "n", t: answer(q) }]);
    setQ("");
  };
  return (
    <div className="hud nova" role="dialog" aria-label="NOVA, guide du musée">
      <div className="log" aria-live="polite">{log.map((m, i) => <div key={i} className={"m " + m.c}>{m.t}</div>)}</div>
      <label htmlFor="nq">Votre question</label>
      <input id="nq" type="text" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
      <button className="b p" style={{ marginTop: ".5rem" }} onClick={send}>Envoyer</button>
    </div>
  );
}
