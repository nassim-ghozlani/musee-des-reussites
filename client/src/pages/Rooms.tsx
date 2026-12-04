import { Link, useParams } from "react-router-dom";
import { useApi, type Exhibit, type Room } from "../api";
import { ExhibitCard, Loading } from "../components";
import { Reveal } from "../motion";
import { glow } from "./Home";
import Emoji3D from "../Emoji3D";

export function RoomList() {
  const { data, error } = useApi<Room[]>("/rooms", 0);
  return (
    <>
      <h1 className="page-title">Les salles du musée</h1>
      {data ? (
        <div className="grid rooms">
          {data.map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 100}>
            <Link to={`/salles/${r.id}`} className="card room-card glow" onMouseMove={glow}>
              <span className="room-emoji"><Emoji3D e={r.emoji} size={64} delay={i * 200} /></span>
              <h2>{r.name}</h2>
              <p>{r.description}</p>
              <span className="count">{r.exhibitCount} œuvres →</span>
            </Link>
            </Reveal>
          ))}
        </div>
      ) : <Loading error={error} />}
    </>
  );
}

export function RoomPage() {
  const { id } = useParams();
  const { data, error } = useApi<Room & { exhibits: Exhibit[] }>(`/rooms/${id}`);
  if (!data) return <Loading error={error} />;
  return (
    <>
      <p><Link to="/salles">← Toutes les salles</Link></p>
      <h1 className="page-title title-with-emoji"><Emoji3D e={data.emoji} size="1.1em" anim="bounce" /> {data.name}</h1>
      <p className="lead">{data.description}</p>
      <div className="grid">{data.exhibits.map((e, i) => <Reveal key={e.id} delay={(i % 3) * 100}><ExhibitCard e={e} /></Reveal>)}</div>
    </>
  );
}
