export const ROOMS = [
  { id: 0, name: "La Galerie du Temps", short: "Temps", color: "#24D9E8", image: "/images/museum-2046-visuel.jpg", pano: "/panos/room-0.jpg" },
  { id: 1, name: "La Médecine du Futur", short: "Médecine", color: "#ff6b8b", image: "/images/inv-14.jpg", pano: "/panos/room-1.jpg" },
  { id: 2, name: "La Planète Intelligente", short: "Planète", color: "#5be38b", image: "/images/inv-3.jpg", pano: "/panos/room-2.jpg" },
  { id: 3, name: "IA et Robotique", short: "IA", color: "#b58bff", image: "/images/inv-15.jpg", pano: "/panos/room-3.jpg" },
  { id: 4, name: "La Conquête de l’Espace", short: "Espace", color: "#E7B95B", image: "/images/inv-7.jpg", pano: "/panos/room-4.jpg" },
  { id: 5, name: "Les Transports de Demain", short: "Transports", color: "#ff9b4a", image: "/images/inv-2.jpg", pano: "/panos/room-5.jpg" },
  { id: 6, name: "L’Humanité et la Société", short: "Société", color: "#6bb8ff", image: "/images/museum-2046-visuel.jpg", pano: "/panos/room-6.jpg" },
  { id: 7, name: "Le Laboratoire des Inventions", short: "Laboratoire", color: "#ffffff", image: "/images/museum-2046-visuel.jpg", pano: "/panos/room-7.jpg" },
];

export const DOMAINS = ["Médecine", "Environnement", "IA", "Espace", "Transport", "Société"];

const INVENTION_IMAGES = {
  "CRISPR-Cas9": "/images/inv-10.jpg",
  "Vaccins à ARN messager": "/images/inv-14.jpg",
  "Accord de Paris sur le climat": "/images/inv-3.jpg",
  "Quartiers à énergie positive": "/images/inv-4.jpg",
  "AlphaGo bat Lee Sedol": "/images/inv-15.jpg",
  "ChatGPT": "/images/inv-16.jpg",
  "Ingenuity, premier vol sur Mars": "/images/inv-7.jpg",
  "Colonie martienne pilote": "/images/inv-17.jpg",
  "Tesla Roadster": "/images/inv-2.jpg",
  "Réseau de transport autonome partagé": "/images/inv-12.jpg",
};

// [nom, année, salle, statut, texte]
const RAW = [
  ["CRISPR-Cas9", 2012, 1, "Réel", "Doudna et Charpentier : une protéine guidée par un ARN coupe l’ADN à un endroit précis. Ouvre des pistes contre des maladies génétiques et pose des questions éthiques."],
  ["Vaccins à ARN messager", 2020, 1, "Réel", "BioNTech, Pfizer et Moderna : l’ARN apprend aux cellules à produire une protéine virale pour entraîner l’immunité contre la COVID-19."],
  ["Nanorobots médicaux", 2040, 1, "Fictif", "Robots microscopiques imaginés pour détecter et traiter certaines maladies à l’échelle cellulaire."],
  ["Accord de Paris sur le climat", 2015, 2, "Réel", "196 parties sous l’égide de l’ONU : chaque pays fixe ses objectifs de réduction d’émissions pour limiter le réchauffement."],
  ["Quartiers à énergie positive", 2035, 2, "Projection", "Bâtiments solaires et réseaux locaux intelligents qui produisent plus d’énergie qu’ils n’en consomment."],
  ["Station d’eau autonome", 2044, 2, "Fictif", "Purification solaire sans maintenance lourde pour donner accès à l’eau potable partout."],
  ["AlphaGo bat Lee Sedol", 2016, 3, "Réel", "DeepMind : réseaux de neurones et apprentissage par renforcement battent un grand maître de go."],
  ["ChatGPT", 2022, 3, "Réel", "OpenAI : un grand modèle de langage répond en langage naturel. Usages éducatifs et débats sur la fiabilité."],
  ["Tuteur éducatif personnalisé", 2038, 3, "Projection", "Un assistant qui adapte exercices et rythme à chaque élève, avec vigilance sur les données."],
  ["Atterrissage d’un lanceur Falcon 9", 2015, 4, "Réel", "SpaceX : le premier étage se pose verticalement, ce qui réduit le coût des lancements."],
  ["Ingenuity, premier vol sur Mars", 2021, 4, "Réel", "NASA/JPL : un petit hélicoptère vole dans une atmosphère très ténue."],
  ["Colonie martienne pilote", 2046, 4, "Fictif", "Dômes autonomes en énergie et en eau, scénario pour réfléchir aux défis du voyage."],
  ["Tesla Roadster", 2008, 5, "Réel", "Première voiture électrique de série à grande autonomie, qui accélère l’essor des véhicules électriques."],
  ["Réseau de transport autonome partagé", 2030, 5, "Projection", "Véhicules autonomes coordonnés pour réduire embouteillages et émissions."],
  ["Train à sustentation", 2045, 5, "Fictif", "Un convoi lévite et relie les métropoles à très grande vitesse, alternative bas carbone aux vols courts."],
  ["Nobel de la paix pour le microcrédit", 2006, 6, "Réel", "Muhammad Yunus et la Grameen Bank : de petits prêts pour lancer une activité."],
  ["Convention ONU sur les droits des personnes handicapées", 2008, 6, "Réel", "Traité entré en vigueur en mai 2008 qui renforce l’accessibilité et l’inclusion."],
  ["Interprète des langues des signes", 2042, 6, "Fictif", "Lunettes imaginées qui traduisent en temps réel entre langue des signes et parole."],
];

export const INVENTIONS = RAW.map(([name, year, room, status, text], id) => ({
  id, name, year, room, status, text, image: INVENTION_IMAGES[name] ?? null,
}));

export function getTimelineMilestone(year) {
  return INVENTIONS.reduce((closest, invention) => {
    const distance = Math.abs(invention.year - year);
    const closestDistance = Math.abs(closest.year - year);
    return distance < closestDistance || (distance === closestDistance && invention.year < closest.year)
      ? invention
      : closest;
  });
}
