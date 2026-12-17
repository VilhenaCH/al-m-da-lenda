import { useEffect, useRef, useState } from "react";
import { desenhar } from "./poliedros";
import type { Rolagem } from "./regras/testes";
export function Bandeja({
  r,
  fim,
  final = false,
}: {
  r: Rolagem;
  fim: () => void;
  final?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    [etapa, mudar] = useState(0);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d");
    if (!ctx) {
      fim();
      return;
    }
    const linhas = [r.a.faces, r.b.faces],
      max = Math.max(...linhas.map((x) => x.length));
    const inicio = performance.now();
    let quadro = 0;
    function render(agora: number) {
      if (!ctx) return;
      const ms = final ? 10000 : Math.max(0, agora - inicio);
      ctx.clearRect(0, 0, 900, 450);
      let rodada = 0;
      linhas.forEach((linha, l) => {
        const n = Math.min(linha.length, Math.floor(ms / 870) + 1);
        rodada = Math.max(rodada, n - 1);
        const raio = Math.min(81, 766 / (n * 2.28));
        linha.slice(0, n).forEach(({ d, valor }, i) => {
          const p = Math.max(0, Math.min(1, (ms - 870 * i - 65 * l) / 790));
          const salto = Math.abs(Math.sin(p * 9.425)) * (1 - p) ** 1.6;
          const x =
            450 +
            (i - (n - 1) / 2) * raio * 2.28 +
            (i ? 1 : l ? 1 : -1) * (i ? 110 : 340) * (1 - p) ** 3;
          const y = 122 + l * 208;
          ctx.save();
          ctx.translate(x, y);
          ctx.fillStyle = "#0009";
          ctx.beginPath();
          ctx.ellipse(
            0,
            raio * 0.76,
            raio * 0.88,
            raio * 0.21,
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          ctx.translate(0, -42 * salto);
          const tamanho = raio * (1 + 0.24 * salto);
          ctx.scale(tamanho, tamanho);
          if (i > 0 && p < 0.9) {
            ctx.shadowBlur = 23;
            ctx.shadowColor = "#ffa335";
          }
          desenhar(ctx, d, valor, p, !!l);
          ctx.restore();
          ctx.fillStyle = "#e7d6b5";
          ctx.textAlign = "center";
          ctx.font = "27px monospace";
          ctx.fillText("d" + d, x, y + 101);
        });
      });
      mudar(rodada);
      if (ms < max * 870 + 460) quadro = requestAnimationFrame(render);
      else if (!final) fim();
    }
    quadro = requestAnimationFrame(render);
    return () => cancelAnimationFrame(quadro);
  }, [r, fim, final]);
  return (
    <div className={final ? "bowl compacta" : "bowl"}>
      {!final && <strong>DT {r.c.dt}</strong>}
      <canvas
        aria-label="Dados tridimensionais"
        ref={ref}
        width="900"
        height="450"
      />
      {!final && (
        <div className="row">
          <span key={etapa} role="status">
            {etapa
              ? "Explosão · +" +
                [r.a, r.b]
                  .filter((x) => x.faces.length > etapa)
                  .map((x) => "d" + x.faces[etapa].d)
                  .join(" +")
              : "Rolando…"}
          </span>
          <button onClick={fim}>Pular animação</button>
        </div>
      )}
    </div>
  );
}
