import { animate } from "motion/react";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useAjustes } from "./Ajustes";

const curto = () => window.matchMedia?.("(max-width: 800px)").matches;
const reduzido = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const permitido = (el: Element) =>
  !!el.closest('.site[data-suave="true"]') &&
  (!reduzido() || !!el.closest('.site[data-modo="completo"]'));

// A linha ocupa uma camada absoluta. O texto de uma aba pode crescer ao ser selecionado.
export function useIndicador<T extends HTMLElement>(
  selecao: string | number,
  topo = false,
) {
  const barra = useRef<T>(null);
  useLayoutEffect(() => {
    const grupo = barra.current;
    if (!grupo) return;
    const ativo = grupo.querySelector<HTMLElement>(
      ':scope > button:is([aria-current="step"],[aria-pressed="true"])',
    );
    if (!ativo) return;
    function medir() {
      if (!grupo || !ativo) return;
      const caixa = grupo.getBoundingClientRect(),
        botao = ativo.getBoundingClientRect();
      if (!botao.width || !caixa.width) return;
      const x = botao.left - caixa.left - grupo.clientLeft + grupo.scrollLeft;
      const y =
        (topo ? botao.top : botao.bottom - 2) -
        caixa.top -
        grupo.clientTop +
        grupo.scrollTop;
      grupo.style.setProperty(
        "--trilho",
        "translate(" + x + "px," + y + "px) scaleX(" + botao.width / 100 + ")",
      );
      grupo.dataset.trilho = "";
    }
    medir();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(medir);
    observer.observe(grupo);
    for (const b of grupo.querySelectorAll("button")) observer.observe(b);
    return () => observer.disconnect();
  }, [selecao, topo]);
  return barra;
}

// A revelação só observa a grade inicial. Filtrar, trocar a vista ou recuperar o
// foco da ficha cancela a sequência, inclusive nos cartões abaixo da dobra.
export function Grade({
  classe,
  filtrando,
  children,
}: {
  classe: string;
  filtrando: boolean;
  children: ReactNode;
}) {
  const raiz = useRef<HTMLDivElement>(null);
  const { suave } = useAjustes();
  const ignorar = useRef(filtrando || !suave);
  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (filtrando || !suave || el.contains(document.activeElement))
      ignorar.current = true;
    if (
      ignorar.current ||
      !permitido(el) ||
      typeof IntersectionObserver === "undefined" ||
      !el.animate
    )
      return;
    const animacoes = new Set<Animation>();
    const alvos = el.querySelectorAll<HTMLElement>(
      ":scope > :is(.cartao-personagem, .origin)",
    );
    let observando = true;
    const io = new IntersectionObserver(
      (lote) => {
        if (!observando) return;
        let i = 0;
        for (const entrada of lote) {
          if (!entrada.isIntersecting) continue;
          const cartao = entrada.target;
          io.unobserve(cartao);
          cartao.removeAttribute("data-aguarda");
          if (
            !cartao.isConnected ||
            cartao.contains(document.activeElement) ||
            !permitido(cartao)
          )
            continue;
          const mobile = curto();
          const a = cartao.animate(
            [
              {
                opacity: 0,
                transform: "translateY(" + (mobile ? 9 : 13) + "px)",
              },
              { opacity: 1, transform: "none" },
            ],
            {
              duration: mobile ? 220 : 320,
              delay: Math.min(i++, 7) * (mobile ? 30 : 45),
              easing: "ease-out",
              fill: "backwards",
            },
          );
          animacoes.add(a);
          a.onfinish = () => animacoes.delete(a);
        }
      },
      { threshold: 0.02 },
    );
    for (const card of alvos) {
      card.setAttribute("data-aguarda", "");
      io.observe(card);
    }
    return () => {
      observando = false;
      io.disconnect();
      alvos.forEach((card) => card.removeAttribute("data-aguarda"));
      animacoes.forEach((a) => a.cancel());
    };
  }, [filtrando, suave]);
  return (
    <div ref={raiz} className={classe}>
      {children}
    </div>
  );
}

