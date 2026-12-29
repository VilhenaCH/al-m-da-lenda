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
import { semReacao, pausa } from "./condicoes";
import { inventario, modelo } from "./inventario";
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

export const manobras = {
  Agarrar:
    "O alvo perde o deslocamento. Leve-o junto com metade do seu movimento.",
  Empurrar: "Desloque o alvo em 3 m.",
  Derrubar: "O alvo fica Caído. Levantar custa metade de um movimento.",
  Desarmar: "Derrube o item ou recolha-o com uma mão livre.",
};
export type Pedido =
  | { tipo: "manobra"; nome: keyof typeof manobras; esforco?: boolean }
  | { tipo: "estabilizar"; dt: number; semKit: boolean }
  | {
      tipo: "estado";
      nome: "Confuso" | "Em chamas" | "Envenenado" | "Gravidade";
      d: 4 | 6 | 20;
    }
  | { tipo: "traco" | "superar"; ajuda?: boolean; indice: number; nome: string }
  | { tipo: "perigo" | "resistencia"; dt: number }
  | { tipo: "teste"; config: Config }
  | { tipo: "atributo"; atributo: Atributo }
  | { tipo: "uso"; indice: number }
  | { tipo: "ataque"; ataque: Ataque; dt: number; bonus: number }
  | {
      tipo: "defesa";
      dt: number;
      mult: Multiplicador;
      pernas?: boolean;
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
  dano?: number;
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
  if (p.tipo === "manobra") {
    patch.adv = r.disponivel - gasto;
    patch.socialFalhou = f.socialFalhou;
    const resultado = "Total " + fim.total;
    const detalhe = [
      r.c.atributo + " " + linha(r.a),
      r.h + " " + linha(r.b),
      r.pavor && "Pavor d" + r.pavor.d + " [" + r.pavor.valor + "]",
      r.aviso,
      gasto && "PA +" + gasto,
      r.natural ? "20 natural" : r.critico ? "Crítico" : "",
      "Teste oposto · confirme o vencedor e os PA com a mesa",
    ]
      .filter(Boolean)
      .join(" · ");
    return {
      ...j,
      r,
      patch,
      resultado,
      detalhe,
      texto: [j.titulo, resultado, detalhe].join(" · "),
      pavor: r.pavor,
    };
  }
  if (p.tipo === "ataque") {
    const a = p.ataque,
      dano = impacto(f, a, r, fim.sucesso, fim.total);
    j.dano = dano.final;
    extra = dano.texto;
    if (
      a.indice === -1 &&
      fim.sucesso &&
      a.reacao !== "esquiva20" &&
      tem(f, "No Braço")
    )
      extra += " · No Braço · use a reação para Agarrar";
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
  } else if (p.tipo === "estabilizar") {
    if (p.semKit) {
      if (!tem(f, "Mãos Vazias")) throw Error("Mãos Vazias indisponível.");
      consumo = "Mãos Vazias · DT +2";
    } else {
      const itens = inventario(f),
        kit = itens.find(
          (x) => modelo(x).nome === "Kit de Medicina" && (x.usos ?? 3) > 0,
        );
      if (!kit)
        throw Error("Adicione um kit de Medicina com usos disponíveis.");
      kit.usos = (kit.usos ?? 3) - 1;
      patch.itens = itens;
      patch.mochila = 0;
      consumo = "Kit de Medicina · " + kit.usos + "/3 usos";
      esgotado = kit.usos === 0;
    }
    if (fim.sucesso)
      extra =
        "O aliado sai de Morrendo e recupera 1 PV." +
        (tem(f, "Nós Vamos Viver para Sempre")
          ? " Pode anular um acerto antes do turno dele. Ele fica Sangrando."
          : "");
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
  if (p.tipo === "estado") {
    const face = faceSimples(p.d, rng),
      v = face.valor;
    j.titulo = p.nome;
    j.isolado = { faces: [face], total: v, natural: false, explodiu: false };
    j.resultado = "Total " + v;
    const efeito =
      p.nome === "Confuso"
        ? v <= 2
          ? "Perde a ação"
          : v <= 4
            ? "Aja contra o alvo mais próximo"
            : "Aja normalmente"
        : p.nome === "Gravidade"
          ? v <= 4
            ? "Morte imediata"
            : v <= 7
              ? "Recupere 1 PV para um último ato na próxima rodada. Morte ao fim dela."
              : v <= 12
                ? "Morrendo · perca 2 PV máximos permanentemente"
                : v <= 17
                  ? "Morrendo · ferimento temporário"
                  : "Morrendo · sem sequela adicional"
          : v + " de dano · confirme a aplicação com a mesa";
    j.detalhe = linha(j.isolado) + " · " + efeito;
    j.esgotado = true;
  } else if (p.tipo === "traco") {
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
    const cura = pausa(f, a + b);
    j.resultado = "2d6 [" + a + ", " + b + "] · +" + cura.cura + " PV";
    if (cura.excedente)
      j.detalhe =
        "Até " + cura.excedente + " PV para outro aliado em descanso.";
    j.patch = { pausa: true, ...(canal !== "mestre" ? { pv: cura.pv } : {}) };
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
        disparo: !!a.fixo,
        visual: !!a.fixo,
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
    } else if (p.tipo === "estabilizar") {
      j.titulo = "Estabilizar";
      c = {
        ...base,
        habilidade: "Medicina",
        atributo: "Mente",
        dt: p.dt + (p.semKit ? 2 : 0),
        bonus: 0,
      };
    } else if (p.tipo === "manobra") {
      const especial =
        p.nome === "Derrubar" && tem(f, "Vem pro Chão") && p.esforco;
      j.titulo = p.nome;
      c = {
        ...base,
        habilidade: especial ? "Esforço" : "Luta",
        atributo: especial ? "Corpo" : "Conflito",
        bonus: 0,
        dt: 1,
        oposto: true,
      };
    } else if (p.tipo === "defesa") {
      if (semReacao(f, p.acao === "Esquiva"))
        throw Error("A condição impede esta reação.");
      const especial =
        p.acao === "Esquiva" && p.pernas && tem(f, "Jogo de Pernas");
      j.titulo = p.acao;
      c = {
        ...base,
        atributo: especial ? "Corpo" : "Conflito",
        habilidade: especial ? "Mobilidade" : "Luta",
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
        bonus: p.tipo === "superar" && p.ajuda ? 2 : 0,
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

export function efeitoJogada(j: Jogada) {
  if (j.canal === "mestre") return;
  const p = j.pedido,
    f = j.anterior;
  if (
    p.tipo === "defesa" &&
    p.pernas &&
    p.acao === "Esquiva" &&
    tem(f, "Jogo de Pernas")
  )
    return "Jogo de Pernas";
  if (
    p.tipo === "manobra" &&
    p.esforco &&
    p.nome === "Derrubar" &&
    tem(f, "Vem pro Chão")
  )
    return "Vem pro Chão";
  if (p.tipo === "superar" && p.ajuda) return "Segura Minha Mão";
  if (
    p.tipo === "pausa" &&
    j.isolado &&
    j.segundo &&
    pausa(f, j.isolado.total + j.segundo.total).excedente > 0
  )
    return "Eu Descanso Depois";
  if (p.tipo === "estabilizar") {
    if (j.sucesso && tem(f, "Nós Vamos Viver para Sempre"))
      return "Nós Vamos Viver para Sempre";
    if (p.semKit) return "Mãos Vazias";
  }
  if (
    p.tipo === "ataque" &&
    p.ataque.indice === -1 &&
    j.sucesso &&
    p.ataque.reacao !== "esquiva20" &&
    tem(f, "No Braço")
  )
    return "No Braço";
  if (p.tipo === "ataque" || p.tipo === "uso") {
    const i = p.tipo === "ataque" ? p.ataque.indice : p.indice;
    if (!f.itens[i]?.resistiuQuebra && j.patch.itens?.[i]?.resistiuQuebra)
      return "Até Quebrar";
  }
}
