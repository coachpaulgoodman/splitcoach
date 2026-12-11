import { Composition } from "remotion";
import { Reel, TOTAL } from "./Reel";

// Los datos reales llegan con --props=datos-reel.json; estos son solo el ejemplo (Sergio).
export const RemotionRoot: React.FC = () => (
  <Composition
    id="ReelSerie"
    component={Reel}
    durationInFrames={TOTAL}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{
      nombre: "Sergio",
      serie: "4x75 libre a ritmo de 200",
      prueba: "200",
      dist: "75",
      pb: "2:36",
      ritmo: 58.5,
      reps: [56, 55, 56, 55],
      equivale: "2:28",
      meta: "2:32",
    }}
  />
);
