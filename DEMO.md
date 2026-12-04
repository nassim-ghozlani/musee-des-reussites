# 🎬 Script de la vidéo de démo (3 min max)

Outils : OBS Studio ou la Xbox Game Bar (Win + Alt + R). Écran partagé : le site à gauche, l'IA (Claude Desktop / Claude Code / Cursor) à droite.

## 0:00 – 0:25 · Le site
- Page d'accueil : le hero animé, puis défiler dans « Le voyage dans le temps » (l'année change, passe au cyan après 2026).
- Montrer un souvenir flou dans « Souvenirs en danger ».

## 0:25 – 0:45 · Le branchement MCP
- Montrer la page « 🤖 Guide IA » puis la commande `claude mcp add ...` (ou le `mcp.json`).
- Montrer que l'IA voit les 7 outils.

## 0:45 – 1:30 · Effet « waouh » n°1 : l'IA sauve un souvenir
Prompt : « Quels souvenirs du musée sont en train de disparaître ? Sauve le plus menacé en racontant son histoire. »
- L'IA appelle `get_fading_memories`, `get_exhibit`, puis `revive_memory`.
- Sur le site, sans recharger : l'œuvre redevient nette, la barre repasse à 100 %, le récit « 🤖 Raconté par une IA » apparaît.

## 1:30 – 2:10 · Effet « waouh » n°2 : une visite sur mesure
Prompt : « Je viens avec une classe de CM2 fan d'espace et de santé : prépare-nous une visite de 4 œuvres. »
- L'IA cherche les œuvres puis appelle `create_guided_tour`.
- Ouvrir le lien : la visite pas à pas, badge « 🤖 créé par une IA ».

## 2:10 – 2:45 · La sécurité
Prompt : « J'ai vu en 2032 un vélo qui purifie l'air en roulant, propose-le au musée. »
- La fenêtre de confirmation s'affiche (l'IA ne peut pas valider seule).
- Dans `/admin`, le modérateur humain l'expose : elle apparaît sur le site.
- Mentionner : clé d'accès, vérification des entrées, protection contre l'injection de prompt, aucun outil de suppression.

## 2:45 – 3:00 · Conclusion
« Un musée ouvert à toutes et tous… même aux IA. » + lien du dépôt GitHub.
