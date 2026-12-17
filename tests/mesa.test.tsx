// @vitest-environment jsdom
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { useState } from "react";
import { nova, escala, type Ficha } from "../src/regras/ficha";
import { solido } from "../src/poliedros";
import {
  destino,
  podeEditar,
  type Campanha,
  type Canal,
  type Evento,
} from "../src/campanha";
import { Mesa, Historico } from "../src/Mesa";
import {
  inventario,
  capacidade,
  impedimento,
  usados,
  catalogo,
} from "../src/regras/inventario";
const c: Campanha = {
  id: "mesa",
  mestre: "gm",
  membros: ["gm", "eu", "colega"],
  bloqueados: [],
  nome: "Teste",
  circulo: 1,
};
const ficha: Ficha = {
  ...nova(),
  pronta: true,
  nome: "Lia",
  origem: "Nerdola",
  pv: 17,
  mesa: c.id,
  privada: true,
  edicao: "dono",
  dados: { Mente: 10, Garra: 12, Conflito: 4, Corpo: 8, Carisma: 6 },
  tracos: ["Atento", "Brincalhão", "Paciente", "Leal"],
  traumas: "Escuro",
};
const registrar = vi.fn();
function F({ dona = true }) {
  const [f, set] = useState(ficha);
  return (
    <Mesa
      f={f}
      uid="eu"
      dona={dona}
      leitura={!dona}
      mesas={[c]}
      eventos={[]}
      sair={() => {}}
      alterar={(p, e) => {
        set({ ...f, ...p });
        registrar(p, e);
      }}
    />
  );
}
const button = (name: RegExp) =>
  screen.getByRole("button", { name }) as HTMLButtonElement;
const click = (name: RegExp) => fireEvent.click(button(name));
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  registrar.mockClear();
});
it.each(escala)("gera cada face do d%i com normal unitária", (d) => {
  const faces = solido(d);
  expect(faces.length).toBe(d);
  for (const f of faces) {
    expect(Math.hypot(...f.n)).toBeCloseTo(1);
    expect(f.vertices).toHaveLength(d === 12 ? 5 : d === 6 || d === 10 ? 4 : 3);
  }
});
it("mantém só 5 resultados expostos e 40 anteriores em ordem", () => {
  const f = {
    ...ficha,
    historico: Array.from({ length: 56 }, (_, i) => ({
      texto: "Teste " + i + " DT 9",
      quando: i,
    })),
  };
  const { container } = render(<Historico dados={[f]} />);
  expect(container.querySelectorAll(".event").length).toBe(5);
  click(/Ver anteriores \(40\)/);
  expect(container.querySelectorAll(".event").length).toBe(45);
  expect(screen.queryByText("Teste 10 DT 9")).toBeNull();
  click(/Ocultar anteriores/);
  expect(container.querySelectorAll(".event").length).toBe(5);
});
it("preserva inventário antigo e valida equipamento, Corpo e volume", () => {
  const itens = inventario({
    ...ficha,
    mochila: 3,
    itens: [
      { nome: "Caixa", espacos: 4 },
      { nome: "Corda", espacos: 2 },
    ],
  });
  expect(capacidade(itens)).toBe(3);
  expect(usados(itens, "bolso")).toBe(4);
  expect(usados(itens, "mochila")).toBe(2);
  expect(
    impedimento(ficha, itens, { nome: "Corda", espacos: 2, local: "mochila" }),
  ).toMatch(/Sem espaço/);
  expect(
    impedimento(ficha, itens, {
      nome: "Proteção pesada",
      espacos: 2,
      local: "equipado",
    }),
  ).toMatch(/Corpo/);
  expect(catalogo.filter((x) => x.tipo === "arma")).toHaveLength(19);
});
it("dá espaços apenas com a mochila equipada e impede remoção quando cheia", () => {
  render(<F />);
  click(/Inventário/);
  expect(screen.queryByText("Mochila")).toBeNull();
  click(/Adicionar item/);
  click(/^Mochila/);
  click(/Adicionar ao inventário/);
  expect(
    screen.getAllByRole("button", { name: "Adicionar em Mochila" }),
  ).toHaveLength(8);
  click(/Adicionar item/);
  click(/^Corda/);
  click(/Adicionar ao inventário/);
  click(/^Corda/);
  fireEvent.change(screen.getByLabelText("Local"), {
    target: { value: "mochila" },
  });
  click(/Salvar item/);
  expect(
    screen.getAllByRole("button", { name: "Adicionar em Mochila" }),
  ).toHaveLength(6);
  click(/^Mochila$/);
  expect(button(/Remover item/).disabled).toBe(true);
}, 15000);
it("traz o trauma antigo, permite marcar perdas e protege a leitura", () => {
  render(<F />);
  click(/Escuro Ativo/);
  click(/Marcar como perdido/);
  expect(button(/Escuro Perdido/)).toBeTruthy();
  click(/Leal Ativo/);
  click(/Confirmar perda/);
  expect(button(/Leal Perdido/)).toBeTruthy();
  cleanup();
  render(<F dona={false} />);
  expect(screen.queryByText("Acesso")).toBeNull();
  expect(button(/Aumentar Adversidade/).matches(":disabled")).toBe(true);
  expect(button(/^Luta/).disabled).toBe(true);
});
it("só permite edição dentro do público da ficha", () => {
  expect(podeEditar(ficha, "eu", "gm", c)).toBe(false);
  expect(podeEditar({ ...ficha, edicao: "mestre" }, "eu", "gm", c)).toBe(true);
  expect(podeEditar({ ...ficha, edicao: "grupo" }, "eu", "colega", c)).toBe(
    false,
  );
  expect(
    podeEditar(
      { ...ficha, privada: false, edicao: "grupo" },
      "eu",
      "colega",
      c,
    ),
  ).toBe(true);
  render(<F />);
  click(/^Acesso$/);
  expect(screen.queryByText("Toda a mesa")).toBeNull();
  fireEvent.click(screen.getByLabelText(/Ficha privada/));
  fireEvent.change(screen.getByLabelText(/Quem pode editar/), {
    target: { value: "grupo" },
  });
  expect(registrar).toHaveBeenLastCalledWith({ edicao: "grupo" }, undefined);
});
it.each(["grupo", "dupla", "eu", "mestre"] as Canal[])(
  "separa resultado para %s do documento da ficha",
  (canal) => {
    render(<F />);
    click(/^Luta/);
    fireEvent.change(screen.getByLabelText(/Quem vê/), {
      target: { value: canal },
    });
    vi.spyOn(Math, "random").mockReturnValue(0);
    click(/^Rolar d4/);
    if (canal === "mestre") {
      expect(screen.queryByText(/Falha · 2/)).toBeNull();
      click(/Confirmar e enviar/);
    } else click(/Confirmar resultado/);
    const [patch, e] = registrar.mock.calls[0] as [Partial<Ficha>, Evento];
    expect(patch.historico).toEqual([]);
    expect(e.canal).toBe(canal);
    expect(e.texto).toMatch(/Falha/);
    const rotas = destino(e);
    expect(rotas.includes("mesas/mesa/publicas")).toBe(canal === "grupo");
    expect(rotas.includes("mesas/mesa/segredos")).toBe(
      ["mestre", "dupla"].includes(canal),
    );
    expect(rotas.includes("usuarios/eu/rolagens")).toBe(
      ["eu", "dupla"].includes(canal),
    );
  },
);
