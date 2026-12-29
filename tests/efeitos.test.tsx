// @vitest-environment jsdom
import { beforeAll, afterEach, it, expect, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { nova, type Ficha } from "../src/regras/ficha";
import { sinal, vantagens } from "../src/regras/vantagens";
import {
  condicoes,
  marcasParanormais,
  impactos,
  penalidade,
} from "../src/regras/condicoes";
import { ExplicarDT, MarcaCondicao } from "../src/MarcaCondicao";
import { Insignia } from "../src/Insignia";
import { Vantagens } from "../src/Vantagens";
import { Notas } from "../src/Notas";
import type { Campanha, Relato, Rede } from "../src/campanha";
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);
const f: Ficha = {
  ...nova(),
  nome: "Lia",
  mesa: "a",
  pronta: true,
  vantagens: ["Família", "Eu Pago a Conta"],
  condicoes: ["Doente", "Fatigado", "Cegado"],
  adv: 0,
};
const click = (name: RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));
it("cada condição e marca tem sua própria silhueta", () => {
  const a = [...condicoes, ...marcasParanormais];
  const { container } = render(
    <>
      {a.map((x) => (
        <MarcaCondicao key={x.nome} nome={x.nome} />
      ))}
    </>,
  );
  expect(
    new Set(
      Array.from(
        container.querySelectorAll("[data-condicao] path:first-child"),
        (p) => p.getAttribute("d"),
      ),
    ).size,
  ).toBe(29);
});
it("explica a DT sem somar penalidades nem lançar dados", () => {
  const lista = impactos(f, "Corpo", "Mobilidade");
  expect(lista.map((x) => x.valor).sort()).toEqual([1, 2]);
  expect(penalidade(f, "Corpo", "Mobilidade", { visual: true })).toBe(3);
  render(<ExplicarDT base={9} teste="Mobilidade" efeitos={lista} />);
  click(/Explicar DT 11/);
  expect(screen.getByText("9 + 2 = 11")).toBeTruthy();
  expect(screen.getByText("Fatigado")).toBeTruthy();
  expect(screen.getByText("Doente")).toBeTruthy();
});
it("automaticamente mostra custos, pausa e Pavor e mantém prioridade da mesa", () => {
  expect(sinal(f, "Eu Pago a Conta")).toBe("Bloqueada");
  expect(sinal({ ...f, adv: 1 }, "Eu Pago a Conta")).toBe("Disponível");
  expect(sinal({ ...f, pausa: true }, "Eu Descanso Depois")).toBe("Recarga");
  expect(sinal({ ...f, pavor: 6 }, "Deixa Que Eu Aguento")).toBe("Bloqueada");
  expect(
    sinal(
      { ...f, sinais: { "Eu Pago a Conta": { estado: "Ativa", prazo: "" } } },
      "Eu Pago a Conta",
    ),
  ).toBe("Ativa");
});
it("acompanha a proteção de cada arma, inclusive quando há outra disponível", () => {
  const item = {
    nome: "Canivete",
    espacos: 1,
    desgaste: 4,
    resistiuQuebra: true,
  };
  expect(sinal({ ...f, itens: [item] }, "Até Quebrar")).toBe("Usada");
  expect(
    sinal(
      { ...f, itens: [item, { ...item, resistiuQuebra: false }] },
      "Até Quebrar",
    ),
  ).toBe("Disponível");
  expect(
    sinal({ ...f, itens: [{ ...item, desgaste: 0 }] }, "Até Quebrar"),
  ).toBe("Bloqueada");
});
it("distingue os 16 movimentos e preserva a arte estática", () => {
  const { container } = render(
    <>
      {vantagens.map((x) => (
        <Insignia key={x.nome} nome={x.nome} />
      ))}
    </>,
  );
  expect(
    new Set(
      [...container.querySelectorAll("[data-gesto]")].map((x) =>
        x.getAttribute("data-gesto"),
      ),
    ).size,
  ).toBe(16);
  expect(container.querySelectorAll("[data-figura]")).toHaveLength(16);
});
it("preparar um efeito entre fichas não consome recurso", () => {
  const alterar = vi.fn();
  render(<Vantagens f={{ ...f, adv: 1 }} alterar={alterar} dona />);
  click(/Eu Pago a Conta/);
  click(/Combinar com a mesa/);
  fireEvent.change(screen.getByLabelText("Aliado"), {
    target: { value: "Ivo" },
  });
  expect(screen.getByText(/Lia assume.*Ivo/)).toBeTruthy();
  expect(alterar).not.toHaveBeenCalled();
});

