// @vitest-environment jsdom
import { PreferenciasDoSite } from "../src/Ajustes";
import { Segurar } from "../src/Segurar";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  render,
  screen,
  fireEvent,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { nova, escala, type Ficha } from "../src/regras/ficha";
import { solido } from "../src/poliedros";
import {
  canais,
  destino,
  podeEditar,
  type Campanha,
  type Canal,
  type Evento,
} from "../src/campanha";
import { Sons } from "../src/sons";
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
const solo: Ficha = { ...ficha, mesa: "", privada: false };
function F({
  dona = true,
  base = ficha,
  registrando = false,
  cancelamento = 0,
}) {
  const [f, set] = useState(base);
  return (
    <Mesa
      f={f}
      registrando={registrando}
      cancelamento={cancelamento}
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
it("no celular, só Perfil mostra a identificação, a cena, os atributos, os pontos, os traços e a origem", () => {
  vi.stubGlobal("matchMedia", (q: string) => ({
    matches: q === "(max-width: 800px)",
  }));
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  try {
    const { container } = render(<F />);
    const blocos = [
      ".topo-personagem",
      ".cena-leitura",
      ".atributos-rapidos",
      ".resumo-vital",
      ".perfil-col",
      ".tag-traco",
      ".identity",
    ];
    expect(container.querySelector(blocos.join(","))).toBeNull();
    click(/^Perfil$/);
    for (const seletor of blocos)
      expect(container.querySelector(seletor)).toBeTruthy();
    click(/^Recolher PV e PA$/);
    fireEvent.click(container.querySelector(".identity summary")!);
    expect(
      container.querySelector(".identity details[open] .livro")?.textContent,
    ).toContain("Siga as demais regras do teste.");
    for (const nome of [
      /^Habilidades$/,
      /^Abrir combate$/,
      /^Abrir itens$/,
      /^Mais$/,
    ]) {
      click(nome);
      expect(container.querySelector(blocos.join(","))).toBeNull();
    }
    expect(container.querySelector(".abas-recursos")).toBeNull();
    click(/^Evolução$/);
    expect(screen.getByText("Evolução")).toBeTruthy();
    click(/^Perfil$/);
    expect(button(/^Recolher PV e PA$/).getAttribute("aria-expanded")).toBe(
      "true",
    );
  } finally {
    vi.unstubAllGlobals();
  }
}, 15000);

it("mantém os cinco testes puros no cabeçalho do computador", () => {
  const { container } = render(<F />);
  expect(
    container.querySelectorAll(".topo-personagem .teste-isolado"),
  ).toHaveLength(5);
});
it("no computador mantém o perfil e as regras da origem ao consultar o inventário", () => {
  const { container } = render(
    <F base={{ ...ficha, escolha: "Investigação" }} />,
  );
  click(/^Inventário$/);
  expect(container.querySelector(".topo-personagem")?.textContent).toContain(
    "Lia",
  );
  expect(container.querySelector(".treinos-origem")?.textContent).toContain(
    "Tecnologia d6 · Investigação d6",
  );
  fireEvent.click(container.querySelector(".identity summary")!);
  expect(
    container.querySelector(".identity details[open] .livro")?.textContent,
  ).toContain("Siga as demais regras do teste.");
  expect(container.querySelector(".identity .abertura")).toBeNull();
});
it("troca só o atributo da habilidade escolhida e registra também a rerrolagem", () => {
  render(<F />);
  vi.spyOn(Math, "random").mockReturnValue(0);
  click(/^Rolagem rápida/);
  const seletor = screen.getByLabelText(
    "Atributo de Luta",
  ) as HTMLSelectElement;
  fireEvent.change(seletor, { target: { value: "Mente" } });
  expect(registrar).not.toHaveBeenCalled();
  click(/^Luta · Mente · d10/);
  expect(seletor.value).toBe("Conflito");
  expect(screen.queryByRole("dialog")).toBeNull();
  const primeiro = registrar.mock.calls[0][1];
  expect(primeiro.texto).toContain("Mente");
  click(/^Rerrolar/);
  const segundo = registrar.mock.calls[1][1];
  expect(segundo.id).not.toBe(primeiro.id);
  expect(segundo.texto).toContain(
    "Rerrolagem de " + primeiro.texto.split(" ")[0],
  );
  expect(segundo.texto).toContain("Mente");
  expect(segundo.canal).toBe(primeiro.canal);
  click(/Fechar rolagem/);
  expect(registrar).toHaveBeenCalledTimes(2);
}, 15000);

it("cancela exclusões interrompidas e exige quatro segundos contínuos", () => {
  vi.useFakeTimers();
  vi.stubGlobal("PointerEvent", MouseEvent);
  try {
    const fn = vi.fn();
    const { unmount } = render(<Segurar executar={fn}>Excluir</Segurar>);
    const b = button(/Excluir/);
    fireEvent.click(b);
    fireEvent.pointerDown(b, { button: 0 });
    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(b.textContent).toContain("Segure 1 s");
    fireEvent.pointerUp(b);
    expect(b.textContent).toContain("Segure 4 s");
    fireEvent.keyDown(b, { key: "Enter" });
    fireEvent.blur(b);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(fn).not.toHaveBeenCalled();
    fireEvent.pointerDown(b, { button: 0 });
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    fireEvent.pointerUp(b);
    fireEvent.keyDown(b, { key: " " });
    unmount();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(fn).toHaveBeenCalledTimes(1);
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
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
  for (let pagina = 2; pagina <= 9; pagina++) {
    if (pagina > 2) click(/^Mais antigas$/);
    const entradas = container.querySelectorAll(".event");
    expect(entradas).toHaveLength(5);
    fireEvent.click(entradas[0].querySelector("button")!);
    expect(entradas[0].textContent).toContain(
      "Teste " + (60 - pagina * 5) + " DT 9",
    );
  }
  expect(button(/^Mais antigas$/).disabled).toBe(true);
  expect(screen.queryByText("Teste 10 DT 9")).toBeNull();
  click(/^Mais recentes$/);
  fireEvent.click(container.querySelector(".event button")!);
  expect(container.querySelector(".event")?.textContent).toContain(
    "Teste 20 DT 9",
  );
  click(/^Voltar às últimas cinco$/);
  fireEvent.click(container.querySelector(".event button")!);
  expect(container.querySelector(".event")?.textContent).toContain(
    "Teste 55 DT 9",
  );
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
  fireEvent.change(screen.getByLabelText("Buscar item"), {
    target: { value: "Mochila" },
  });
  click(/^Mochila/);
  click(/Adicionar ao inventário/);
  expect(
    screen.getAllByRole("button", { name: "Adicionar em Mochila" }),
  ).toHaveLength(8);
  click(/Adicionar item/);
  fireEvent.change(screen.getByLabelText("Buscar item"), {
    target: { value: "Corda" },
  });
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
  render(<F base={solo} />);
  click(/Escuro Ativo/);
  click(/Marcar como perdido/);
  click(/Confirmar perda/);
  expect(button(/Escuro Perdido/)).toBeTruthy();
  click(/Leal Ativo/);
  click(/Perder traço/);
  click(/Confirmar perda/);
  expect(button(/Leal Perdido/)).toBeTruthy();
  cleanup();
  render(<F dona={false} />);
  expect(screen.queryByText("Acesso")).toBeNull();
  expect(button(/^1 PA$/).matches(":disabled")).toBe(true);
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
  click(/^Ações do personagem$/);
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
    const audio = vi.spyOn(Sons.prototype, "tocar");
    render(<F />);
    click(/^Luta/);
    click(/^Quem vê/);
    fireEvent.click(screen.getByRole("button", { name: canais[canal] }));
    vi.spyOn(Math, "random").mockReturnValue(0);
    click(/^Rolar d4/);
    expect(audio.mock.calls.map(([efeito]) => efeito)).toEqual(
      canal === "mestre" ? [] : ["falha"],
    );
    expect(!!screen.queryByLabelText("Dados tridimensionais")).toBe(
      canal !== "mestre",
    );
    if (canal === "mestre") {
      expect(screen.queryByText(/Falha · 2/)).toBeNull();
    }
    expect(registrar).toHaveBeenCalledTimes(1);
    click(/Fechar rolagem/);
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
it("troca as barras por pontos e permite zerar e preencher pelo teclado", () => {
  const { container } = render(<F />);
  expect(container.querySelectorAll(".pv .marcadores button")).toHaveLength(20);
  expect(container.querySelectorAll(".pa .marcadores button")).toHaveLength(5);
  expect(
    container.querySelectorAll('.pv button[aria-pressed="true"]'),
  ).toHaveLength(17);
  expect(container.querySelector(".stats meter")).toBeNull();
  click(/^13 PV$/);
  expect(registrar).toHaveBeenLastCalledWith({ pv: 13 }, undefined);
  click(/^13 PV$/);
  expect(registrar).toHaveBeenLastCalledWith({ pv: 12 }, undefined);
  fireEvent.keyDown(button(/^12 PV$/), { key: "End" });
  expect(registrar).toHaveBeenLastCalledWith({ pv: 20 }, undefined);
  fireEvent.keyDown(button(/^20 PV$/), { key: "Home" });
  expect(registrar).toHaveBeenLastCalledWith({ pv: 0 }, undefined);
  expect(
    container.querySelectorAll(".pv .marcadores path[fill='none']"),
  ).toHaveLength(20);
  click(/^1 PV$/);
  expect(
    container.querySelectorAll(".pv .marcadores path[fill='currentColor']"),
  ).toHaveLength(1);
  click(/^1 PV$/);
  expect(registrar).toHaveBeenLastCalledWith({ pv: 0 }, undefined);
  expect(
    container.querySelectorAll(".pv .marcadores path[fill='currentColor']"),
  ).toHaveLength(0);
  click(/^5 PA$/);
  click(/^1 PA$/);
  expect(container.querySelectorAll(".pa .labareda")).toHaveLength(1);
  click(/^1 PA$/);
  expect(registrar).toHaveBeenLastCalledWith({ adv: 0 }, undefined);
  expect(container.querySelectorAll(".pa .labareda")).toHaveLength(0);
  expect(
    container.querySelectorAll(".pa .marcadores path[fill='none']"),
  ).toHaveLength(5);
  expect(
    container.querySelectorAll('.pa button[aria-pressed="true"]'),
  ).toHaveLength(0);
}, 15000);
it("edita nome e idade de uma vez e cancela mudanças sem tocar em PV", () => {
  render(<F />);
  click(/^Ações do personagem$/);
  click(/^Editar personagem$/);
  fireEvent.change(screen.getByLabelText(/Nome do sobrevivente/), {
    target: { value: "  Clara " },
  });
  fireEvent.change(screen.getByLabelText("Idade"), { target: { value: "23" } });
  click(/^Salvar alterações$/);
  expect(registrar).toHaveBeenCalledWith(
    { nome: "Clara", idade: "23" },
    undefined,
  );
  expect(screen.getByText(/23 anos/)).toBeTruthy();
  click(/^Ações do personagem$/);
  click(/^Editar personagem$/);
  fireEvent.change(screen.getByLabelText(/Nome do sobrevivente/), {
    target: { value: " " },
  });
  expect(button(/^Salvar alterações$/).disabled).toBe(true);
  click(/^Cancelar$/);
  expect(registrar).toHaveBeenCalledTimes(1);
  cleanup();
  render(<F dona={false} />);
  expect(screen.queryByText("Editar personagem")).toBeNull();
  expect(screen.queryByText("Excluir")).toBeNull();
}, 15000);
it.each([3, 9])(
  "apaga o último PA gasto e distingue ganho por falha com DT %i",
  (dt) => {
    const { container } = render(<F />);
    click(/^1 PA$/);
    click(/^Luta/);
    fireEvent.change(screen.getByLabelText("DT personalizada"), {
      target: { value: String(dt) },
    });
    vi.spyOn(Math, "random").mockReturnValue(0);
    click(/^Rolar d4/);
    const janela = screen.getByRole("complementary", {
      name: "Última rolagem",
    });
    const gastar = within(janela).getByRole("button", {
      name: "Gastar 1 PA",
    }) as HTMLButtonElement;
    fireEvent.click(gastar);
    expect(gastar.disabled).toBe(true);
    expect(within(janela).queryByLabelText("DT personalizada")).toBeNull();
    const saldo = dt === 3 ? 0 : 1;
    expect(screen.getByText("Saldo final · " + saldo + " / 5 PA")).toBeTruthy();
    expect(registrar.mock.calls.at(-1)?.[1].texto).toContain("Ajuste #");
    click(/Fechar rolagem/);
    expect(container.querySelectorAll(".pa .labareda")).toHaveLength(saldo);
    expect(registrar.mock.calls.at(-1)?.[0].adv).toBe(saldo);
  },
  15000,
);
it("mantém a DT em sincronia com o nível selecionado e permite editar o valor", () => {
  render(<F />);
  click(/^Luta/);
  const dt = screen.getByLabelText("DT personalizada") as HTMLInputElement;
  expect(dt.inputMode).toBe("numeric");
  click(/12 Difícil/);
  expect(dt.value).toBe("12");
  fireEvent.change(dt, { target: { value: "17" } });
  expect(button(/12 Difícil/).getAttribute("aria-pressed")).toBe("false");
  click(/7 Fácil/);
  expect(dt.value).toBe("7");
});
it("mede o conteúdo da cápsula ao salvar e revelar a jogada sem repetir a rolagem", () => {
  let medir = () => {};
  const parar = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private callback: () => void) {}
      observe(el: HTMLElement) {
        if (el.classList.contains("medida-capsula")) medir = this.callback;
      }
      disconnect = parar;
      unobserve() {}
    },
  );
  try {
    const tela = (pendente = false) => (
      <div className="site">
        <F registrando={pendente} />
      </div>
    );
    const { container, rerender } = render(tela());
    const site = container.querySelector<HTMLElement>(".site")!;
    vi.spyOn(Math, "random").mockReturnValue(0);
    click(/^Rolagem rápida$/);
    click(/^Luta ·/);
    const corpo = site.querySelector<HTMLElement>(".medida-capsula")!;
    const altura = vi.spyOn(corpo, "offsetHeight", "get");
    rerender(tela(true));
    altura.mockReturnValue(220);
    medir();
    expect(site.style.getPropertyValue("--altura-capsula")).toBe("220px");
    expect(corpo.querySelector(".placar")).toBeTruthy();
    expect(corpo.textContent).toContain("Sincronizando");
    expect(button(/^Rerrolar/).disabled).toBe(false);
    expect(button(/^Amparo ·/).disabled).toBe(false);
    rerender(tela());
    altura.mockReturnValue(252);
    medir();
    expect(site.style.getPropertyValue("--altura-capsula")).toBe("252px");
    expect(corpo.querySelector(".placar")).toBeTruthy();
    fireEvent.click(corpo.querySelector(".titulo-jogada")!);
    expect(corpo.querySelector(".corpo-capsula")!.hasAttribute("inert")).toBe(
      true,
    );
    click(/Fechar rolagem/);
    expect(parar).toHaveBeenCalled();
    expect(site.style.getPropertyValue("--altura-capsula")).toBe("");
    expect(registrar).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
}, 15000);
it("descarta a cápsula cancelada sem manter o resultado durante a animação de saída", () => {
  const tela = (cancelamento: number) => (
    <PreferenciasDoSite uid="">
      <F cancelamento={cancelamento} />
    </PreferenciasDoSite>
  );
  const { container, rerender } = render(tela(0));
  click(/^Rolagem rápida$/);
  click(/^Luta ·/);
  expect(container.querySelector(".capsula")).toBeTruthy();
  rerender(tela(1));
  expect(container.querySelector(".capsula")).toBeNull();
  expect(registrar).toHaveBeenCalledTimes(1);
}, 15000);
it("rola no toque, conserva DT e público e aplica PA sem sortear de novo", () => {
  render(<F />);
  click(/^1 PA$/);
  click(/^Rolagem rápida$/);
  const dt = screen.getByLabelText("DT personalizada") as HTMLInputElement;
  const canal = button(/^Quem vê/);
  expect(canal.textContent).toContain("Eu e o mestre");
  fireEvent.change(dt, { target: { value: "3" } });
  fireEvent.click(canal);
  click(/^Só eu$/);
  const rng = vi.spyOn(Math, "random").mockReturnValue(0);
  click(/^Luta/);
  const janela = within(
    screen.getByRole("complementary", { name: "Última rolagem" }),
  );
  expect(janela.getByText(/Falha · 2 \/ DT 3/)).toBeTruthy();
  expect(janela.queryByLabelText("DT personalizada")).toBeNull();
  click(/^Gastar 1 PA$/);
  expect(janela.getByText(/Sucesso · 3 \/ DT 3/)).toBeTruthy();
  expect(rng).toHaveBeenCalledTimes(2);
  click(/Fechar rolagem/);
  expect(registrar.mock.calls.at(-1)?.[0].adv).toBe(0);
  expect(registrar.mock.calls.at(-1)?.[1].canal).toBe("eu");
  expect(dt.value).toBe("3");
  expect(canal.textContent).toContain("Só eu");
}, 15000);

it("exige novo turno após Bazinga! e não repete uma divulgação pública de ficha privada", () => {
  const { container } = render(<F />);
  click(/^3 PA$/);
  click(/^Rolagem rápida$/);
  const canal = button(/^Quem vê/);
  fireEvent.click(canal);
  click(/^Toda a mesa$/);
  fireEvent.click(screen.getByText(/Opções do teste/));
  expect(screen.getByText(/internet ou fonte útil/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Bazinga!"), {
    target: { value: "Tecnologia" },
  });
  vi.spyOn(Math, "random").mockReturnValue(0);
  click(/^Luta/);
  click(/Fechar rolagem/);
  const [patch, evento] = registrar.mock.calls.at(-1)!;
  expect(evento.canal).toBe("grupo");
  expect(evento.texto).toContain("Tecnologia");
  expect(patch.bazingaUsado).toBe(true);
  expect(canal.textContent).toContain("Eu e o mestre");
  expect(screen.queryByLabelText("Bazinga!")).toBeNull();
  click(/^DT 9 · Ajustar teste$/);
  fireEvent.click(screen.getByText(/Opções do teste/));
  const painel = within(container.querySelector<HTMLElement>(".skills")!);
  fireEvent.click(painel.getByRole("button", { name: "Novo turno" }));
  expect((screen.getByLabelText("Bazinga!") as HTMLSelectElement).value).toBe(
    "",
  );
}, 15000);
it("ativa um dado separado, bloqueia excesso e repõe na próxima cena", () => {
  render(<F base={solo} />);
  click(/Atento Ativo/);
  click(/Rolar traço/);
  expect(registrar.mock.calls.at(-1)?.[0].usosTracos[0]).toBe(1);
  expect(registrar.mock.calls.at(-1)?.[0].historico[0].texto).toContain(
    "Dado separado",
  );
  expect(button(/Rerrolar/).disabled).toBe(true);
  click(/Atento Ativo/);
  expect(button(/Rolar traço/).disabled).toBe(true);
  click(/Fechar janela|^Fechar$/);
  click(/Nova cena/);
  expect(registrar.mock.calls.at(-1)?.[0].usosTracos).toEqual([]);
}, 15000);
it("manifesta sem rolar e supera com Garra sem apagar Pavor", () => {
  render(<F base={solo} />);
  click(/Escuro Ativo/);
  click(/Manifestar trauma/);
  expect(registrar.mock.calls.at(-1)?.[0].pavor).toBe(6);
  expect(registrar.mock.calls.at(-1)?.[1]).toBeUndefined();
  vi.spyOn(Math, "random").mockReturnValue(0.8);
  click(/Escuro Ativo/);
  click(/Superar.*DT 9/);
  expect(registrar.mock.calls.at(-1)?.[0].superados).toEqual([0]);
  expect(screen.getByText(/Apavorado · d6/)).toBeTruthy();
}, 15000);
it("protege o traço do Teórico antes da perda e registra o quarto trauma", () => {
  render(
    <F
      base={{
        ...solo,
        origem: "Teórico da Conspiração",
        adv: 2,
        marcas: ["A", "B", "C"].map((nome) => ({ nome, perdida: false })),
      }}
    />,
  );
  click(/Leal Ativo/);
  click(/Eu já sabia!.*2 PA/);
  expect(registrar.mock.calls.at(-1)?.[0].adv).toBe(0);
  click(/Leal Ativo/);
  click(/Escolher trauma/);
  fireEvent.click(screen.getByText("Medo do fogo"));
  click(/Perder traço/);
  click(/Confirmar perda/);
  expect(screen.getByText(/Colapso/)).toBeTruthy();
  expect(button(/Leal Perdido/)).toBeTruthy();
}, 15000);
it("não expõe ações de trauma em leitura", () => {
  render(<F dona={false} />);
  click(/Escuro Ativo/);
  expect(screen.queryByText(/Manifestar trauma/)).toBeNull();
  expect(screen.queryByText(/Superar.*DT 9/)).toBeNull();
});
it("mantém as ações solo disponíveis durante a gravação", () => {
  render(<F base={solo} registrando />);
  expect(button(/Nova cena/).matches(":disabled")).toBe(false);
  expect(button(/Adicionar traço/).matches(":disabled")).toBe(false);
});
it("distribui os dois aumentos antigos uma única vez", () => {
  render(<F base={solo} />);
  click(/Distribuir aumentos iniciais/);
  click(/Aumentar grau de Leal/);
  click(/Aumentar grau de Leal/);
  click(/Confirmar graus/);
  expect(button(/Leal Ativo · Grau 3/)).toBeTruthy();
  expect(screen.queryByText("Distribuir aumentos iniciais")).toBeNull();
}, 15000);
it("interrompe perda quando a ficha remota muda durante a confirmação", () => {
  const tela = (f: Ficha) => (
    <Mesa
      f={f}
      uid="eu"
      dona
      leitura={false}
      mesas={[c]}
      eventos={[]}
      sair={() => {}}
      alterar={registrar}
    />
  );
  const { rerender } = render(tela(ficha));
  click(/Leal Ativo/);
  click(/Perder traço/);
  expect(button(/Confirmar perda/)).toBeTruthy();
  rerender(tela({ ...ficha, adv: 4 }));
  expect(screen.queryByText(/Confirmar perda/)).toBeNull();
  expect(registrar).not.toHaveBeenCalled();
});
it("registra o conserto revelado sem descontar outro uso do kit", () => {
  render(
    <F
      base={{
        ...ficha,
        itens: [
          {
            nome: "Proteção leve",
            espacos: 1,
            local: "equipado",
            usos: 1,
            reparosPendentes: 1,
          },
          { nome: "Kit de Reparos", espacos: 1, usos: 2 },
        ],
      }}
    />,
  );
  click(/^Combate$/);
  fireEvent.click(screen.getByText("Receber dano e reparar proteção"));
  click(/Confirmar sucesso/);
  const itens = registrar.mock.calls.at(-1)?.[0].itens;
  expect(itens[0].usos).toBe(2);
  expect(itens[1].usos).toBe(2);
  expect(screen.queryByText("Confirmar sucesso")).toBeNull();
}, 15000);
it("filtra habilidades e troca de ferramenta sem perder a busca nem criar rolagens", () => {
  render(<F />);
  const filtro = screen.getByLabelText("Filtrar habilidades");
  fireEvent.change(filtro, { target: { value: "investigacao" } });
  expect(screen.queryByRole("button", { name: /^Luta ·/ })).toBeNull();
  expect(button(/^Investigação ·/)).toBeTruthy();
  click(/^Abrir itens$/);
  expect(button(/^Adicionar item/)).toBeTruthy();
  click(/^Abrir combate$/);
  expect(button(/^Combate$/).getAttribute("aria-pressed")).toBe("true");
  click(/^Habilidades$/);
  expect(screen.getByDisplayValue("investigacao")).toBeTruthy();
  fireEvent.change(filtro, { target: { value: "conflito" } });
  expect(button(/^Luta · Conflito/)).toBeTruthy();
  expect(registrar).not.toHaveBeenCalled();
});

it("o item fecha ao clicar no fundo e mantém a janela ao arrastar de dentro para fora", () => {
  render(
    <F
      base={{
        ...solo,
        itens: [{ nome: "Lanterna", espacos: 1, local: "bolso" }],
      }}
    />,
  );
  click(/^Inventário$/);
  const item = button(/Lanterna/);
  item.focus();
  fireEvent.click(item);
  const dialog = screen.getByRole("dialog");
  vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(
    new DOMRect(10, 10, 300, 300),
  );
  const clicar = (x: number, y: number) => {
    fireEvent.pointerDown(dialog, { clientX: x, clientY: y, button: 0 });
    fireEvent.click(dialog, { clientX: 4, clientY: 4 });
  };
  clicar(50, 50);
  expect(screen.getByRole("dialog")).toBeTruthy();
  clicar(4, 4);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(item);
  expect(registrar).not.toHaveBeenCalled();
});

it("resume a DT e o maior bônus na faixa e limpa só os ajustes após rolar", () => {
  render(<F />);
  click(/^Rolagem rápida$/);
  click(/^DT 12 Difícil$/);
  fireEvent.click(screen.getByText(/Opções do teste/));
  fireEvent.change(screen.getByLabelText("Equipamento"), {
    target: { value: "2" },
  });
  fireEvent.change(screen.getByLabelText("Gambiarra"), {
    target: { value: "3" },
  });
  fireEvent.change(screen.getByLabelText("Outras fontes"), {
    target: { value: "1" },
  });
  click(/^DT 12 · Ajustar teste$/);
  expect(screen.getByText("Bônus +4")).toBeTruthy();
  expect(screen.queryByLabelText("DT personalizada")).toBeNull();
  expect(registrar).not.toHaveBeenCalled();
  click(/^Mobilidade ·/);
  expect(registrar).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Bônus +4")).toBeNull();
  expect(button(/^DT 12 · Ajustar teste$/).getAttribute("aria-expanded")).toBe(
    "false",
  );
  expect(button(/^Quem vê/).getAttribute("aria-label")).toContain(
    "Eu e o mestre",
  );
}, 15000);
it("abre o combate pelo histórico vazio sem disparar um ataque", () => {
  render(<F />);
  click(/^Ir para combate$/);
  expect(button(/^Atacar · Desarmado/)).toBeTruthy();
  expect(registrar).not.toHaveBeenCalled();
});

it("equipa a pistola sem fechar, ataca e explica o consumo antes da rolagem", () => {
  render(
    <F
      base={{
        ...solo,
        itens: [
          { nome: "Pistola", espacos: 1, local: "bolso" },
          { nome: "Munição 1d6", espacos: 2, local: "bolso" },
        ],
      }}
    />,
  );
  click(/^Inventário$/);
  click(/^Pistola/);
  const janela = screen.getByRole("dialog");
  click(/^Equipar arma$/);
  expect(screen.getByRole("dialog")).toBe(janela);
  expect(screen.getByText("Equipada")).toBeTruthy();
  const ataque = button(/^Atacar · Pistola · DT 9$/);
  const consumo = button(/^Rolar só a munição d6$/);
  expect(screen.getByText("Inclui munição d6")).toBeTruthy();
  expect(
    ataque.compareDocumentPosition(consumo) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(registrar).toHaveBeenCalledTimes(1);
  fireEvent.click(ataque);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(registrar.mock.calls.at(-1)?.[0].historico[0].texto).toContain(
    "Munição",
  );
});
it("informa o total original e o limite do Pavor somente em rolagens reveladas", () => {
  render(<F base={{ ...solo, pavor: 6 }} />);
  vi.spyOn(Math, "random").mockReturnValue(0.45);
  click(/^Rolagem rápida$/);
  click(/^Mobilidade ·/);
  expect(
    screen.getByText(/Mobilidade 2 ficou abaixo de 3 e não soma/),
  ).toBeTruthy();
});

it("alterna o painel do tablet sem alterar a busca nem abrir o perfil no celular", () => {
  vi.stubGlobal("matchMedia", (q: string) => ({
    matches: q.includes("min-width: 801px"),
  }));
  try {
    const { container } = render(<F />);
    fireEvent.change(screen.getByLabelText("Filtrar habilidades"), {
      target: { value: "Luta" },
    });
    click(/^Mostrar Combate$/);
    expect(button(/^Atacar · Desarmado/)).toBeTruthy();
    expect(
      container.querySelector(".cols")?.getAttribute("data-recursos"),
    ).toBe("true");
    const paineis = screen.getByRole("group", {
      name: "Painel ao lado das habilidades",
    });
    fireEvent.click(within(paineis).getByRole("button", { name: "Perfil" }));
    expect(
      container.querySelector(".cols")?.getAttribute("data-recursos"),
    ).toBe("false");
    expect(screen.getByDisplayValue("Luta")).toBeTruthy();
    expect(registrar).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("mantém o detalhe antigo na tela quando outra pessoa rola", () => {
  const dados = (quantidade: number) => [
    {
      ...ficha,
      historico: Array.from({ length: quantidade }, (_, i) => ({
        texto: "Item " + i + " DT 9",
        quando: i,
      })),
    },
  ];
  const { container, rerender } = render(<Historico dados={dados(16)} />);
  click(/Ver anteriores/);
  const botao = container.querySelector(".event button")!;
  fireEvent.click(botao);
  rerender(<Historico dados={dados(17)} />);
  expect(container.querySelector(".event button")).toBe(botao);
  expect(botao.getAttribute("aria-expanded")).toBe("true");
  expect(container.querySelector(".event")?.textContent).toContain(
    "Item 10 DT 9",
  );
  expect(container.querySelectorAll(".event")).toHaveLength(5);
});

it("mostra apenas o PA recebido, respeitando o limite e o sigilo", () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  for (const adv of [0, 5]) {
    const { container, unmount } = render(<F base={{ ...solo, adv }} />);
    click(/^Rolagem rápida$/);
    click(/^Luta ·/);
    const texto = container.querySelector(".capsula")!.textContent!;
    expect(texto.includes("+1 PA")).toBe(!adv);
    unmount();
  }
  const { container } = render(<F />);
  click(/^Quem vê/);
  click(/^Só o mestre$/);
  click(/^Rolagem rápida$/);
  click(/^Luta ·/);
  expect(container.querySelector(".capsula")!.textContent).not.toMatch(
    /Falha|Sucesso|\+1 PA/,
  );
});

it("corrige um trauma por confirmação e mantém a superação do trauma seguinte", () => {
  render(
    <F
      base={{
        ...ficha,
        cenaVinculo: "mesa/1",
        marcas: [
          { nome: "Escuro", perdida: false },
          { nome: "Altura", perdida: false },
        ],
        superados: [1],
      }}
    />,
  );
  expect(screen.queryByRole("button", { name: "Consultar Trauma" })).toBeNull();
  click(/^Condições/);
  expect(screen.getByText(/Enquanto houver um trauma ativo/)).toBeTruthy();
  click(/^Fechar$/);
  click(/^Escuro Ativo/);
  click(/Corrigir ficha/);
  expect(registrar).not.toHaveBeenCalled();
  click(/^Confirmar correção$/);
  expect(registrar.mock.calls.at(-1)?.[0]).toMatchObject({
    superados: [0],
    marcas: [{ nome: "Altura", perdida: false }],
  });
});
it("mostra dados da manobra e aceita ajuste e nova jogada", () => {
  render(<F base={{ ...solo, adv: 3 }} />);
  click(/^Combate$/);
  expect(button(/^Agarrar$/).textContent).toMatch(/d\d+ \+ d\d+/);
  click(/^Agarrar$/);
  expect(button(/Gastar 1 PA/).disabled).toBe(false);
  click(/Gastar 1 PA/);
  click(/^Rerrolar/);
  expect(registrar.mock.calls.length).toBeGreaterThanOrEqual(3);
});
