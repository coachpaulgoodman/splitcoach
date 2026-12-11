// Reel vertical (1080x1920, 15 s) del análisis de serie. Diseño fijo: solo cambian los datos (props).
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { loadFont } from "@remotion/fonts";

const fontFamily = "Montserrat";
for (const w of ["500", "700", "900"]) {
  loadFont({ family: fontFamily, weight: w, url: staticFile(`fonts/montserrat-latin-${w}-normal.woff2`) });
}

const C = {
  bg: "#0B1A24",
  bg2: "#10283A",
  ink: "#F2F7F9",
  muted: "#9DB4C0",
  accent: "#2BB3BF",
  green: "#3DDC84",
  gold: "#F2C14E",
};

export type ReelProps = {
  nombre: string; // "Sergio"
  serie: string; // "4x75 libre a ritmo de 200"
  prueba: string; // "200" (la prueba que da el ritmo)
  dist: string; // "75" (distancia de cada repetición)
  pb: string; // "2:36"
  ritmo: number; // 58.5 (segundos por repetición)
  reps: number[]; // [56, 55, 56, 55]
  equivale: string; // "2:28" (promedio llevado a la prueba)
  meta: string; // "2:32"
  frase_reps?: string; // opcional; si no, se arma sola
  frase_equivale?: [string, string]; // opcional; si no, se arma sola
  titulo_equivale?: string; // opcional, p. ej. "Proyección para el Nacional"
  // Opcionales para metas o proyecciones (mismo diseño, otros textos):
  titulo_intro?: string; // en vez de "Análisis de serie", p. ej. "Metas Nacional"
  filas?: Fila[]; // en vez de las repeticiones: una fila por prueba
  titulo_filas?: string; // p. ej. "Sus metas en Temuco"
  sub_filas?: string; // p. ej. "vs. su marca"
  frase_filas?: string;
  desde_equivale?: string; // el contador parte de aquí en vez de la mejor marca (p. ej. "3:20")
  titulo_meta?: string; // en vez de "Próxima meta"
};

export type Fila = { etiqueta: string; valor: string; dif: string };

const coma = (n: number) => String(Math.round(n * 100) / 100).replace(".", ","); // 22.25 → "22,25"
const fmtDiff = (d: number) => (d <= 0 ? "−" : "+") + coma(Math.abs(d));
const toSec = (s: string) => {
  const [m, r] = s.replace(",", ".").split(":");
  return r === undefined ? Number(m) : Number(m) * 60 + Number(r);
};
const mmss = (x: number) => {
  if (x < 60) return coma(Math.round(x * 10) / 10); // 37,5
  const m = Math.floor(x / 60);
  const s = Math.floor(x - m * 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(120% 80% at 50% 0%, ${C.bg2} 0%, ${C.bg} 70%)`,
      fontFamily,
      color: C.ink,
      padding: "160px 90px",
      justifyContent: "center",
    }}
  >
    {children}
  </AbsoluteFill>
);

const useIn = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return { opacity: s, transform: `translateY(${interpolate(s, [0, 1], [50, 0])}px)` };
};

const Label: React.FC<{ children: React.ReactNode; delay?: number; color?: string }> = ({
  children,
  delay = 0,
  color = C.accent,
}) => (
  <div style={{ ...useIn(delay), fontSize: 44, fontWeight: 700, letterSpacing: 6, textTransform: "uppercase", color }}>
    {children}
  </div>
);

const Brand: React.FC = () => (
  <div
    style={{
      position: "absolute",
      bottom: 110,
      left: 0,
      right: 0,
      textAlign: "center",
      fontSize: 40,
      fontWeight: 900,
      color: C.accent,
      letterSpacing: 2,
    }}
  >
    SplitCoach
  </div>
);

const Intro: React.FC<{ nombre: string; serie: string; titulo?: string }> = ({ nombre, serie, titulo }) => {
  const frame = useCurrentFrame();
  const line = interpolate(frame, [10, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <Bg>
      <Label>{titulo || "Análisis de serie"}</Label>
      <div style={{ ...useIn(5), fontSize: nombre.length > 9 ? 140 : 190, fontWeight: 900, lineHeight: 1, marginTop: 30 }}>
        {nombre}
      </div>
      <div style={{ height: 12, width: `${line * 100}%`, background: C.accent, borderRadius: 6, margin: "40px 0" }} />
      <div style={{ ...useIn(14), fontSize: 64, fontWeight: 700, lineHeight: 1.25 }}>{serie}</div>
      <Brand />
    </Bg>
  );
};

const Ritmo: React.FC<{ pb: string; ritmo: number; prueba: string; dist: string }> = ({ pb, ritmo, prueba, dist }) => (
  <Bg>
    <Label>Su mejor marca en {prueba}</Label>
    <div style={{ ...useIn(4), fontSize: 200, fontWeight: 900, marginTop: 20 }}>{pb}</div>
    <div style={{ ...useIn(18), fontSize: 56, fontWeight: 500, color: C.muted, marginTop: 60 }}>Eso da un ritmo de</div>
    <div style={{ ...useIn(24), fontSize: 140, fontWeight: 900, color: C.gold }}>
      {ritmo >= 60 ? mmss(ritmo) : coma(ritmo)} <span style={{ fontSize: 60, fontWeight: 700 }}>cada {dist}</span>
    </div>
    <Brand />
  </Bg>
);

const Rep: React.FC<{ i: number; t: number; ritmo: number; n: number }> = ({ i, t, ritmo, n }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = n > 5 ? 9 : 14;
  const s = spring({ frame: frame - (12 + i * step), fps, config: { damping: 200 } });
  const dif = t - ritmo;
  const fast = dif <= 0;
  const k = n > 5 ? 0.62 : 1; // filas más bajas si son muchas repeticiones
  return (
    <div
      style={{
        opacity: s,
        transform: `translateX(${interpolate(s, [0, 1], [-120, 0])}px)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(255,255,255,0.06)",
        borderLeft: `14px solid ${fast ? C.green : C.gold}`,
        borderRadius: 24,
        padding: `${34 * k}px 44px`,
        marginTop: 28 * k,
      }}
    >
      <div style={{ fontSize: 52 * Math.max(k, 0.85), fontWeight: 700, color: C.muted }}>{i + 1}.º</div>
      <div style={{ fontSize: 110 * k, fontWeight: 900 }}>{coma(t)}</div>
      <div style={{ fontSize: 64 * Math.max(k, 0.85), fontWeight: 900, color: fast ? C.green : C.gold, minWidth: 190, textAlign: "right" }}>
        {fmtDiff(dif)}
      </div>
    </div>
  );
};