it("reúne as notas antigas e o acordo de Família sem alterar a ficha", () => {
  const tipos: Relato["tipo"][] = [
    "Cenas",
    "Anotações",
    "Ameaças",
    "Criatura",
    "Dados",
  ];
  const docs = tipos.map((tipo, i) => ({
    tipo,
    id: String(i),
    titulo: "Nota " + i,
    texto: i === 1 ? "Família" : "teste",
    fixado: i === 1,
    circulo: 1,
  }));
  const antes = f.adv;
  const { container } = render(
    <Notas c={{ id: "a" } as Campanha} docs={docs} rede={{} as Rede} />,
  );
  expect(
    Array.from(
      container.querySelectorAll(".nota strong"),
      (x) => x.textContent,
    ),
  ).toEqual(["Nota 1", "Nota 0", "Nota 2"]);
  fireEvent.change(screen.getByLabelText("Buscar nas anotações"), {
    target: { value: "familia" },
  });
  expect(container.querySelectorAll(".nota")).toHaveLength(1);
  fireEvent.click(screen.getByText("Nota 1"));
  expect(screen.getByDisplayValue("Família")).toBeTruthy();
  expect(f.adv).toBe(antes);
});
import { jogar, efeitoJogada } from "../src/regras/jogada";
it("a cápsula exibe o efeito real e o oculta em rolagens só do mestre", () => {
  const alvo = {
    ...f,
    pv: 12,
    condicoes: [],
    vantagens: ["Eu Descanso Depois", "Até Quebrar"],
    itens: [{ nome: "Canivete", espacos: 1, desgaste: 4 }],
  };
  const pausa = jogar(alvo, { tipo: "pausa" }, "eu", () => 6);
  expect(efeitoJogada(pausa)).toBe("Eu Descanso Depois");
  expect(efeitoJogada({ ...pausa, canal: "mestre" })).toBeUndefined();
  const quebra = jogar(alvo, { tipo: "uso", indice: 0 }, "grupo", () => 1);
  expect(efeitoJogada(quebra)).toBe("Até Quebrar");
  expect(efeitoJogada({ ...quebra, canal: "mestre" })).toBeUndefined();
  expect(
    efeitoJogada(jogar(alvo, { tipo: "uso", indice: 0 }, "eu", () => 4)),
  ).toBeUndefined();
});
it("a explicação mantém os empates sem somar e acompanha os sentidos do teste", () => {
  const alvo: Ficha = {
    ...f,
    condicoes: ["Doente", "Exausto", "Cegado", "Surdo"],
    exausto: "Corpo",
  };
  expect(impactos(alvo, "Corpo", "Luta").map((x) => x.valor)).toEqual([2, 2]);
  expect(penalidade(alvo, "Corpo", "Luta")).toBe(2);
  expect(penalidade(alvo, "Mente", "Investigação", { auditivo: true })).toBe(1);
  expect(penalidade(alvo, "Mente", "Investigação", { visual: true })).toBe(3);
});

import { Mesa } from "../src/Mesa";
it("a marca de Deixa Que Eu Aguento não revela Pavor a outros jogadores", () => {
  const tela = (uid: string) => (
    <Mesa
      f={{
        ...f,
        origem: "Militar",
        tracos: ["Atento"],
        vantagens: ["Deixa Que Eu Aguento"],
        pavor: 6,
        pavorAtivo: "x",
        cenaVinculo: "a/1",
      }}
      uid={uid}
      dona={false}
      leitura
      mesas={[
        {
          id: "a",
          nome: "Vila",
          mestre: "gm",
          membros: ["p", "gm", "outro"],
          bloqueados: [],
          circulo: 1,
          cena: { tipo: "Livre", numero: 1, pavor: "x" },
        },
      ]}
      eventos={[]}
      sair={() => {}}
      alterar={vi.fn()}
    />
  );
  const a = render(tela("outro"));
  click(/^Evolução$/);
  expect(
    screen.getByRole("button", { name: /Deixa Que Eu Aguento · Disponível/ }),
  ).toBeTruthy();
  a.rerender(tela("gm"));
  expect(
    screen.getByRole("button", { name: /Deixa Que Eu Aguento · Bloqueada/ }),
  ).toBeTruthy();
});
