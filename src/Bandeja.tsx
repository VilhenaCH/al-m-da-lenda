import { useEffect, useRef, useState } from "react";
import { useAjustes } from "./Ajustes";
import { desenhar, solido } from "./poliedros";
import type { Rolagem } from "./regras/testes";
// Uma explosão entra enquanto o dado anterior termina de assentar.
export const passoExplosao = 390,
  duracaoDado = 590;
export const progressoDado = (ms: number, i: number) =>
  Math.min(1, Math.max(0, (ms - i * passoExplosao) / duracaoDado));
export function Bandeja({
  r,
  fim,
  final = false,
  restrita = false,
}: {
  r: Rolagem;
  fim: () => void;
  final?: boolean;
  restrita?: boolean;
}) {
  const { som } = useAjustes();
  const ref = useRef<HTMLCanvasElement>(null),
    [etapa, mudar] = useState(0);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d");
    if (!ctx) {
      if (!final) fim();
      return;
    }
    const linhas = [r.a.faces, r.b.faces],
      max = Math.max(...linhas.map((x) => x.length));
    const largura = Math.max(
      320,
      Math.min(
        900,
        Math.round(el.clientWidth * Math.min(window.devicePixelRatio || 1, 2)),
      ),
    );
    el.width = largura;
    el.height = Math.round(largura / 2);
    ctx.scale(largura / 900, el.height / 450);
    for (const linha of linhas) for (const face of linha) solido(face.d);
    const inicio = performance.now();
    const duracao = (max - 1) * passoExplosao + duracaoDado;
    let anterior = -1;
    let quadro = 0;
    function render(agora: number) {
      if (!ctx) return;
      const ms = final ? 10000 : Math.max(0, agora - inicio);
      ctx.clearRect(0, 0, 900, 450);
      let rodada = 0;
      linhas.forEach((linha, l) => {
        const n = Math.min(linha.length, Math.floor(ms / passoExplosao) + 1);
        rodada = Math.max(rodada, n - 1);
        const abertura = progressoDado(ms, n - 1);
        const lugares = n === 1 ? 1 : n - (1 - abertura) ** 5;
        const raio = Math.min(84, 768 / (lugares * 2.28));
        linha.slice(0, n).forEach(({ d, valor }, i) => {
          const p = progressoDado(ms, i);
          const salto = Math.abs(Math.sin(p * 9.425)) * (1 - p) ** 1.6;
          const x =
            450 +
            (i - (lugares - 1) / 2) * raio * 2.28 +
            (i ? 1 : l ? 1 : -1) * (i ? 45 : 320) * (1 - p) ** 3;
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
          const tamanho =
            raio *
            (1 + 0.2 * salto) *
            (i ? 0.72 + 0.28 * Math.min(1, p * 6) : 1);
          ctx.scale(tamanho, tamanho);
          if (i > 0 && p < 0.9) {
            ctx.beginPath();
            ctx.arc(0, 0, 1.1 + p * 0.46, 0, 2 * Math.PI);
            ctx.lineWidth = 0.055 * (1 - p);
            ctx.strokeStyle = "rgba(255,135,65," + (0.92 - p) + ")";
            ctx.stroke();
          }
          desenhar(ctx, d, valor, p, !!l);
          ctx.restore();
          ctx.fillStyle = "#e7d6b5";
          ctx.textAlign = "center";
          ctx.font = "27px monospace";
          ctx.fillText("d" + d, x, y + 101);
        });
      });
      if (final) return;
      if (rodada !== anterior) {
        if (rodada > 0 && !restrita) som.tocar("explosao");
        anterior = rodada;
        mudar(rodada);
      }
      if (ms < duracao) quadro = requestAnimationFrame(render);
      else fim();
    }
    render(inicio);
    return () => cancelAnimationFrame(quadro);
  }, [r, fim, final, restrita, som]);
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
