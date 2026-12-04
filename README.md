# 🏛️ Musée des Réussites de l'Humanité (2006 → 2046)

Nuit de l'Info 2026 · **Sujet national** : le musée des réussites de l'Humanité ·
**Défi** : « IA qu'à demander » (Cyberg), un serveur MCP branché sur le site.

Un musée en ligne des inventions, découvertes et aventures humaines de 2006 à 2046. Les œuvres
d'après 2026 sont des **souvenirs du futur**… et ils s'effacent avec le temps. Les visiteurs, et
les IA, peuvent les **raviver** en racontant leur histoire.

Le site a un **serveur MCP intégré** : n'importe quel assistant IA (Claude, ChatGPT, Cursor, Copilot,
modèle local…) peut utiliser le musée comme un vrai visiteur, en langage naturel.

## 🧪 Tester en ligne (jury)

| | |
|---|---|
| Site | `https://musee-des-reussites.onrender.com` |
| Endpoint MCP | `https://musee-des-reussites.onrender.com/mcp` |
| En-tête d'authentification | `Authorization: Bearer nuitdelinfo-2026` |
| Modération (`/admin`) | mot de passe : `jury-2026` |
| Vidéo de démo (3 min) | `LIEN-VIDEO` |

> Le serveur gratuit s'endort après 15 min d'inactivité : la première requête peut prendre ~30 s.

```bash
claude mcp add --transport http musee https://musee-des-reussites.onrender.com/mcp --header "Authorization: Bearer nuitdelinfo-2026"
```

## ✨ Fonctionnalités du site

- **Salles thématiques** : Santé, Climat & Énergie, Espace, Numérique & IA, Société, Cabinet des curiosités
- **Frise du temps** 2006 → 2046, avec la limite « Aujourd'hui (2026) »
- **Souvenirs qui s'effacent** : chaque œuvre perd de la mémoire avec le temps (flou, gris) et se ravive grâce aux récits
- **Visites guidées** pas à pas, créées par les visiteurs… ou par une IA
- **Proposer une œuvre**, avec une **modération humaine** avant exposition (`/admin`)
- **Accessibilité** : texte agrandi, contraste élevé, navigation au clavier, lien d'évitement, mouvements réduits
- **Mise à jour en direct** : ce que fait l'IA apparaît sur le site sans recharger la page

## 🤖 Le serveur MCP

Endpoint : `POST /mcp` (transport **Streamable HTTP**), sur le même serveur que le site.

| Outil | Type | Rôle |
|---|---|---|
| `list_rooms` | lecture | Les salles et leur nombre d'œuvres |
| `search_exhibits` | lecture | Recherche par mot-clé, salle, période |
| `get_exhibit` | lecture | Fiche complète, récits, mémoire, lien |
| `get_fading_memories` | lecture | Les souvenirs les plus près de disparaître |
| `revive_memory` | **action** | Raconte l'histoire d'une œuvre : mémoire à 100 % et récit « raconté par une IA » publié sur sa page |
| `create_guided_tour` | **action** | Crée une visite guidée sur le site et renvoie son lien |
| `propose_exhibit` | **action sensible** | Propose une œuvre : confirmation de l'utilisateur + modération humaine |

Le serveur MCP utilise **la même couche métier** que le site (`server/store.ts`) : mêmes données, mêmes règles de validation.

### Exemples de demandes

- « Quels souvenirs sont en train de disparaître ? Sauve le plus menacé en racontant son histoire. »
- « Je viens avec une classe de CM2 fan d'espace et de santé : prépare-nous une visite de 4 œuvres. »
- « Qu'est-ce que l'humanité a inventé pour le climat entre 2015 et 2045 ? »
- « J'ai vu en 2032 un vélo qui purifie l'air en roulant. Propose-le au musée. »

## 🔒 Sécurité

| Risque | Protection |
|---|---|
| Accès non autorisé | `Authorization: Bearer <MCP_SECRET>` obligatoire sur `/mcp` (sinon 401) |
| Entrées invalides | Schémas Zod côté MCP **et** côté API : années 2006–2046, salles existantes, longueurs, 2 à 8 œuvres existantes |
| Action sensible | `propose_exhibit` demande la confirmation à l'humain (elicitation MCP). Rien n'est publié sans un modérateur humain |
| Injection de prompt | Tout contenu du site (récits, propositions) est renvoyé dans `<donnees_du_musee>`, marqué comme données et non comme instructions |
| Casse / destruction | Aucun outil ne peut supprimer ni modifier une œuvre. La modération n'est pas exposée en MCP |
| XSS / spam | React échappe le contenu, corps de requête limité à 20 ko, limite de requêtes sur les actions publiques |

## 🚀 Lancer en local

Prérequis : Node.js 20 ou plus.

```bash
npm install
npm run build                 # compile le frontend React
MCP_SECRET=demo npm start     # site + API + MCP sur http://localhost:3000
```

Sous Windows : double-clic sur **`start.bat`**.

Développement avec rechargement à chaud : `npm run dev` (serveur) et `npm run dev:client` (Vite, port 5173).

| Variable | Rôle | Défaut |
|---|---|---|
| `MCP_SECRET` | clé que les clients MCP doivent envoyer | *(obligatoire pour /mcp)* |
| `ADMIN_PASSWORD` | mot de passe de l'espace modération | `admin` |
| `PORT` | port du serveur | `3000` |
| `PUBLIC_URL` | URL publique (pour les liens donnés à l'IA) | `http://localhost:3000` |
| `MEMORY_DECAY_PER_HOUR` | % de mémoire perdu par heure | `20` |
| `DB_FILE` | fichier de données JSON | `data/db.json` |

## 🔌 Brancher un client MCP

**Claude Code**
```bash
claude mcp add --transport http musee http://localhost:3000/mcp --header "Authorization: Bearer demo"
```

**Cursor / VS Code / autres** (`mcp.json`)
```json
{
  "mcpServers": {
    "musee": {
      "url": "http://localhost:3000/mcp",
      "headers": { "Authorization": "Bearer demo" }
    }
  }
}
```

**MCP Inspector** : `npx @modelcontextprotocol/inspector`, transport *Streamable HTTP*,
URL `http://localhost:3000/mcp`, en-tête `Authorization: Bearer demo`.

## ☁️ Déploiement (Render)

Le fichier `render.yaml` déploie tout (site + MCP) en un seul service :
build `npm install --include=dev && npm run build`, start `npm start`. Pense à définir
`MCP_SECRET`, `ADMIN_PASSWORD` et `PUBLIC_URL` dans les variables d'environnement.

## 📁 Structure

```
server/
  index.ts   point d'entrée : site + API + MCP sur un seul port
  store.ts   couche métier partagée (salles, œuvres, mémoire, visites, propositions)
  api.ts     API REST du site
  mcp.ts     serveur MCP (7 outils)
  seed.ts    contenu de départ du musée
client/      frontend React (Vite)
```
