import { ativar, dadoTraco, marcas, usados, grau } from "./identidade";
import { rolarPavor, faceSimples } from "./testes";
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
import { tem } from "./vantagens";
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
  | { tipo: "traco" | "superar"; indice: number; nome: string }
  | { tipo: "perigo" | "resistencia"; dt: number }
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
  pavor?: { d: number; valor: number };
  dadoRecurso?: { d: number; valor: number };
};
function concluir(j: Jogada, r: Rolagem, atual: Ficha, rng: Sorteio): Jogada {
  const { pedido: p, anterior: f, gasto, canal } = j;
  const fim = resolver(f, r, gasto);
  const patch: Partial<Ficha> =
    canal === "mestre"
      ? { adv: r.disponivel }
      : { adv: fim.adv, socialFalhou: fim.socialFalhou };
  if (r.pavor?.valor === 1 && canal !== "mestre" && !gasto) patch.pavor = 0;
  if (p.tipo === "superar" && fim.sucesso && canal !== "mestre") {
    patch.superados = Array.from(
      new Set([...(atual.superados ?? []), p.indice]),
    );
    j.esgotado = true;
  }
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
      if (canal === "mestre" && dano.desgasta && !info.fixo)
        extra += " · Solicite o desgaste ao jogador";
      if (info.fixo || (canal !== "mestre" && dano.desgasta)) {
        const itens = inventario(atual);
        if (info.preparo)
          itens[a.indice] = { ...itens[a.indice], preparada: false };
        const c = consumir(
          itens,
          info.fixo ? a.municao : a.indice,
          rng,
          tem(f, "Até Quebrar"),
        );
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
    // O custo da tentativa é público. O resultado do reparo cego fica com o mestre.
    if (canal === "mestre")
      peca.reparosPendentes = (peca.reparosPendentes ?? 0) + 1;
    else peca.usos = (peca.usos ?? max) + Number(fim.sucesso);
    patch.itens = itens;
    patch.mochila = 0;
    extra =
      canal === "mestre"
        ? peca.nome + " · Confirmar reparo com a mesa"
        : peca.nome + " · " + peca.usos + "/" + max + " usos";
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
  if (p.tipo === "ataque" && r.pavor && (!r.va || !r.vb))
    extra += " · Dano pelos dados originais";
  if (p.tipo === "superar")
    extra = fim.sucesso ? "Superado nesta cena" : "Interferência mantida";
  if (!fim.sucesso && p.tipo === "perigo")
    extra = "Após os ajustes, aplique Pavor na ficha.";
  if (!fim.sucesso && p.tipo === "resistencia")
    extra = "Após os ajustes, selecione o traço em risco na ficha.";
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
    detalhe: [r.aviso, detalhe].filter(Boolean).join(" · "),
    pavor: r.pavor,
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
  if (p.tipo === "traco") {
    j.patch = ativar(f, p.indice, p.nome);
    const face = faceSimples(dadoTraco(f, p.indice), rng);
    j.titulo = "Traço — " + p.nome.replaceAll(" · ", " / ");
    j.isolado = {
      faces: [face],
      total: face.valor,
      natural: false,
      explodiu: false,
    };
    j.resultado = "Total " + face.valor;
    j.detalhe = linha(j.isolado) + " · Dado separado";
    j.esgotado = usados(f, p.indice) + 1 >= grau(f, p.indice);
  } else if (p.tipo === "uso") {
    const itens = inventario(f),
      c = consumir(itens, p.indice, rng, tem(f, "Até Quebrar"));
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
    const medo = rolarPavor(f, rng);
    j.pavor = medo;
    const anulado = medo && seq.total < medo.valor;
    if (medo?.valor === 1 && canal !== "mestre") j.patch.pavor = 0;
    j.detalhe = [
      linha(seq),
      medo && "Pavor d" + medo.d + " [" + medo.valor + "]",
      anulado && "Atributo anulado pelo Pavor",
      medo?.valor === 1 && "Pavor encerrado",
    ]
      .filter(Boolean)
      .join(" · ");
    j.resultado =
      "Total " +
      (anulado ? 0 : seq.total) +
      (!anulado && seq.natural ? " · 20 natural" : "");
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
    } else if (p.tipo === "teste") {
      j.titulo = p.config.habilidade;
      c = p.config;
    } else {
      if (p.tipo === "superar") {
        const m = marcas(f)[p.indice];
        if (
          !m ||
          m.perdida ||
          m.nome !== p.nome ||
          f.superados?.includes(p.indice)
        )
          throw Error("Trauma indisponível.");
        j.titulo = "Superar — " + p.nome.replaceAll(" · ", " / ");
      } else
        j.titulo = p.tipo === "perigo" ? "Perigo iminente" : "Resistir à perda";
      c = {
        ...base,
        atributo: "Garra",
        habilidade: "Sangue-frio",
        bonus: 0,
        dt: "dt" in p ? p.dt : 9,
      };
    }
    return concluir(j, lancar(f, c, rng, p.tipo === "superar"), f, rng);
  }
  j.texto = [j.titulo, j.resultado, j.detalhe].filter(Boolean).join(" · ");
  return j;
}

export function gastar(j: Jogada, f: Ficha, rng: Sorteio = rolar) {
  if (
    !j.r ||
    j.r.anulada ||
    j.anterior.cenaVinculo !== f.cenaVinculo ||
    j.anterior.cena !== f.cena ||
    j.anterior.consequencia !== f.consequencia ||
    j.canal === "mestre" ||
    j.gasto >= j.r.disponivel ||
    j.patch.adv !== f.adv ||
    j.patch.socialFalhou !== f.socialFalhou
  )
    throw Error("O saldo ou a cena mudou. Faça outro teste.");
  return concluir({ ...j, gasto: j.gasto + 1 }, j.r, f, rng);
}
