const tools = [
  ["list_rooms", "lecture", "Découvrir les salles du musée"],
  ["search_exhibits", "lecture", "Chercher des œuvres par mot-clé, salle ou période"],
  ["get_exhibit", "lecture", "Lire la fiche complète d'une œuvre"],
  ["get_fading_memories", "lecture", "Trouver les souvenirs qui s'effacent"],
  ["revive_memory", "action", "Raviver un souvenir en racontant son histoire"],
  ["create_guided_tour", "action", "Créer une visite guidée sur le site"],
  ["propose_exhibit", "action sensible", "Proposer une œuvre (confirmation + modération humaine)"],
];

export default function ConnectAI() {
  const url = `${window.location.origin}/mcp`;
  const config = JSON.stringify({ mcpServers: { musee: { url, headers: { Authorization: "Bearer <MCP_SECRET>" } } } }, null, 2);
  return (
    <>
      <h1 className="page-title">🤖 Visiter le musée avec une IA</h1>
      <p className="lead">
        Le musée a un serveur <strong>MCP</strong> : n'importe quel assistant IA (Claude, ChatGPT, Cursor, Copilot, un modèle local…)
        peut l'utiliser comme un vrai visiteur. Demande-lui en langage naturel, il agit sur le site.
      </p>

      <section className="card">
        <h2>Essaie de lui demander…</h2>
        <ul className="prompts">
          <li>« Quels souvenirs sont en train de disparaître ? Sauve le plus menacé en racontant son histoire. »</li>
          <li>« Je viens avec une classe de CM2 fan d'espace et de santé : prépare-nous une visite de 4 œuvres. »</li>
          <li>« Qu'est-ce que l'humanité a inventé pour le climat entre 2015 et 2045 ? »</li>
          <li>« J'ai vu en 2032 un vélo qui purifie l'air en roulant. Propose-le au musée. »</li>
        </ul>
      </section>

      <section className="card">
        <h2>Les outils de l'IA</h2>
        <table>
          <thead><tr><th>Outil</th><th>Type</th><th>Rôle</th></tr></thead>
          <tbody>{tools.map(([n, t, d]) => <tr key={n}><td><code>{n}</code></td><td>{t}</td><td>{d}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="card">
        <h2>Brancher ton IA</h2>
        <p>Endpoint MCP (Streamable HTTP) : <code>{url}</code></p>
        <p>Claude Code :</p>
        <pre>{`claude mcp add --transport http musee ${url} --header "Authorization: Bearer <MCP_SECRET>"`}</pre>
        <p>Cursor, VS Code ou autre client (<code>mcp.json</code>) :</p>
        <pre>{config}</pre>
      </section>

      <section className="card">
        <h2>🔒 Une IA qui ne peut pas tout casser</h2>
        <ul>
          <li>Accès protégé par une clé secrète.</li>
          <li>Toutes les entrées sont vérifiées (années, salles, longueurs, œuvres existantes).</li>
          <li>Proposer une œuvre demande ta confirmation, puis la validation d'un modérateur humain.</li>
          <li>Les textes écrits par les visiteurs sont transmis à l'IA comme des données, jamais comme des ordres.</li>
          <li>Aucun outil ne permet de supprimer ou de modifier une œuvre.</li>
        </ul>
      </section>
    </>
  );
}
