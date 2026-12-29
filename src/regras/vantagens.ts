import { armaCurta, recurso } from "./combate";
import type { Estado } from "../Insignia";
import { maxPV, type Ficha } from "./ficha";
export const vantagens = [
  {
    nome: "Família",
    texto:
      "Dois ou mais personagens com esta Vantagem podem formar um vínculo e usar uma reserva compartilhada de até 5 PA. Os ganhos, gastos e perdas de cada integrante alteram o mesmo saldo. Para gastar PA da reserva, outro integrante do vínculo deve concordar.",
  },
  {
    nome: "Treino Pesado",
    texto:
      "Seu Corpo normal sobe um passo, até 1d12. Recalcule os PV máximos e use o novo dado para requisitos de equipamento.",
  },
  {
    nome: "Nós Vamos Viver para Sempre",
    texto:
      "Quando você tira um aliado de Morrendo, pode anular todo o dano de um único acerto que ele sofrer antes do início do próximo turno dele, sem gastar reação. Quando você anula o dano, o aliado fica Sangrando.",
  },
  {
    nome: "Na Minha Frente",
    texto:
      "Antes da rolagem de um ataque contra um aliado adjacente, gaste sua reação para virar o alvo, desde que o ataque também possa atingir você. Cada um fica na sua posição. Cada ataque pode ser interceptado uma vez.",
  },
  {
    nome: "Segura Minha Mão",
    texto:
      "Quando um aliado adjacente gastar a ação principal para superar um trauma, você pode gastar sua reação para dar +2 ao teste de Garra contra DT 9 dele.",
  },
  {
    nome: "Deixa Que Eu Aguento",
    texto:
      "Se você passar contra o Pavor de um perigo iminente e um aliado próximo rolar e falhar contra o mesmo perigo, pode receber o Dado de Pavor no lugar dele. Use enquanto estiver sem Pavor.",
  },
  {
    nome: "Ninguém Fica pra Trás",
    texto:
      "Gaste sua ação principal, seu movimento e sua reação para levar um aliado adjacente Inconsciente ou em Morrendo por até metade do seu deslocamento. Nenhum dos dois provoca ataques de oportunidade durante esse resgate.",
  },
  {
    nome: "Corta Caminho",
    texto:
      "Se converter a ação principal em movimento antes de começar a se deslocar, o terreno difícil custa movimento normal durante esse turno.",
  },
  {
    nome: "Jogo de Pernas",
    texto:
      "Ao gastar sua reação para Esquivar, você pode testar Corpo + Mobilidade no lugar de Conflito + Luta.",
  },
  {
    nome: "Vem pro Chão",
    texto:
      "Você pode testar Corpo + Esforço para tentar a manobra Derrubar. O alvo resiste normalmente.",
  },
  {
    nome: "Bolso de Emergência",
    texto:
      "No Interlúdio, escolha dois itens diferentes de 1 espaço. Eles ocupam 0 espaços enquanto estiverem nos seus bolsos, até sua próxima escolha.",
  },
  {
    nome: "Até Quebrar",
    texto:
      "Na primeira vez que o teste de desgaste quebraria uma arma corpo a corpo sua, ela continua utilizável com desgaste 1d4. Continue rolando desgaste normalmente. A arma quebra quando outro teste indicar quebra.",
  },
  {
    nome: "Mãos Vazias",
    texto:
      "Você pode tentar Estabilizar sem gastar um uso de kit de Medicina. Se fizer isso, aumente a DT em 2 e gaste a ação principal normalmente.",
  },
  {
    nome: "Eu Descanso Depois",
    texto:
      "Ao recuperar PV numa pausa curta, cure-se normalmente. Se a cura ultrapassar seu máximo de PV, você pode passar o excedente a um aliado que descansa com você, até o máximo de PV dele.",
  },
  {
    nome: "Eu Pago a Conta",
    texto:
      "Quando a falha de um aliado for confirmada, você pode gastar 1 PA para sofrer uma consequência no lugar dele, se a situação permitir. O teste continua sendo uma falha.",
  },
  {
    nome: "No Braço",
    texto:
      "Depois de acertar um ataque desarmado, você pode gastar sua reação para tentar Agarrar o alvo em um teste oposto. Se vencer, aplique o efeito normal da manobra.",
  },
] as const;
export type Vantagem = (typeof vantagens)[number]["nome"];
export function vagas(f: Ficha) {
  return f.vantagens && (f.vantagens.length || f.pronta)
    ? [...f.vantagens]
    : Array<string>(Math.min(6, Math.max(1, f.evolucao || 0))).fill("");
}
export const chaveIntervalo = (f: Ficha) =>
  f.mesa
    ? f.cenaVinculo?.startsWith(f.mesa + "/")
      ? f.mesa.slice(-16) + "/" + f.cenaVinculo.split("/")[1]
      : ""
    : "solo/" + (f.cena ?? 0);
