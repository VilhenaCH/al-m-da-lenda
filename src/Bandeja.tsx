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
  recurso,
  pavor,
  final = false,
  restrita = false,
}: {
  r: { a: Rolagem["a"]; b?: Rolagem["b"]; c: { dt: number } };
  fim: () => void;
  pavor?: { d: number; valor: number };
  recurso?: { d: number; valor: number };
  final?: boolean;
  restrita?: boolean;
}) {
  const { som } = useAjustes();
  const ref = useRef<HTMLCanvasElement>(null),
    [etapa, mudar] = useState(0);
  useEffect(() => {
    const el = ref.current!,
      ctx =
        typeof CanvasRenderingContext2D === "undefined"
          ? null
          : el.getContext("2d");
    if (!ctx) {
      if (!final) fim();
      return;
    }
    const linhas = r.b ? [r.a.faces, r.b.faces] : [r.a.faces],
      max = Math.max(...linhas.map((x) => x.length));
    const rotulos = linhas.map(() => "d");
    if (pavor) {
      linhas.push([pavor]);
      rotulos.push("Pavor d");
    }
    if (recurso) {
      linhas.push([recurso]);
      rotulos.push("Uso d");
    }
    const duplaFila = linhas.reduce((s, l) => s + l.length, 0) > 5;
    const altura = duplaFila ? 460 : 266;
    const largura = Math.max(
      320,
      Math.min(
        900,
        Math.round(el.clientWidth * Math.min(window.devicePixelRatio || 1, 2)),
      ),
    );
    el.width = largura;
    el.height = Math.round((largura * altura) / 900);
    ctx.scale(largura / 900, el.height / altura);
    for (const linha of linhas) for (const face of linha) solido(face.d);
    const inicio = performance.now();
    const duracao = (max - 1) * passoExplosao + duracaoDado;
    let anterior = -1;
    let quadro = 0;
    function render(agora: number) {
      if (!ctx) return;
      const ms = final ? 10000 : Math.max(0, agora - inicio);
      ctx.clearRect(0, 0, 900, altura);
      let rodada = 0;
      // Novos dados entram ao lado da cadeia original, sem trocar a face já sorteada.
      const grupos = linhas.map((linha, l) => {
        const n = Math.min(linha.length, Math.floor(ms / passoExplosao) + 1);
        rodada = Math.max(rodada, n - 1);
        const abertura = progressoDado(ms, n - 1);
        const lugares = n === 1 ? 1 : n - (1 - abertura) ** 5;
        return { linha, n, lugares, fila: duplaFila && l === 1 ? 1 : 0 };
      });
      grupos.forEach(({ linha, n, fila }, l) => {
        const soma = (parte: typeof grupos) =>
          parte.reduce((s, g) => s + (g.fila === fila ? g.lugares : 0), 0);
        const total = soma(grupos);
        const antes = soma(grupos.slice(0, l));
        const raio = Math.min(duplaFila ? 82 : 99, 870 / (total * 2.3));
        linha.slice(0, n).forEach(({ d, valor }, i) => {
          const p = progressoDado(ms, i);
          const salto = Math.abs(Math.sin(p * 9.425)) * (1 - p) ** 1.6;
          const x =
            450 +
            (antes + i - (total - 1) / 2) * raio * 2.3 +
            (i ? 1 : l ? 1 : -1) * (i ? 45 : 190) * (1 - p) ** 3;
          const y = duplaFila ? 104 + fila * 230 : 116;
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
          desenhar(ctx, d, valor, p, l === 1);
          ctx.restore();
          ctx.fillStyle = "#e7d6b5";
          ctx.textAlign = "center";
          ctx.font = "bold 31px monospace";
          const rotulo = rotulos[l];
          if (rotulo === "Pavor d") ctx.fillStyle = "#ff766e";
          ctx.fillText(rotulo + d, x, y + raio + 34, raio * 2.25);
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
  }, [r, fim, final, restrita, som, recurso, pavor]);
  return (
    <div className={final ? "bowl compacta" : "bowl"}>
      <canvas
        aria-label="Dados tridimensionais"
        ref={ref}
        width="900"
        height="266"
      />
      {!final && (
        <div className="row">
          {r.c.dt > 0 && <strong>DT {r.c.dt}</strong>}
          <span key={etapa} role="status">
            {etapa
              ? "Explosão · +" +
                (r.b ? [r.a, r.b] : [r.a])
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
