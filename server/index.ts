// Point d'entrée : site (React) + API REST + serveur MCP, sur un seul port.
import express from "express";
import path from "node:path";
import fs from "node:fs";
import { api } from "./api.js";
import { mountMcp } from "./mcp.js";

const PORT = Number(process.env.PORT ?? 3000);
const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "20kb" }));

app.use("/api", api);
mountMcp(app);

// Frontend React compilé (npm run build)
const dist = path.resolve("client/dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api|mcp).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
} else {
  app.get("/", (_req, res) => { res.send("Frontend non compilé : lance <code>npm run build</code>."); });
}

app.listen(PORT, () => {
  console.log(`🏛️  Musée : http://localhost:${PORT}`);
  console.log(`🤖 MCP   : http://localhost:${PORT}/mcp`);
});