export function registrarIntervalo(
  anteriores: string[] | undefined,
  chave: string,
) {
  return [
    ...(anteriores ?? []).filter(
      (id) => id.split("/")[0] !== chave.split("/")[0],
    ),
    chave,
  ];
}
export const tem = (f: Ficha, nome: Vantagem) => !!f.vantagens?.includes(nome);
export function definir(
  f: Ficha,
  i: number,
  nome: string,
  permanente: boolean,
  somar: boolean,
  interludio: boolean,
  forcar = false,
): Partial<Ficha> {
  const lista = vagas(f),
    anterior = lista[i],
    chave = chaveIntervalo(f);
  if (
    !Number.isInteger(i) ||
    i < 0 ||
    i > lista.length ||
    i >= 6 ||
    !vantagens.some((v) => v.nome === nome) ||
    lista.includes(nome)
  )
    throw Error("Selecione uma Vantagem disponível.");
  const preenchendo = anterior === "";
  if (
    !forcar &&
    !preenchendo &&
    (!interludio || !chave || f.avancos?.includes(chave) || lista.includes(""))
  )
    throw Error("Aguarde o próximo Interlúdio.");
  if (!forcar && anterior && f.permanentes?.includes(anterior))
    throw Error("Esta Vantagem é permanente.");
  lista[i] = nome;
  const patch: Partial<Ficha> = {
    vantagens: lista,
    evolucao: lista.length,
    permanentes: permanente
      ? [...(f.permanentes ?? []), nome]
      : (f.permanentes ?? []),
    somarTreino:
      nome === "Treino Pesado"
        ? f.origem === "Marombeiro"
          ? somar
          : null
        : anterior === "Treino Pesado"
          ? false
          : (f.somarTreino ?? null),
    ...(!forcar && !preenchendo
      ? { ultimoAvanco: chave, avancos: registrarIntervalo(f.avancos, chave) }
      : {}),
  };
  if (anterior) {
    patch.permanentes = patch.permanentes?.filter((x) => x !== anterior);
    patch.sinais = limparSinal(f, anterior);
  }
  if (anterior === "Bolso de Emergência") {
    if (
      !forcar &&
      f.itens.reduce((s, x) => s + (x.local === "bolso" ? x.espacos : 0), 0) > 4
    )
      throw Error("Libere espaço nos bolsos antes de trocar esta Vantagem.");
    patch.itens = f.itens.map((i) => ({ ...i, emergencia: false }));
  }
  const novoMaximo = maxPV({ ...f, ...patch });
  if (f.pronta && novoMaximo < maxPV(f)) patch.pv = Math.min(f.pv, novoMaximo);
  return patch;
}

function limparSinal(f: Ficha, nome: string) {
  const sinais = { ...f.sinais };
  delete sinais[nome];
  return sinais;
}
export function retirarVantagem(f: Ficha, i: number): Partial<Ficha> {
  const lista = vagas(f),
    anterior = lista[i];
  if (!anterior) return {};
  lista.splice(i, 1);
  const p: Partial<Ficha> = {
    vantagens: lista,
    evolucao: lista.length,
    permanentes: (f.permanentes ?? []).filter((x) => x !== anterior),
    sinais: limparSinal(f, anterior),
  };
  if (anterior === "Bolso de Emergência")
    p.itens = f.itens.map((item) => ({ ...item, emergencia: false }));
  if (anterior === "Treino Pesado") {
    p.somarTreino = null;
    const novoMaximo = maxPV({ ...f, ...p });
    if (novoMaximo < maxPV(f)) p.pv = Math.min(f.pv, novoMaximo);
  }
  return p;
}
export function prazo(f: Ficha, sessao: number, duracao: string) {
  const chave = chaveIntervalo(f);
  return duracao === "Cena"
    ? chave
    : duracao === "Sessão"
      ? chave.split("/")[0] + "#" + sessao
      : "";
}
export function situacao(
  f: Ficha,
  nome: string,
  sessao = 1,
): { estado: Estado; motivo: string; manual?: boolean } {
  const marca = f.sinais?.[nome];
  if (
    marca &&
    (!marca.prazo ||
      marca.prazo === prazo(f, sessao, "Sessão") ||
      marca.prazo === chaveIntervalo(f))
  ) {
    const ate = !marca.prazo
      ? "até remover"
      : marca.prazo.includes("#")
        ? "nesta sessão"
        : "nesta cena";
    return {
      estado: marca.estado,
      motivo: "Marca da mesa · " + ate,
      manual: true,
    };
  }
  if (f.pronta)
    switch (nome) {
      case "Treino Pesado":
        return {
          estado: "Ativa",
          motivo: "O aumento já entra no dado de Corpo.",
        };
      case "Bolso de Emergência":
        if (f.bolsos?.includes(chaveIntervalo(f)))
          return {
            estado: "Usada",
            motivo: "Nova escolha no próximo Interlúdio.",
          };
        break;
      case "Eu Descanso Depois":
        if (f.pausa)
          return {
            estado: "Recarga",
            motivo: "Uma nova pausa exige descanso completo.",
          };
        break;
      case "Deixa Que Eu Aguento":
        if (f.pavor)
          return { estado: "Bloqueada", motivo: "Você já está sob Pavor." };
        break;
      case "Eu Pago a Conta":
        if (!f.adv)
          return {
            estado: "Bloqueada",
            motivo: "Você precisa de 1 PA para assumir a consequência.",
          };
        break;
      case "Até Quebrar": {
        const armas = f.itens.filter((x) => armaCurta(x) && recurso(x) > 0);
        if (!armas.length)
          return {
            estado: "Bloqueada",
            motivo: "Sem arma corpo a corpo utilizável.",
          };
        if (armas.every((x) => x.resistiuQuebra))
          return {
            estado: "Usada",
            motivo:
              "Todas as armas disponíveis já resistiram à primeira quebra.",
          };
        break;
      }
    }
  return { estado: "Disponível", motivo: "" };
}
export function sinal(f: Ficha, nome: string, sessao = 1) {
  return situacao(f, nome, sessao).estado;
}