const FilaRow: React.FC<{ i: number; f: Fila }> = ({ i, f }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - (12 + i * 14), fps, config: { damping: 200 } });
  const fast = /^[−-]/.test(f.dif.trim());
  return (
    <div
      style={{
        opacity: s,
        transform: `translateX(${interpolate(s, [0, 1], [-120, 0])}px)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(255,255,255,0.06)",
        borderLeft: `14px solid ${fast ? C.green : C.gold}`,
        borderRadius: 24,
        padding: "30px 40px",
        marginTop: 28,
      }}
    >
      <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, width: 250, lineHeight: 1.15 }}>{f.etiqueta}</div>
      <div style={{ fontSize: 96, fontWeight: 900 }}>{f.valor}</div>
      <div style={{ fontSize: 56, fontWeight: 900, color: fast ? C.green : C.gold, minWidth: 150, textAlign: "right" }}>
        {f.dif}
      </div>
    </div>
  );
};

const Filas: React.FC<{ filas: Fila[]; titulo?: string; sub?: string; frase?: string }> = ({ filas, titulo, sub, frase }) => (
  <Bg>
    <Label>{titulo || "Metas"}</Label>
    {sub ? (
      <div style={{ ...useIn(4), fontSize: 50, fontWeight: 500, color: C.muted, marginTop: 14, marginBottom: 20 }}>{sub}</div>
    ) : null}
    {filas.map((f, i) => (
      <FilaRow key={i} i={i} f={f} />
    ))}
    {frase ? (
      <div
        style={{
          ...useIn(12 + filas.length * 14 + 6),
          fontSize: frase.length > 22 ? 54 : 64,
          fontWeight: 900,
          color: C.green,
          marginTop: 50,
          textAlign: "center",
        }}
      >
        {frase}
      </div>
    ) : null}
  </Bg>
);

const Reps: React.FC<{ reps: number[]; ritmo: number; frase?: string }> = ({ reps, ritmo, frase }) => {
  const bajo = reps.filter((t) => t <= ritmo).length;
  const auto =
    reps.every((t) => t < ritmo)
      ? "¡Todas bajo el ritmo! 💪"
      : bajo === reps.length
        ? "¡Todas a ritmo! 💪"
        : bajo === 0
          ? "Falta velocidad de ritmo 🎯"
          : `${bajo} de ${reps.length} a ritmo 🎯`;
  const ok = bajo === reps.length;
  const step = reps.length > 5 ? 9 : 14;
  return (
    <Bg>
      <Label>Sus {reps.length} repeticiones</Label>
      <div style={{ ...useIn(4), fontSize: 50, fontWeight: 500, color: C.muted, marginTop: 14, marginBottom: 20 }}>
        vs. ritmo de {coma(ritmo)}
      </div>
      {reps.map((t, i) => (
        <Rep key={i} i={i} t={t} ritmo={ritmo} n={reps.length} />
      ))}
      <div
        style={{
          ...useIn(12 + reps.length * step + 6),
          fontSize: (frase || auto).length > 22 ? 54 : 64,
          fontWeight: 900,
          color: ok ? C.green : C.gold,
          marginTop: 50,
          textAlign: "center",
        }}
      >
        {frase || auto}
      </div>
    </Bg>
  );
};

const Equivale: React.FC<{ pb: string; equivale: string; prueba: string; frase?: [string, string]; titulo?: string }> = ({
  pb,
  equivale,
  prueba,
  frase,
  titulo,
}) => {
  const frame = useCurrentFrame();
  const a = toSec(pb);
  const b = toSec(equivale);
  const dif = Math.round(b - a);
  const mejor = dif < 0;
  const p = interpolate(frame, [20, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const done = p >= 1;
  const pop = spring({ frame: frame - 70, fps: 30, config: { damping: 10, stiffness: 120 } });
  const s = (n: number) => `${Math.abs(n)} segundo${Math.abs(n) === 1 ? "" : "s"}`;
  const [l1, l2] =
    frase ||
    (mejor
      ? [`${s(dif)} menos que su marca.`, `Su ${pb} ya le quedó chico.`]
      : dif === 0
        ? ["Justo su marca.", "Ahora a bajarla."]
        : [`A ${s(dif)} de su marca.`, "Hay que ganar velocidad de ritmo."]);
  return (
    <Bg>
      <Label>{titulo || `Su promedio equivale a un ${prueba} de`}</Label>
      <div
        style={{
          fontSize: mmss(b).length > 4 ? 200 : 250, // "39:00" no cabe a 250
          fontWeight: 900,
          marginTop: 40,
          color: done ? (mejor ? C.green : C.gold) : C.ink,
          transform: `scale(${1 + 0.08 * pop * (done ? 1 : 0)})`,
          transformOrigin: "left center",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        ~{mmss(a + (b - a) * p)}
      </div>
      <div style={{ ...useIn(80), fontSize: 60, fontWeight: 700, color: C.muted, marginTop: 30, lineHeight: 1.3 }}>
        {l1}
        <br />
        <span style={{ color: C.ink }}>{l2}</span>
      </div>
      <Brand />
    </Bg>
  );
};

const Meta: React.FC<{ meta: string; nombre: string; titulo?: string }> = ({ meta, nombre, titulo }) => {
  const frame = useCurrentFrame();
  const glow = interpolate(Math.sin(frame / 8), [-1, 1], [0.5, 1]);
  return (
    <Bg>
      <div style={{ textAlign: "center" }}>
        <Label color={C.gold}>{titulo || "Próxima meta"}</Label>
        <div
          style={{
            ...useIn(6),
            fontSize: meta.length > 4 ? 200 : 260,
            fontWeight: 900,
            color: C.gold,
            textShadow: `0 0 ${60 * glow}px rgba(242,193,78,0.55)`,
            marginTop: 30,
          }}
        >
          {meta}
        </div>
        <div style={{ ...useIn(18), fontSize: 80, fontWeight: 900, marginTop: 30 }}>Vamos, {nombre} 🔥</div>
      </div>
      <Brand />
    </Bg>
  );
};

const SCENES = { intro: 75, ritmo: 90, reps: 135, equivale: 120, meta: 90 };
const T = 15;
export const TOTAL = Object.values(SCENES).reduce((a, b) => a + b, 0) - T * (Object.keys(SCENES).length - 1);

export const Reel: React.FC<ReelProps> = (p) => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="Intro" durationInFrames={SCENES.intro}>
      <Intro nombre={p.nombre} serie={p.serie} titulo={p.titulo_intro} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence name="Ritmo" durationInFrames={SCENES.ritmo}>
      <Ritmo pb={p.pb} ritmo={p.ritmo} prueba={p.prueba} dist={p.dist} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence name="Repeticiones" durationInFrames={SCENES.reps}>
      {p.filas?.length ? (
        <Filas filas={p.filas} titulo={p.titulo_filas} sub={p.sub_filas} frase={p.frase_filas} />
      ) : (
        <Reps reps={p.reps} ritmo={p.ritmo} frase={p.frase_reps} />
      )}
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence name="Equivale" durationInFrames={SCENES.equivale}>
      <Equivale pb={p.desde_equivale || p.pb} equivale={p.equivale} prueba={p.prueba} frase={p.frase_equivale} titulo={p.titulo_equivale} />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence name="Meta" durationInFrames={SCENES.meta}>
      <Meta meta={p.meta} nombre={p.nombre} titulo={p.titulo_meta} />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
