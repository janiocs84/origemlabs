import type { CSSProperties } from "react";

/** [imagem, esquerda %, topo %, largura em px, profundidade, giro em graus] */
type Sprite = [string, number, number, number, number, number];

const SETS: Record<string, Sprite[]> = {
  hero: [
    ["cristal_01", 7, 20, 62, -0.25, -18],
    ["bala_01", 15, 47, 92, 0.3, 16],
    ["pocao_01", 87, 17, 58, -0.2, 20],
    ["cristal_02", 77, 42, 48, 0.35, 14],
    ["bala_02", 93, 40, 78, -0.35, -20],
    ["pocao_03", 5, 74, 50, 0.2, -14],
  ],
  projects: [
    ["cristal_02", 92, 7, 54, -0.05, 18],
    ["bala_02", 3, 31, 78, 0.06, -20],
    ["cristal_01", 94, 41, 58, -0.06, -16],
    ["pocao_02", 2, 64, 52, 0.05, 18],
    ["bala_01", 91, 73, 84, -0.05, 22],
  ],
  launch: [
    ["cristal_01", 90, 12, 52, -0.2, 16],
    ["bala_01", 50, 14, 74, 0.25, -18],
    ["cristal_02", 40, 76, 44, -0.2, -20],
    ["bala_02", 93, 70, 70, 0.2, 14],
  ],
};

/** Itens do jogo da marca flutuando ao fundo. */
export function Sprites({ set }: { set: keyof typeof SETS }) {
  return (
    <div className="sprites" data-set={set} aria-hidden="true">
      {SETS[set].map(([name, left, top, width, depth, turn], index) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={name + left}
          src={`/img/${name}.svg`}
          alt=""
          data-depth={depth}
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width,
              "--turn": `${turn}deg`,
              animationDelay: `${index * -1.7}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
