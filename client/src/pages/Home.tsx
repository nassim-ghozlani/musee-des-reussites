import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useApi, type Exhibit, type Room, type Stats, type Tour } from "../api";
import { AiBadge, ExhibitCard, Loading, MemoryBar, fadeStyle } from "../components";
import { CountUp, Reveal } from "../motion";
import Emoji3D from "../Emoji3D";
import { lazy, Suspense } from "react";

const Scene3D = lazy(() => import("../Scene3D"));

// Emojis 3D qui flottent autour du hero : [emoji, x %, y %, taille px, profondeur parallaxe]
const FLOATERS: [string, number, number, number, number][] = [
  ["🚀", 88, 16, 92, 0.5], ["🧬", 5, 20, 70, 0.3], ["🐝", 3, 93, 62, 0.45], ["🔭", 46, 84, 58, 0.2],
  ["💡", 40, 10, 54, 0.35], ["🦄", 94, 80, 66, 0.4], ["🤖", 60, 22, 50, 0.25],
];

function Hero() {
  const [y, setY] = useState(0);
  useEffect(() => {
    const on = () => setY(window.scrollY);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const fade = Math.max(0, 1 - y / 600);
  return (
    <section className="hero-full">
      <div className="aurora" aria-hidden="true">
        <span className="blob b1" /><span className="blob b2" /><span className="blob b3" />
      </div>
      <div className="hero-3d" style={{ opacity: Math.max(0, 1 - y / 900) }}>
        <Suspense fallback={null}><Scene3D /></Suspense>
      </div>
      <div className="floaters" aria-hidden="true">
        {FLOATERS.map(([f, x, fy, size, depth], i) => (
          <span key={i} style={{ left: `${x}%`, top: `${fy}%`, transform: `translateY(${y * depth}px)` }}>
            <Emoji3D e={f} size={size} delay={i * 400} />
          </span>
        ))}
      </div>
      <div className="hero-inner" style={{ opacity: fade, transform: `translateY(${y * 0.35}px)` }}>
        <p className="pill"><span className="dot" /> Souvenirs d'un voyage dans le futur</p>
        <h1 className="hero-title">
          <span className="line">Le Musée des</span>
          <span className="line gradient-text">Réussites</span>
          <span className="line">de l'Humanité</span>
        </h1>
        <p className="hero-years"><span>2006</span><i /><span>2046</span></p>
        <p className="lead center">
          Quarante ans d'inventions et d'aventures humaines, dont vingt ramenés du futur.
          Attention : ces souvenirs s'effacent. Chaque récit les ravive.
        </p>
        <div className="hero-actions center">
          <a href="#voyage" className="btn primary">Commencer le voyage ↓</a>
          <Link to="/ia" className="btn glass">🤖 Visiter avec une IA</Link>
        </div>
      </div>
      <a href="#voyage" className="scroll-cue" aria-label="Défiler vers le voyage"><span /></a>
    </section>
  );
}

/** Section "machine à remonter le temps" : l'année change au fil du scroll. */
function TimeTravel({ exhibits }: { exhibits: Exhibit[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [exhibits.length]);
  const cur = exhibits[active];
  if (!cur) return null;
  const future = cur.year > 2026;
  const pct = exhibits.length > 1 ? active / (exhibits.length - 1) : 0;

  return (
    <section id="voyage" className={`travel ${future ? "is-future" : ""}`}>
      <div className="travel-sticky">
        <div className="travel-panel">
          <p className="eyebrow">{future ? "Souvenir du futur" : "Histoire vraie"}</p>
          <div className="travel-year" key={cur.year}>{cur.year}</div>
          <div className="travel-emoji" key={`e${cur.id}`} style={fadeStyle(cur.memory)}><Emoji3D e={cur.emoji} size="1em" anim="spin" /></div>
          <div className="travel-rail" aria-hidden="true">
            <div className="travel-rail-fill" style={{ height: `${pct * 100}%` }} />
            <span className="travel-now" style={{ top: `${(exhibits.findIndex((e) => e.year > 2026) / (exhibits.length - 1)) * 100}%` }}>2026</span>
          </div>
        </div>
      </div>
      <div className="travel-chapters">
        {exhibits.map((e, i) => (
          <article key={e.id} data-i={i} ref={(el) => { refs.current[i] = el; }} className={`chapter ${i === active ? "is-active" : ""}`}>
            <span className={`year ${e.year > 2026 ? "future" : ""}`}>{e.year}</span>
            <h3>{e.title}</h3>
            <p>{e.summary}</p>
            <MemoryBar memory={e.memory} />
            <Link to={`/oeuvres/${e.id}`} className="link-arrow">Entrer dans la salle →</Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const stats = useApi<Stats>("/stats");
  const all = useApi<Exhibit[]>("/exhibits?limit=50", 15000);
  const fading = useApi<Exhibit[]>("/exhibits?sort=memory&limit=4");
  const rooms = useApi<Room[]>("/rooms", 0);
  const tours = useApi<Tour[]>("/tours");

  return (
    <div className="home">
      <Hero />

      {stats.data && (
        <section className="section stats-band">
          {[
            ["Œuvres exposées", stats.data.exhibits, ""],
            ["Salles thématiques", stats.data.rooms, ""],
            ["Visites guidées", stats.data.tours, ""],
            ["Mémoire collective", stats.data.averageMemory, " %"],
          ].map(([label, n, s], i) => (
            <Reveal key={label as string} delay={i * 100} className="stat">
              <strong><CountUp to={n as number} suffix={s as string} /></strong>
              <span>{label}</span>
            </Reveal>
          ))}
        </section>
      )}

      <section className="section">
        <Reveal><p className="eyebrow">Chapitre 1</p><h2 className="section-title">Le voyage dans le temps</h2></Reveal>
        <Reveal delay={100}><p className="lead">Fais défiler : chaque année est une découverte. Au-delà de 2026, ce sont des souvenirs du futur.</p></Reveal>
      </section>
      {all.data ? <TimeTravel exhibits={all.data} /> : <Loading error={all.error} />}

      <section className="section">
        <Reveal><p className="eyebrow danger">Chapitre 2 · Urgent</p><h2 className="section-title title-with-emoji"><Emoji3D e="⏳" size="1em" anim="spin" /> Souvenirs en danger</h2></Reveal>
        <Reveal delay={100}><p className="lead">Ces œuvres s'effacent de nos mémoires. Ouvre-les et raconte leur histoire pour les sauver.</p></Reveal>
        {fading.data ? (
          <div className="grid">{fading.data.map((e, i) => <Reveal key={e.id} delay={i * 120} from="zoom"><ExhibitCard e={e} /></Reveal>)}</div>
        ) : <Loading error={fading.error} />}
      </section>

      <section className="section">
        <Reveal><p className="eyebrow">Chapitre 3</p><h2 className="section-title">Les salles du musée</h2></Reveal>
        {rooms.data ? (
          <div className="grid rooms">
            {rooms.data.map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) * 120}>
                <Link to={`/salles/${r.id}`} className="card room-card glow" onMouseMove={glow}>
                  <span className="room-emoji"><Emoji3D e={r.emoji} size={64} delay={i * 200} /></span>
                  <h3>{r.name}</h3>
                  <p>{r.description}</p>
                  <span className="count">{r.exhibitCount} œuvres →</span>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : <Loading error={rooms.error} />}
      </section>

      <section className="section">
        <Reveal><p className="eyebrow">Chapitre 4</p><h2 className="section-title">Visites guidées</h2></Reveal>
        {tours.data?.length ? (
          <div className="grid">
            {tours.data.slice(0, 6).map((t, i) => (
              <Reveal key={t.id} delay={i * 100}>
                <Link to={`/visites/${t.id}`} className="card glow" onMouseMove={glow}>
                  <h3>{t.title}</h3>
                  <p className="muted">Pour {t.visitor} · {t.exhibitIds.length} étapes</p>
                  {t.createdBy === "ia" && <AiBadge />}
                </Link>
              </Reveal>
            ))}
          </div>
        ) : <Reveal><p className="muted">Aucune visite pour l'instant. Demande à une IA d'en créer une !</p></Reveal>}
      </section>

      <section className="section">
        <Reveal from="zoom" className="cta">
          <div>
            <div className="cta-bot"><Emoji3D e="🤖" size={120} anim="bounce" /></div>
          <p className="eyebrow">Nouveau · MCP</p>
            <h2 className="section-title">Ton IA peut visiter le musée.</h2>
            <p className="lead">Claude, ChatGPT, Cursor… Branche-la sur notre serveur MCP : elle explore les salles, crée des visites et ravive les souvenirs, en direct sur le site.</p>
          </div>
          <Link to="/ia" className="btn primary big">Brancher mon IA →</Link>
        </Reveal>
      </section>
    </div>
  );
}

/** Effet de lumière qui suit la souris sur les cartes. */
export function glow(e: React.MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}
