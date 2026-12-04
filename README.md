# MUSEUM 2046 – Projet complet (Nuit de l’Info 2026)

Musée 3D interactif : galerie à parcourir, 8 salles, visite 360°, guide NOVA, laboratoire d’idées.

| Technologie | Rôle |
|---|---|
| React + JavaScript | Interface et logique (`client/src`) |
| Three.js + React Three Fiber + drei | Monde 3D (`Gallery.jsx`, `Pano.jsx`) |
| HTML5 / CSS3 | Menus et panneaux (`styles.css`) |
| Node.js + Express | API des idées (`server/index.js`) |
| PostgreSQL + pgAdmin | Base de données (`server/schema.sql`) |
| Blender | Modèles `.glb` (voir plus bas) |
| Git / GitHub | Travail en équipe |

## Réalisme de la visite
- Déplacement avec inertie, balancement de la tête, bruit de pas, course (Maj).
- Sol réfléchissant, lambris et plinthes lumineuses, colonnes, poutres, bancs (avec collisions), poussière en suspension.
- Spots au plafond avec cône de lumière sur chaque vitrine, cartel explicatif sur chaque socle.
- Portails avec chambranle ; une salle déjà visitée reste allumée plus fort et affiche ✓.
- Plan du musée (minimap) avec votre position.
- Ambiance sonore synthétisée (aucun fichier audio) avec bouton muet 🔊 ; carillon à l’entrée d’une salle.

## Installation

Prérequis : Node.js 18+ et PostgreSQL.

### 1. Base de données
1. Dans pgAdmin, créez une base `museum2046`.
2. Ouvrez *Query Tool* et exécutez `server/schema.sql`.

### 2. Serveur
```bash
cd server
npm install
cp .env.example .env     # puis modifiez DATABASE_URL (mot de passe PostgreSQL)
npm run dev              # http://localhost:4000
```

### 3. Client
```bash
cd client
npm install
npm run dev              # http://localhost:5173
```
Sans serveur, le site fonctionne quand même : les idées sont gardées dans le navigateur.

## Contrôles
Souris : glisser pour regarder, clic sur un portail ou une vitrine pour entrer. Clavier : Z Q S D (ou W A S D) et flèches pour marcher, Maj pour courir, E pour entrer dans une salle, Échap pour fermer. Mobile : boutons ▲▼◀▶. Le menu **Plan** téléporte devant chaque salle.

## Mettre de vraies photos
- **Illustrations des salles** : `client/public/images/`. `data.js` associe un visuel à chaque salle; il apparaît dans un cadre 3D près du portail et dans le menu Plan. Les proportions d’origine sont conservées.
- **Photos d’inventions** : `client/public/images/inv-<id>.png` (id de 0 à 17 dans `data.js`). En l’absence de photo dédiée, la fiche affiche l’illustration de sa salle. Le format d’image doit rester naturel; l’interface ajuste le cadre sans étirer l’image.
- **Panoramas 360°** : `client/public/panos/room-<n>.jpg`, n de 0 à 7, format équirectangulaire 2:1. Sans panorama, le musée affiche une texture de démonstration. Les visiteurs peuvent aussi ajouter leur propre photo.
- **Sources** : Wikimedia Commons et banques d’images de la NASA. Notez l’auteur et la licence de chaque image et citez-les.

## Modèles Blender
1. Exportez votre objet en `.glb` dans `client/public/models/`.
2. Dans `Gallery.jsx`, remplacez l’objet doré de `Vitrine` par :
   ```jsx
   import { useGLTF } from "@react-three/drei";
   const { scene } = useGLTF("/models/mon-objet.glb");
   // <primitive object={scene.clone()} scale={0.6} />
   ```

## API
| Route | Rôle |
|---|---|
| `GET /api/ideas` | Idées validées |
| `POST /api/ideas` | Proposer une idée (champs vérifiés) |
| `PATCH /api/ideas/:id/validate` | Valider une idée (en-tête `x-admin-token`) |

`AUTO_VALIDATE=true` dans `.env` affiche les idées tout de suite, pratique pour la démonstration.

## Règle éditoriale
Chaque fiche porte un statut **Réel**, **Projection** ou **Fictif**. Les faits de 2006 à 2025 doivent être sourcés. Relisez les contenus avant la démonstration.

## Git
```bash
git init && git add . && git commit -m "MUSEUM 2046"
git branch -M main && git remote add origin <url> && git push -u origin main
```
