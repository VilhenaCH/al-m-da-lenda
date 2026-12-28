import type { Evento } from "./campanha";
import type { Ficha } from "./regras/ficha";

// Uma gravação de jogada é indivisível. O servidor confere a cena e grava
// o evento no canal original na mesma transação que os custos da ficha.
type Passo = { f: Ficha } & (
  | { evento: Evento; antes: Ficha; cancelado?: boolean }
  | { evento?: never; edicao: Partial<Ficha> }
);
export type Pendente = {
  dono: string;
  f: Ficha;
  passos: Passo[];
  jogada: boolean;
};

function pendente(dono: string, passos: Passo[]): Pendente {
  return {
    dono,
    passos,
    f: passos[passos.length - 1].f,
    jogada: passos.some((p) => !!p.evento || !!p.edicao.historico?.length),
  };
}

export function enfileirar(
  anterior: Pendente | undefined,
  dono: string,
  base: Ficha,
  patch: Partial<Ficha>,
  evento?: Evento,
) {
  // Uma nova queda pode acontecer antes da confirmação da cura.
  const condicoes = patch.condicoes ?? base.condicoes;
  if (!base.pv && patch.pv && patch.pv > 0 && condicoes?.length) {
    const cansaco = patch.porCansaco ?? base.porCansaco;
    patch = {
      ...patch,
      condicoes: condicoes.filter(
        (n) =>
          n !== "Morrendo" &&
          (n !== "Inconsciente" ||
            cansaco ||
            (patch.inconscienteManual ?? base.inconscienteManual)),
      ),
    };
  }
  const f = { ...base, ...patch };
  if (f.mesa) f.historico = [];
  const passos = anterior?.passos.slice() ?? [];
  const ultimo = passos.at(-1);
  if (evento) passos.push({ evento, antes: base, f });
  else {
    // Digitação e ajustes manuais consecutivos podem compartilhar uma escrita.
    // A substituição mantém intacto o objeto que já está em trânsito.
    const edicao =
      ultimo && !ultimo.evento ? { ...ultimo.edicao, ...patch } : patch;
    if (ultimo && !ultimo.evento) passos.pop();
    passos.push({ f, edicao });
  }
  return pendente(dono, passos);
}

export function semEfeito(e: Evento): Evento {
  const motivo = "Sem efeito · A cena ou o Pavor mudou · ";
  return e.texto.startsWith(motivo)
    ? e
    : { ...e, texto: (motivo + e.texto).slice(0, 3000) };
}

export function confirmar(atual: Pendente, enviado: Passo, atrasada: boolean) {
  if (atual.passos[0] !== enviado) return { restante: atual };
  const passos = atual.passos.slice(1);
  let restaurada: Ficha | undefined;
  if (atrasada && enviado.evento && !enviado.cancelado) {
    // Os próximos testes usaram o saldo e inventário provisórios. Conservar
    // cada tentativa, retirar efeitos dependentes e reaplicar as edições.
    let base = enviado.antes;
    for (const [i, p] of passos.entries()) {
      if (p.evento) {
        passos[i] = {
          f: base,
          antes: base,
          evento: semEfeito(p.evento),
          cancelado: true,
        };
      } else {
        base = { ...base, ...p.edicao };
        passos[i] = { ...p, f: base };
      }
    }
    restaurada = base;
  }
  return {
    restaurada,
    restante: passos.length ? pendente(atual.dono, passos) : undefined,
  };
}
