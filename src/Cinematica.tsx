import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useAjustes } from "./Ajustes";
import type { CenaMesa } from "./campanha";

type Efeito = "abertura" | "cena" | "combate" | "pavor" | "perda" | "critico";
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
  const intro = efeito === "abertura";
  const liberar = () => {
    if (intro) delete el.dataset.abrindo;
  };
  if (intro) el.dataset.abrindo = "";
  const limite = intro ? window.setTimeout(liberar, 180) : undefined;
  import("gsap")
    .then(({ gsap }) => {
      if (!ativo || !el.isConnected || performance.now() - inicio > 180) return;
      liberar();
      const curto = window.matchMedia?.("(max-width: 800px)").matches;
      const alvo =
        efeito === "perda"
          ? ".tags-tracos"
          : efeito === "pavor"
            ? ".cena-leitura .alerta-pavor, button.alerta-pavor"
            : ".faixa-cena, .cena-leitura";
      const foco =
        efeito === "critico" ? el : el.querySelector<HTMLElement>(alvo);
      if (!intro && !foco) return;
      contexto = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => contexto?.revert(),
        });
        if (intro) {
          tl.from(
            ".land circle",
            { opacity: 0.5, attr: { cy: 123 }, duration: 0.95 },
            0,
          )
            .from(
              ".corvo",
              {
                opacity: 0,
                y: -14,
                rotation: -5,
                transformOrigin: "50% 90%",
                duration: 0.49,
              },
              0.04,
            )
            .from(
              ".linha-titulo b",
              { yPercent: 106, opacity: 0.25, stagger: 0.095, duration: 0.54 },
              0.1,
            )
            .from("h1 + p", { opacity: 0, y: 7, duration: 0.32 }, 0.32)
            .from(".janelas", { opacity: 0.08, duration: 0.35 }, 0.39);
          if (curto) tl.timeScale(1.48);
        } else if (foco) {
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
    })
    .finally(() => {
      if (ativo) liberar();
    });
  return () => {
    ativo = false;
    clearTimeout(limite);
    liberar();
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
  const exibida = useRef(false);
  useLayoutEffect(() => {
    if (!alvo.current || exibida.current) return;
    if (!suave || !cenario) {
      exibida.current = true;
      return;
    }
    // Na restauração de sessão, não baixar GSAP nem revelar o título duas vezes.
    const el = alvo.current;
    if (!pronta) {
      el.dataset.abrindo = "";
      const espera = window.setTimeout(() => {
        exibida.current = true;
        delete el.dataset.abrindo;
      }, 120);
      return () => {
        clearTimeout(espera);
        delete el.dataset.abrindo;
      };
    }
    const cancelar = reproduzir(el, "abertura");
    const marcar = requestAnimationFrame(() => {
      exibida.current = true;
    });
    return () => {
      cancelAnimationFrame(marcar);
      cancelar();
    };
  }, [pronta, suave, cenario]);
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
