import { dado, type Ficha } from "./ficha";
import {
  cadeia,
  lancar,
  linha,
  resolver,
  rolar,
  type Config,
  type Rolagem,
  type Sorteio,
} from "./testes";
import type { Atributo } from "./catalogo";
import { inventario } from "./inventario";
import {
  consumir,
  impacto,
  prepararAtaque,
  reparo,
  bonusReacao,
  ajusteDT,
  type Ataque,
  type Multiplicador,
} from "./combate";
import type { Canal } from "../campanha";

export type Pedido =
  | { tipo: "teste"; config: Config }
  | { tipo: "atributo"; atributo: Atributo }
  | { tipo: "uso"; indice: number }
  | { tipo: "ataque"; ataque: Ataque; dt: number; bonus: number }
  | {
      tipo: "defesa";
      dt: number;
      mult: Multiplicador;
      acao: "Esquiva" | "Bloqueio";
    }
  | { tipo: "reparo"; dt: number }
  | { tipo: "pausa" };
export type Jogada = {
  id: string;
  canal: Canal;
  pedido: Pedido;
  titulo: string;
  texto: string;
  detalhe: string;
  resultado: string;
  patch: Partial<Ficha>;
  anterior: Ficha;
  gasto: number;
  r?: Rolagem;
  sucesso?: boolean;
  consumo?: string;
  esgotado?: boolean;
  isolado?: Rolagem["a"];
  segundo?: Rolagem["a"];
  dadoRecurso?: { d: number; valor: number };
};
function concluir(j: Jogada, r: Rolagem, atual: Ficha, rng: Sorteio): Jogada {
  const { pedido: p, anterior: f, gasto, canal } = j;
  const fim = resolver(f, r, gasto);
  const patch: Partial<Ficha> =
    canal === "mestre"
      ? { adv: r.disponivel }
      : { adv: fim.adv, socialFalhou: fim.socialFalhou };
  if (r.c.bazinga && !gasto) patch.bazingaUsado = true;
  // Um ajuste de PA usa o inventário que já recebeu o consumo original.
  if (j.consumo) patch.itens = atual.itens;
  let extra = "",
    consumo = j.consumo,
    esgotado = j.esgotado;
  if (p.tipo === "ataque") {
    const a = p.ataque,
      dano = impacto(f, a, r, fim.sucesso, fim.total);
    extra = dano.texto;
    if (!consumo) {
      const info = prepararAtaque(f, a, p.dt);
      if (info.fixo || dano.desgasta) {
        const itens = inventario(atual);
        if (info.preparo)
          itens[a.indice] = { ...itens[a.indice], preparada: false };
        const c = consumir(itens, info.fixo ? a.municao : a.indice, rng);
        patch.itens = c.lista;
        patch.mochila = 0;
        j.dadoRecurso = { d: c.d, valor: c.valor };
        consumo = c.texto;
        esgotado = c.novo === 0;
      }
    }
  } else if (p.tipo === "reparo") {
    // Recalcular sobre o estado anterior evita consumir o kit duas vezes ao gastar PA.
    const { itens, peca, kit, max } = reparo(f);
    if (!kit || !peca || (peca.usos ?? max) >= max)
      throw Error(
        "Equipe uma proteção danificada e tenha um kit de Reparos com usos disponíveis.",
      );
    kit.usos = (kit.usos ?? 3) - 1;
    peca.usos = (peca.usos ?? max) + Number(fim.sucesso);
    patch.itens = itens;
    patch.mochila = 0;
    extra = peca.nome + " · " + peca.usos + "/" + max + " usos";
    consumo = "Kit de Reparos · " + kit.usos + "/3 usos";
    esgotado = !reparo({ ...f, ...patch }).kit || peca.usos === max;
  } else if (p.tipo === "defesa" && fim.sucesso) {
    extra = r.natural
      ? "20 natural · dano zero"
      : p.acao === "Esquiva"
        ? "DT do ataque +2"
        : p.mult === 1
          ? "Corpo a corpo · menor dado. Disparo · reduza " +
            Math.max(r.a.total, r.b.total)
          : "Reduza " + Math.max(r.a.total, r.b.total) + " do disparo";
  }
  const detalhe = [extra, consumo].filter(Boolean).join(" · ");
  const resultado =
    (fim.sucesso ? "Sucesso" : "Falha") + " · " + fim.total + " / DT " + r.c.dt;
  const texto = [p.tipo !== "teste" && j.titulo, fim.texto, detalhe]
    .filter(Boolean)
    .join(" · ");
  return {
    ...j,
    patch,
    r,
    resultado,
    detalhe,
    texto,
    sucesso: fim.sucesso,
    consumo,
    esgotado,
  };
}
export function jogar(
  f: Ficha,
  p: Pedido,
  canal: Canal,
  rng: Sorteio = rolar,
): Jogada {
  const j: Jogada = {
    id: crypto.randomUUID(),
    canal,
    pedido: p,
    titulo: "",
    texto: "",
    resultado: "",
    detalhe: "",
    anterior: f,
    patch: {},
    gasto: 0,
  };
  if (p.tipo === "uso") {
    const itens = inventario(f),
      c = consumir(itens, p.indice, rng);
    j.titulo = itens[p.indice].nome;
    j.resultado = c.texto;
    j.patch = { itens: c.lista, mochila: 0 };
    j.esgotado = !c.novo;
    j.isolado = {
      faces: [{ d: c.d, valor: c.valor }],
      total: c.valor,
      natural: false,
      explodiu: false,
    };
  } else if (p.tipo === "atributo") {
    const seq = cadeia(dado(f, p.atributo), false, rng);
    j.titulo = p.atributo;
    j.isolado = seq;
    j.detalhe = linha(seq);
    j.resultado = "Total " + seq.total + (seq.natural ? " · 20 natural" : "");
  } else if (p.tipo === "pausa") {
    if (f.pausa || !f.pv) throw Error("Pausa indisponível.");
    const a = rng(6),
      b = rng(6);
    const face = (valor: number) => ({
      faces: [{ d: 6, valor }],
      total: valor,
      natural: false,
      explodiu: false,
    });
    j.isolado = face(a);
    j.segundo = face(b);
    j.titulo = "Pausa curta";
    j.resultado = "2d6 [" + a + ", " + b + "] · +" + (a + b) + " PV";
    j.patch = {
      pausa: true,
      pv: Math.min(12 + dado(f, "Corpo"), f.pv + a + b),
    };
    j.esgotado = true;
  } else {
    let c: Config;
    const base = { itens: [], bazinga: "" as const, social: false };
    if (p.tipo === "ataque") {
      const a = prepararAtaque(f, p.ataque, p.dt);
      j.titulo = a.nome;
      c = {
        ...base,
        atributo: a.atributo,
        habilidade: a.habilidade,
        bonus: p.bonus + a.preparo,
        dt: a.dt,
      };
    } else if (p.tipo === "reparo") {
      j.titulo = "Reparar proteção";
      c = {
        ...base,
        atributo: "Mente",
        habilidade: "Reparos",
        bonus: 0,
        dt: p.dt,
      };
    } else if (p.tipo === "defesa") {
      j.titulo = p.acao;
      c = {
        ...base,
        atributo: "Conflito",
        habilidade: "Luta",
        bonus: bonusReacao[p.mult],
        dt: p.dt + ajusteDT[p.mult],
      };
    } else {
      j.titulo = p.config.habilidade;
      c = p.config;
    }
    return concluir(j, lancar(f, c, rng), f, rng);
  }
  j.texto = [j.titulo, j.resultado, j.detalhe].filter(Boolean).join(" · ");
  return j;
}

export function gastar(j: Jogada, f: Ficha, rng: Sorteio = rolar) {
  if (
    !j.r ||
    j.canal === "mestre" ||
    j.gasto >= j.r.disponivel ||
    j.patch.adv !== f.adv ||
    j.patch.socialFalhou !== f.socialFalhou
  )
    throw Error("O saldo ou a cena mudou. Faça outro teste.");
  return concluir({ ...j, gasto: j.gasto + 1 }, j.r, f, rng);
}
