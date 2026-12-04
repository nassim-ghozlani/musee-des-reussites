import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, NavLink, Route, Routes, useLocation } from "react-router-dom";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./styles.css";
import { ScrollProgress } from "./motion";
import Emoji3D from "./Emoji3D";
import Home from "./pages/Home";
import { RoomList, RoomPage } from "./pages/Rooms";
import ExhibitPage from "./pages/Exhibit";
import Timeline from "./pages/Timeline";
import { TourList, TourPage } from "./pages/Tours";
import Propose from "./pages/Propose";
import Admin from "./pages/Admin";
import ConnectAI from "./pages/ConnectAI";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  return null;
}

function Layout() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const [big, setBig] = useState(() => localStorageGet("bigText") === "1");
  const [contrast, setContrast] = useState(() => localStorageGet("contrast") === "1");
  useEffect(() => {
    document.documentElement.classList.toggle("big-text", big);
    document.documentElement.classList.toggle("high-contrast", contrast);
    localStorageSet("bigText", big ? "1" : "0");
    localStorageSet("contrast", contrast ? "1" : "0");
  }, [big, contrast]);

  return (
    <>
      <a href="#contenu" className="skip">Aller au contenu</a>
      <ScrollProgress />
      <header className={`header ${scrolled ? "is-scrolled" : ""}`}>
        <NavLink to="/" className="logo"><Emoji3D e="🏛️" size={30} anim="none" /> <span>Musée des Réussites</span></NavLink>
        <nav aria-label="Navigation principale">
          <NavLink to="/salles">Salles</NavLink>
          <NavLink to="/frise">Frise 2006–2046</NavLink>
          <NavLink to="/visites">Visites guidées</NavLink>
          <NavLink to="/proposer">Proposer</NavLink>
          <NavLink to="/ia" className="nav-ai">🤖 Guide IA</NavLink>
        </nav>
        <div className="a11y" aria-label="Accessibilité">
          <button onClick={() => setBig(!big)} aria-pressed={big} title="Agrandir le texte">A+</button>
          <button onClick={() => setContrast(!contrast)} aria-pressed={contrast} title="Contraste élevé">Contraste</button>
        </div>
      </header>
      <main id="contenu">
        <div key={pathname} className={`page-enter ${pathname === "/" ? "" : "page"}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/salles" element={<RoomList />} />
          <Route path="/salles/:id" element={<RoomPage />} />
          <Route path="/oeuvres/:id" element={<ExhibitPage />} />
          <Route path="/frise" element={<Timeline />} />
          <Route path="/visites" element={<TourList />} />
          <Route path="/visites/:id" element={<TourPage />} />
          <Route path="/proposer" element={<Propose />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/ia" element={<ConnectAI />} />
          <Route path="*" element={<p>Cette salle n'existe pas (encore). <NavLink to="/">Retour à l'accueil</NavLink></p>} />
        </Routes>
        </div>
      </main>
      <footer className="footer">
        <p>Musée des Réussites de l'Humanité · Nuit de l'Info 2026 · Ouvert à toutes et tous, 24h/24, même depuis une IA.</p>
        <p><NavLink to="/admin">Espace modération</NavLink></p>
      </footer>
    </>
  );
}

function localStorageGet(k: string) { try { return localStorage.getItem(k); } catch { return null; } }
function localStorageSet(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* ignoré */ } }

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollTop />
      <Layout />
    </BrowserRouter>
  </StrictMode>,
);
