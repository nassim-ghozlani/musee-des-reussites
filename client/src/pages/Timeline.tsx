import { Fragment } from "react";
import { Link } from "react-router-dom";
import { useApi, type Exhibit } from "../api";
import { Loading, MemoryBar, fadeStyle } from "../components";
import { Reveal, useScrollProgressOf } from "../motion";
import Emoji3D from "../Emoji3D";

export default function Timeline() {
  const { data, error } = useApi<Exhibit[]>("/exhibits?limit=50");
  const { ref, progress } = useScrollProgressOf<HTMLOListElement>();
  const firstFuture = data?.findIndex((e) => e.year > 2026) ?? -1;
  return (
    <div>
      <Reveal><p className="eyebrow">2006 → 2046</p><h1 className="page-title">La frise du temps</h1></Reveal>
      <Reveal delay={100}><p className="lead">De 2006 à aujourd'hui, puis les souvenirs ramenés du futur. Fais défiler pour avancer dans le temps.</p></Reveal>
      {!data ? <Loading error={error} /> : (
        <ol className="timeline" ref={ref}>
          <span className="timeline-fill" style={{ transform: `scaleY(${progress})` }} aria-hidden="true" />
          {data.map((e, i) => (
            <Fragment key={e.id}>
              {i === firstFuture && (
                <Reveal as="li" from="zoom" className="now"><span>2026 · Aujourd'hui</span><p>Au-delà : des souvenirs du futur…</p></Reveal>
              )}
              <Reveal as="li" from={i % 2 ? "right" : "left"} className={`tl-item ${i % 2 ? "right" : "left"} ${e.year > 2026 ? "future" : ""}`}>
                <span className="tl-year">{e.year}</span>
                <Link to={`/oeuvres/${e.id}`} className="card tl-card">
                  <span className="tl-emoji" style={fadeStyle(e.memory)}><Emoji3D e={e.emoji} size={58} delay={i * 150} /></span>
                  <div>
                    <h2>{e.title}</h2>
                    <p className="muted">{e.summary}</p>
                    <MemoryBar memory={e.memory} />
                  </div>
                </Link>
              </Reveal>
            </Fragment>
          ))}
        </ol>
      )}
    </div>
  );
}
