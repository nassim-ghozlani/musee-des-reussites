// Affiche un emoji en version 3D (Fluent 3D Emoji de Microsoft, licence MIT), animé.
// Si l'emoji n'existe pas en 3D (ex. proposé par un visiteur), on garde l'emoji texte.
import type { CSSProperties } from "react";
import { EMOJI_3D } from "./emoji3d-list";

const codeOf = (e: string) => [...e].filter((c) => c !== "️").map((c) => c.codePointAt(0)!.toString(16)).join("-");

type Props = {
  e: string;
  size?: number | string;
  anim?: "float" | "spin" | "bounce" | "none";
  className?: string;
  style?: CSSProperties;
  delay?: number;
};

export default function Emoji3D({ e, size = "1em", anim = "float", className = "", style, delay = 0 }: Props) {
  const code = codeOf(e);
  const s = typeof size === "number" ? `${size}px` : size;
  const common = { ...style, "--d": `${delay}ms`, width: s, height: s } as CSSProperties;
  if (!EMOJI_3D.has(code)) {
    return <span className={`emoji3d anim-${anim} ${className}`} style={{ ...common, fontSize: `calc(${s} * .85)`, lineHeight: s, textAlign: "center" }} aria-hidden="true">{e}</span>;
  }
  return (
    <span className={`emoji3d anim-${anim} ${className}`} style={common} aria-hidden="true">
      <img src={`/emoji3d/${code}.webp`} alt="" width={256} height={256} loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}
