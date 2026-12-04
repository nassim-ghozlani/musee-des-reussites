// Contenu de départ du musée. Avant 2026 : faits réels. Après 2026 : "souvenirs du futur".
import type { Room, Exhibit } from "./store.js";

export const seedRooms: Room[] = [
  { id: "sante", name: "Salle Santé", emoji: "🧬", description: "Médecine, vaccins, génétique : ce qui nous a soignés." },
  { id: "climat", name: "Salle Climat & Énergie", emoji: "🌍", description: "Énergies propres, climat et biodiversité retrouvée." },
  { id: "espace", name: "Salle Espace", emoji: "🚀", description: "De l'orbite terrestre aux plaines de Mars." },
  { id: "numerique", name: "Salle Numérique & IA", emoji: "🤖", description: "Ordinateurs, réseaux et intelligences artificielles." },
  { id: "societe", name: "Salle Société", emoji: "🤝", description: "Éducation, solidarité et nouvelles façons de vivre ensemble." },
  { id: "insolite", name: "Cabinet des curiosités", emoji: "🦄", description: "Les inventions étranges, drôles ou nées d'un heureux hasard." },
];

type Seed = Omit<Exhibit, "status" | "lastRevivedAt" | "stories">;

const seeds: Seed[] = [
  { id: 1, emoji: "📱", title: "Le smartphone tactile", year: 2007, room: "numerique", inventors: "Industrie mondiale du mobile", summary: "Un ordinateur de poche à écran tactile qui met Internet, l'appareil photo et la carte du monde dans toutes les poches.", funFact: "En 2026, il y avait plus de smartphones que d'humains sur Terre." },
  { id: 2, emoji: "✂️", title: "CRISPR-Cas9, les ciseaux génétiques", year: 2012, room: "sante", inventors: "Emmanuelle Charpentier et Jennifer Doudna", summary: "Un outil qui permet de couper et modifier l'ADN avec une précision inédite, ouvrant la voie à de nouveaux traitements.", funFact: "Prix Nobel de chimie 2020, attribué pour la première fois à deux femmes seules." },
  { id: 3, emoji: "🍔", title: "Le premier steak de laboratoire", year: 2013, room: "insolite", inventors: "Mark Post et son équipe", summary: "Un steak cultivé à partir de cellules, sans élevage. Dégusté en direct devant les caméras.", funFact: "Il a coûté environ 250 000 euros. Le goût ? « Proche de la viande, un peu sec »." },
  { id: 4, emoji: "🤝", title: "L'Accord de Paris", year: 2015, room: "climat", inventors: "195 pays", summary: "Le premier accord mondial où presque tous les pays s'engagent à limiter le réchauffement climatique.", funFact: "Adopté le 12 décembre 2015, après deux semaines de négociations." },
  { id: 5, emoji: "💉", title: "Les vaccins à ARN messager", year: 2020, room: "sante", inventors: "Katalin Karikó, Drew Weissman et leurs équipes", summary: "Une technologie de vaccin conçue en quelques semaines face à une pandémie mondiale.", funFact: "Des décennies de recherche longtemps ignorée avant de devenir indispensables." },
  { id: 6, emoji: "🧩", title: "AlphaFold, le repliement des protéines", year: 2020, room: "numerique", inventors: "DeepMind", summary: "Une IA qui prédit la forme 3D des protéines, un problème de biologie resté ouvert pendant 50 ans.", funFact: "Plus de 200 millions de structures publiées gratuitement pour les chercheurs." },
  { id: 7, emoji: "🔭", title: "Le télescope spatial James Webb", year: 2021, room: "espace", inventors: "NASA, ESA et ASC", summary: "Un télescope géant qui observe la lumière des toutes premières galaxies de l'Univers.", funFact: "Son miroir se dépliait comme un origami une fois arrivé dans l'espace." },
  { id: 8, emoji: "☀️", title: "L'ignition de la fusion nucléaire", year: 2022, room: "climat", inventors: "National Ignition Facility", summary: "Pour la première fois, une réaction de fusion produit plus d'énergie qu'elle n'en reçoit.", funFact: "Le principe qui fait briller le Soleil, recréé sur Terre." },
  { id: 9, emoji: "🎓", title: "L'école ouverte mondiale", year: 2030, room: "societe", inventors: "Enseignants bénévoles de 120 pays", summary: "Une plateforme gratuite qui donne accès à une éducation de qualité partout, même hors ligne.", funFact: "Inspirée par une nuit de code entre étudiants… peut-être la vôtre ?" },
  { id: 10, emoji: "🎧", title: "La traduction universelle en temps réel", year: 2031, room: "numerique", inventors: "Collectif open source Babel", summary: "Des écouteurs qui traduisent n'importe quelle langue, accents et humour compris.", funFact: "Les blagues en derja tunisienne ont été les plus difficiles à traduire." },
  { id: 11, emoji: "🧱", title: "Le béton qui capture le carbone", year: 2033, room: "climat", inventors: "Laboratoire coopératif de Sfax", summary: "Un matériau de construction qui absorbe plus de CO2 qu'il n'en émet.", funFact: "Les nouvelles villes sont devenues des puits de carbone." },
  { id: 12, emoji: "🦠", title: "Le vaccin universel contre la grippe", year: 2035, room: "sante", inventors: "Consortium mondial de recherche", summary: "Une seule injection protège contre toutes les souches de grippe, pour toute la vie.", funFact: "Les pharmacies ont créé un rayon « souvenirs de la grippe »." },
  { id: 13, emoji: "📅", title: "La semaine de quatre jours", year: 2036, room: "societe", inventors: "Mouvements citoyens et entreprises pionnières", summary: "Plus de temps libre, sans baisse de productivité, adoptée dans la plupart des pays.", funFact: "Le vendredi est devenu le jour officiel des projets personnels." },
  { id: 14, emoji: "🐝", title: "Les abeilles sont sauvées", year: 2037, room: "insolite", inventors: "Apiculteurs du monde entier et une IA de pollinisation", summary: "Les colonies d'abeilles, en déclin depuis 30 ans, repartent enfin à la hausse.", funFact: "Une IA a appris à « danser » comme les abeilles pour les guider vers les fleurs." },
  { id: 15, emoji: "👩‍🚀", title: "Le premier pas humain sur Mars", year: 2039, room: "espace", inventors: "Mission internationale Ares", summary: "Six astronautes de cinq pays posent le pied sur le sol martien.", funFact: "La première phrase prononcée a été traduite en direct dans 40 langues." },
  { id: 16, emoji: "🐈", title: "Le collier qui traduit les miaulements", year: 2041, room: "insolite", inventors: "Une lycéenne de Sousse, concours Lépine 2041", summary: "Un collier qui traduit les miaulements en phrases simples.", funFact: "Traduction la plus fréquente : « Ce n'est pas l'heure du repas ? »." },
  { id: 17, emoji: "🌳", title: "Le désert qui reverdit", year: 2044, room: "climat", inventors: "Initiative de la Grande Muraille Verte", summary: "Une ceinture de forêt traverse l'Afrique d'ouest en est et stoppe l'avancée du désert.", funFact: "Visible depuis l'espace, comme une cicatrice verte." },
];

export function seedExhibits(): Exhibit[] {
  // Les souvenirs commencent déjà à s'effacer : on décale leur dernière "réactivation".
  return seeds.map((s, i) => ({
    ...s,
    status: "expose",
    lastRevivedAt: new Date(Date.now() - ((i * 7) % 17) * 15 * 60_000).toISOString(),
    stories: [],
  }));
}
