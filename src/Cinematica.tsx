import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useAjustes } from "./Ajustes";
import type { CenaMesa } from "./campanha";

type Efeito = "cena" | "combate" | "pavor" | "perda" | "critico";
type Momento = { id: string; cena?: CenaMesa; pavor?: number; perdas?: number };

// O escudo e a ficha usam apenas o estado já autorizado para esta tela.
export function mudanca(antes: Momento, agora: Momento): Efeito | undefined {
  if (antes.id !== agora.id) return;
  if ((agora.perdas ?? 0) > (antes.perdas ?? 0)) return "perda";
  if ((agora.pavor ?? 0) > (antes.pavor ?? 0)) return "pavor";
  if (
    agora.cena &&
    antes.cena &&
    (antes.cena.numero !== agora.cena.numero ||
      antes.cena.tipo !== agora.cena.tipo)
  )
    return agora.cena.tipo === "Combate" ? "combate" : "cena";
}

// Uma conexão lenta ou a saída da tela nunca adiam a ação nem repetem um evento.
function reproduzir(el: HTMLElement, efeito: Efeito) {
  let ativo = true;
  let contexto: { revert: () => void } | undefined;
  const inicio = performance.now();
  import("gsap")
    .then(({ gsap }) => {
      if (!ativo || !el.isConnected || performance.now() - inicio > 180) return;
      const curto = window.matchMedia?.("(max-width: 800px)").matches;
      const alvo =
        efeito === "perda"
          ? ".tags-tracos"
          : efeito === "pavor"
            ? ".cena-leitura .alerta-pavor, button.alerta-pavor"
            : ".faixa-cena, .cena-leitura";
      const foco =
        efeito === "critico" ? el : el.querySelector<HTMLElement>(alvo);
      if (!foco) return;
      contexto = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => contexto?.revert(),
        });
        {
          const intenso =
            efeito === "pavor" || efeito === "combate" || efeito === "perda";
          const luz = intenso ? "rgba(255,59,48,.34)" : "rgba(242,180,92,.24)";
          tl.fromTo(
            foco,
            { boxShadow: "inset 0 0 0 transparent" },
            {
              boxShadow: "inset 5px 0 0 " + luz + ", inset 22px 0 32px " + luz,
              duration: 0.11,
            },
          ).to(foco, {
            boxShadow: "inset 0 0 0 transparent, inset 0 0 0 transparent",
            duration: 0.56,
          });
          if (efeito === "pavor")
            tl.from(
              foco,
              {
                x: curto ? 3 : 5,
                repeat: 3,
                yoyo: true,
                duration: 0.065,
                ease: "sine.inOut",
              },
              0,
            );
          if (efeito === "critico")
            tl.from(
              foco,
              {
                scale: 0.95,
                transformOrigin: "left center",
                duration: 0.27,
                ease: "back.out(1.6)",
              },
              0,
            );
        }
      }, el);
    })
    .catch(() => {
      contexto?.revert();
    });
  return () => {
    ativo = false;
    contexto?.revert();
  };
}

export function Abertura({
  pronta,
  children,
}: {
  pronta: boolean;
  children: ReactNode;
}) {
  const alvo = useRef<HTMLElement>(null);
  const { suave, cenario } = useAjustes();
  // Um único relógio desde a montagem, independente da resposta de autenticação.
  const iniciou = useRef(false);
  useLayoutEffect(() => {
    const el = alvo.current;
    if (!el || !suave || !cenario || iniciou.current || !el.animate) return;
    const escala = window.matchMedia?.("(max-width: 800px)").matches
      ? 550 / 850
      : 1;
    const animacoes: Animation[] = [];
    const revelar = (
      seletor: string,
      atraso: number,
      duracao: number,
      transform: string,
      opacity = 0,
    ) => {
      const parte = el.querySelector(seletor);
      if (!parte) return;
      animacoes.push(
        parte.animate(
          [
            { opacity, transform },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: duracao * escala,
            delay: atraso * escala,
            fill: "backwards",
            easing: "cubic-bezier(.16,1,.3,1)",
          },
        ),
      );
    };
    revelar(".land circle", 0, 850, "translateY(19px)", 0.5);
    revelar(".corvo", 45, 430, "translateY(-14px) rotate(-5deg)");
    revelar(".linha-titulo:first-child b", 145, 440, "translateY(106%)");
    revelar(".linha-titulo:last-child b", 245, 440, "translateY(106%)");
    revelar("h1 + p", 385, 325, "translateY(7px)");
    revelar("button.primary", 530, 320, "translateY(6px)");
    const frame = requestAnimationFrame(() => {
      iniciou.current = true;
    });
    return () => {
      cancelAnimationFrame(frame);
      animacoes.forEach((a) => a.cancel());
    };
  }, [suave, cenario]);
  return (
    <main ref={alvo} className="access" data-pronto={pronta}>
      {children}
    </main>
  );
}

export function useCena<T extends HTMLElement>({
  id,
  cena,
  pavor,
  perdas,
}: Momento) {
  const alvo = useRef<T>(null);
  const { suave } = useAjustes();
  const anterior = useRef<Momento>({ id, cena, pavor, perdas });
  useLayoutEffect(() => {
    const atual = { id, cena, pavor, perdas };
    const efeito = mudanca(anterior.current, atual);
    anterior.current = atual;
    if (suave && efeito && alvo.current)
      return reproduzir(alvo.current, efeito);
  }, [suave, id, cena?.numero, cena?.tipo, pavor, perdas]);
  return alvo;
}

export function useCritico(exibir: boolean) {
  const alvo = useRef<HTMLDivElement>(null);
  const { suave, dados } = useAjustes();
  useLayoutEffect(() => {
    if (suave && dados && exibir && alvo.current)
      return reproduzir(alvo.current, "critico");
  }, [suave, dados, exibir]);
  return alvo;
}
