import "dotenv/config";
import express from "express";
import cors from "cors";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const app = express();
app.use(cors());
app.use(express.json({ limit: "20kb" }));

const DOMAINS = ["Médecine", "Environnement", "IA", "Espace", "Transport", "Société"];
const clean = (v) => String(v ?? "").trim();

app.get("/api/health", (_q, res) => res.json({ ok: true }));

// Idees validees uniquement
app.get("/api/ideas", async (_q, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id,name,domain,year,problem,solution,impact,validated,created_at FROM ideas WHERE validated ORDER BY created_at DESC LIMIT 100"
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erreur base de données" });
  }
});

app.post("/api/ideas", async (req, res) => {
  const b = req.body || {};
  const idea = {
    name: clean(b.name), domain: clean(b.domain), year: Number(b.year),
    problem: clean(b.problem), solution: clean(b.solution), impact: clean(b.impact),
  };
  const bad =
    idea.name.length < 2 || idea.name.length > 80 ||
    !DOMAINS.includes(idea.domain) ||
    !Number.isInteger(idea.year) || idea.year < 2026 || idea.year > 2046 ||
    [idea.problem, idea.solution, idea.impact].some((t) => t.length < 5 || t.length > 500);
  if (bad) return res.status(400).json({ error: "Champs invalides" });
  try {
    const { rows } = await pool.query(
      `INSERT INTO ideas (name,domain,year,problem,solution,impact,validated)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id,name,domain,year,problem,solution,impact,validated,created_at`,
      [idea.name, idea.domain, idea.year, idea.problem, idea.solution, idea.impact, process.env.AUTO_VALIDATE === "true"]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erreur base de données" });
  }
});

// Validation manuelle : curl -X PATCH -H "x-admin-token: ..." http://localhost:4000/api/ideas/1/validate
app.patch("/api/ideas/:id/validate", async (req, res) => {
  if (!process.env.ADMIN_TOKEN || req.get("x-admin-token") !== process.env.ADMIN_TOKEN)
    return res.status(401).json({ error: "Non autorisé" });
  try {
    const r = await pool.query("UPDATE ideas SET validated = TRUE WHERE id = $1", [Number(req.params.id)]);
    res.json({ updated: r.rowCount });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erreur base de données" });
  }
});

app.listen(process.env.PORT || 4000, () => console.log("API MUSEUM 2046 prête"));
