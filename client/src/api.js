const KEY = "m46-ideas";
const local = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };

export async function getIdeas() {
  try {
    const r = await fetch("/api/ideas");
    if (!r.ok) throw new Error();
    return await r.json();
  } catch {
    return local(); // mode sans serveur
  }
}

export async function postIdea(idea) {
  try {
    const r = await fetch("/api/ideas", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(idea),
    });
    if (!r.ok) throw new Error();
    return await r.json();
  } catch {
    const row = { ...idea, id: Date.now(), validated: true };
    try { localStorage.setItem(KEY, JSON.stringify([row, ...local()])); } catch { /* plein */ }
    return row;
  }
}
