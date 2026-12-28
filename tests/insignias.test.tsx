// @vitest-environment jsdom
import { it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { nova } from "../src/regras/ficha";
import { vantagens } from "../src/regras/vantagens";
import { Vantagens } from "../src/Vantagens";
import { Etiqueta } from "../src/Etiqueta";
const f = {
  ...nova(),
  pronta: true,
  adv: 3,
  vantagens: ["Eu Pago a Conta", "Treino Pesado"],
  permanentes: ["Treino Pesado"],
};
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);
it("mostra seis encaixes e esconde a regra até consultar sem gastar", () => {
  const alterar = vi.fn();
  const { container } = render(<Vantagens f={f} alterar={alterar} dona />);
  expect(container.querySelectorAll(".grade-insignias .insignia")).toHaveLength(
    6,
  );
  expect(container.querySelectorAll('[data-estado="Vazia"]')).toHaveLength(4);
  expect(screen.queryByText(/Quando a falha de um aliado/)).toBeNull();
  expect(
    screen.getByRole("button", { name: /Treino Pesado.*Permanente/ }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Eu Pago a Conta/ }));
  expect(screen.getByText(/Quando a falha de um aliado/)).toBeTruthy();
  expect(alterar).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Assumir por 1 PA/ }));
  expect(alterar).toHaveBeenCalledWith(expect.objectContaining({ adv: 2 }));
});
it("mostra as 16 artes diferentes na escolha", () => {
  const { container } = render(<Vantagens f={nova()} alterar={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: /Escolher Vantagem/ }));
  expect(
    new Set(
      [...container.querySelectorAll(".mostruario .peca [data-figura]")].map(
        (x) => x.getAttribute("d"),
      ),
    ).size,
  ).toBe(vantagens.length);
});
it("o último uso apaga os pontos e mantém o grau do traço", () => {
  const { container } = render(
    <Etiqueta
      f={{ ...f, tracos: ["Perspicaz"], graus: [2], usosTracos: [2] }}
      i={0}
      abrir={vi.fn()}
    />,
  );
  expect(container.querySelectorAll("[data-grau]")).toHaveLength(2);
  expect(container.querySelectorAll('[data-uso="livre"]')).toHaveLength(0);
  expect(container.querySelectorAll('[data-uso="gasto"]')).toHaveLength(2);
  expect(screen.getByRole("button", { name: /Grau 2 · 0 de 2/ })).toBeTruthy();
});

import { sinal, prazo } from "../src/regras/vantagens";
import { tracos } from "../src/regras/identidade";
import { arte } from "../src/arteInsignias";
it("separa os desenhos dos 19 traços e das 16 vantagens", () => {
  const silhuetas = [...tracos, ...vantagens].map((x) => arte[x.nome][2]);
  expect(new Set(silhuetas).size).toBe(35);
});
it("expira a marca no ciclo escolhido sem inventar recargas", () => {
  const a = { ...f, mesa: "x", cenaVinculo: "x/1" };
  const marcada = {
    ...a,
    sinais: {
      "Eu Pago a Conta": {
        estado: "Usada" as const,
        prazo: prazo(a, 2, "Sessão"),
      },
    },
  };
  expect(sinal({ ...marcada, cenaVinculo: "x/2" }, "Eu Pago a Conta", 2)).toBe(
    "Usada",
  );
  expect(sinal(marcada, "Eu Pago a Conta", 3)).toBe("Disponível");
  expect(sinal(f, "Treino Pesado")).toBe("Ativa");
});

import { Mesa } from "../src/Mesa";
it("desenha os seis ramos do Estigma e destaca o terceiro marco", () => {
  const { container } = render(
    <Mesa
      f={{ ...f, exposicao: 3, origem: "Militar", tracos: ["Atento"] }}
      uid="x"
      dona
      leitura={false}
      mesas={[]}
      eventos={[]}
      sair={() => {}}
      alterar={vi.fn()}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /^Evolução$/ }));
  expect(container.querySelectorAll(".estigma [data-ramo]")).toHaveLength(6);
  expect(
    container.querySelectorAll('.estigma [data-ramo="aceso"]'),
  ).toHaveLength(3);
});

it("cura e concessões sem mudança de limite preservam os PV extras do mestre", async () => {
  const { maxPV, nova } = await import("../src/regras/ficha");
  const { descanso, pausa } = await import("../src/regras/condicoes");
  const { definir } = await import("../src/regras/vantagens");
  const f = { ...nova(), pronta: true, vantagens: ["Eu Descanso Depois"] };
  f.pv = maxPV(f) + 2;
  expect(descanso(f).pv).toBe(f.pv);
  expect(pausa(f, 3)).toMatchObject({ pv: f.pv, excedente: 3 });
  expect(
    { ...f, ...definir(f, 1, "Família", false, false, false, true) }.pv,
  ).toBe(f.pv);
});

it("filtra por nome curto e volta à mesma peça sem mudar a ficha", () => {
  const alterar = vi.fn();
  render(<Vantagens f={nova()} alterar={alterar} />);
  fireEvent.click(screen.getByRole("button", { name: /Escolher Vantagem/ }));
  const buscar = screen.getByRole("searchbox", {
    name: "Buscar Vantagem",
  }) as HTMLInputElement;
  fireEvent.change(buscar, { target: { value: "resgate" } });
  const botao = screen.getByRole("button", { name: "Ninguém Fica pra Trás" });
  expect(botao.textContent).toBe("Resgate");
  fireEvent.click(botao);
  expect(screen.getByText("Ninguém Fica pra Trás")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voltar às Vantagens" }));
  expect(buscar.value).toBe("resgate");
  expect(document.activeElement).toBe(botao);
  expect(alterar).not.toHaveBeenCalled();
});
it("avisa qual Vantagem será substituída antes de confirmar", () => {
  const alterar = vi.fn();
  render(<Vantagens f={f} alterar={alterar} mestre />);
  fireEvent.click(screen.getByRole("button", { name: /Eu Pago a Conta/ }));
  fireEvent.click(screen.getByRole("button", { name: "Trocar Vantagem" }));
  fireEvent.click(screen.getByRole("button", { name: "Família" }));
  expect(screen.getByText(/Substitui Eu Pago a Conta/)).toBeTruthy();
  expect(alterar).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Forçar troca" }));
  expect(alterar).toHaveBeenCalledWith(
    expect.objectContaining({ vantagens: ["Família", "Treino Pesado"] }),
  );
});