// FLIP do retrato entre a biblioteca e a ficha. A camada transitória não
// participa do layout, não intercepta toques e desaparece ao rolar a tela.
function retrato(id: string, naFicha: boolean) {
  if (naFicha)
    return document.querySelector<HTMLElement>(
      ".mesa .topo-personagem .ampliar img, .mesa .topo-personagem .identidade > .icon",
    );
  const botao = Array.from(
    document.querySelectorAll<HTMLElement>("[data-ficha]"),
  ).find((el) => el.dataset.ficha === id);
  return botao?.querySelector<HTMLElement>("img.retrato, :scope > .icon");
}
export function useRetrato(tela: string, uid: string) {
  const origem = useRef<{
    id: string;
    ret: DOMRect;
    src: string | null;
  } | null>(null);
  useLayoutEffect(() => {
    const inicial = origem.current;
    origem.current = null;
    if (!inicial || !uid) return;
    const destino = retrato(inicial.id, tela === "editor");
    if (
      !destino ||
      destino.getAttribute("src") !== inicial.src ||
      !permitido(destino) ||
      !destino.animate
    )
      return;
    const fim = destino.getBoundingClientRect(),
      ini = inicial.ret;
    if (
      !fim.width ||
      !fim.height ||
      fim.bottom < 0 ||
      fim.top > window.innerHeight
    )
      return;
    const imagem = destino.cloneNode(true) as HTMLElement;
    imagem.ariaHidden = "true";
    imagem.classList.add("viagem-retrato");
    Object.assign(imagem.style, {
      left: fim.left + "px",
      top: fim.top + "px",
      width: fim.width + "px",
      height: fim.height + "px",
    });
    document.body.append(imagem);
    destino.style.opacity = "0";
    const a = animate(
      imagem,
      {
        x: [ini.left - fim.left, 0],
        y: [ini.top - fim.top, 0],
        scaleX: [ini.width / fim.width, 1],
        scaleY: [ini.height / fim.height, 1],
      },
      { duration: curto() ? 0.28 : 0.38, ease: [0.16, 1, 0.3, 1] },
    );
    const cancelar = () => {
      a.stop();
      imagem.remove();
      destino.style.removeProperty("opacity");
      window.removeEventListener("scroll", rolou);
      window.removeEventListener("resize", cancelar);
    };
    const y = window.scrollY;
    function rolou() {
      if (window.scrollY !== y) cancelar();
    }
    window.addEventListener("scroll", rolou, { passive: true });
    window.addEventListener("resize", cancelar);
    void a.then(cancelar);
    return cancelar;
  }, [tela, uid]);
  return (id: string) => {
    origem.current = null;
    const imagem = retrato(id, tela === "editor");
    if (
      !imagem ||
      !permitido(imagem) ||
      (imagem instanceof HTMLImageElement && !imagem.naturalWidth)
    )
      return;
    const ret = imagem.getBoundingClientRect();
    if (ret.width && ret.height && ret.bottom > 0 && ret.top < innerHeight)
      origem.current = { id, ret, src: imagem.getAttribute("src") };
  };
}

// O texto acessível e a largura final existem desde o primeiro quadro.
export function Contagem({ total }: { total: number }) {
  const alvo = useRef<HTMLSpanElement>(null);
  const { suave } = useAjustes();
  const inicial = useRef(total);
  useLayoutEffect(() => {
    const el = alvo.current;
    if (!el) return;
    el.textContent = String(total);
    if (
      !suave ||
      !permitido(el) ||
      total < 2 ||
      total !== inicial.current ||
      !window.requestAnimationFrame
    )
      return;
    const inicio = performance.now(),
      tempo = curto() ? 300 : 450;
    let quadro = 0;
    function atualizar(agora: number) {
      const t = Math.min(1, Math.max(0, (agora - inicio) / tempo));
      el!.textContent = String(Math.floor(total * (1 - (1 - t) ** 3)));
      if (t < 1) quadro = requestAnimationFrame(atualizar);
    }
    atualizar(inicio);
    return () => cancelAnimationFrame(quadro);
  }, [total, suave]);
  return (
    <span className="contagem-mesa">
      <span className="total-real">{total}</span>
      <span aria-hidden="true" ref={alvo}>
        {total}
      </span>
    </span>
  );
}

export function useRealce<T extends HTMLElement>(
  valor: string | number,
  novo = true,
  tipo: "saldo" | "historico" = "saldo",
) {
  const ref = useRef<T>(null),
    anterior = useRef(tipo === "historico" ? "" : valor);
  useLayoutEffect(() => {
    const el = ref.current,
      alterou = anterior.current !== valor;
    if (tipo === "historico" && !valor) return;
    anterior.current = valor;
    if (!alterou || !novo || !el?.animate || !permitido(el)) return;
    const a = el.animate(
      tipo === "historico"
        ? [{ opacity: 1 }, { opacity: 1, offset: 0.28 }, { opacity: 0 }]
        : [{ opacity: 0.28 }, { opacity: 0 }],
      {
        duration: tipo === "historico" ? 1250 : 550,
        easing: "ease-out",
      },
    );
    return () => a.cancel();
  }, [valor, novo, tipo]);
  return ref;
}
