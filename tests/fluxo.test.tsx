// @vitest-environment jsdom
import { segurar } from "./segurar";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { nova, type Ficha } from "../src/regras/ficha";
import type { Campanha, Rede, Evento } from "../src/campanha";
import { App } from "../src/App";
const conta = {
  observar: (fn: (uid: string) => void) => {
    fn("dono");
    return () => {};
  },
  entrar: vi.fn(),
  sair: vi.fn(),
  ler: vi.fn(async () => []),
  gravar: vi.fn(async () => {}),
};
beforeAll(() => {
  window.scrollTo = vi.fn();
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
});
const botao = (name: RegExp) => screen.getByRole("button", { name });
const clicar = (name: RegExp) => fireEvent.click(botao(name));
it("o mestre adiciona suas fichas à campanha aberta, preserva a edição e volta à mesma mesa", async () => {
  const c: Campanha = {
    id: "a",
    mestre: "dono",
    nome: "Vigília",
    membros: ["dono"],
    bloqueados: [],
    circulo: 1,
  };
  const outra = { ...c, id: "b", nome: "Eco" };
  const escutar = () => () => {};
  const rede = {
    listar: (_uid: string, fn: (lista: Campanha[]) => void) => {
      fn([c, outra]);
      return () => {};
    },
    perfil: escutar,
    perfis: escutar,
    pessoal: escutar,
    acompanhar: escutar,
    historico: escutar,
    registros: escutar,
  } as unknown as Rede;
  const ficha = (nome: string): Ficha => ({
    ...nova(),
    nome,
    origem: "Nerdola",
    pronta: true,
    pv: 10,
  });
  const lia = ficha("Lia"),
    leo = ficha("Léo"),
    rita = ficha("Rita");
  const gravar = vi.fn(async (_uid: string, _f: Ficha) => {});
  render(
    <App
      nuvem={{
        ...conta,
        rede,
        gravar,
        ler: async () => [
          lia,
          leo,
          rita,
          { ...nova(), nome: "Rascunho" },
          { ...ficha("Elisa"), mesa: "b" },
        ],
      }}
    />,
  );
  await screen.findByText("Lia");
  clicar(/^Campanhas$/);
  clicar(/^Abrir mesa · Vigília$/);
  clicar(/^Adicionar ficha$/);
  const lista = within(screen.getByRole("dialog", { name: "Minhas fichas" }));
  expect(lista.queryByText("Rascunho")).toBeNull();
  expect(lista.queryByText("Elisa")).toBeNull();
  expect(botao(/^Só eu$/).getAttribute("aria-pressed")).toBe("true");
  expect((botao(/^Adicionar à campanha$/) as HTMLButtonElement).disabled).toBe(
    true,
  );
  clicar(/^Lia · Nerdola$/);
  fireEvent.change(screen.getByLabelText("Buscar nas minhas fichas"), {
    target: { value: "leo" },
  });
  clicar(/^Léo · Nerdola$/);
  clicar(/^Adicionar à campanha \(2\)$/);
  expect(screen.getByText("Sobreviventes · 2")).toBeTruthy();
  expect(screen.getAllByText(/Mestre · Nerdola · Minha ficha/)).toHaveLength(2);
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(2), {
    timeout: 2500,
  });
  for (const x of [lia, leo])
    expect(gravar).toHaveBeenCalledWith(
      "dono",
      expect.objectContaining({
        id: x.id,
        mesa: "a",
        privada: true,
        edicao: "dono",
        historico: [],
      }),
    );
  clicar(/^Adicionar ficha$/);
  expect(within(screen.getByRole("dialog")).queryByText("Lia")).toBeNull();
  clicar(/^Rita · Nerdola$/);
  clicar(/^Toda a mesa$/);
  clicar(/^Adicionar à campanha \(1\)$/);
  await waitFor(
    () =>
      expect(gravar).toHaveBeenCalledWith(
        "dono",
        expect.objectContaining({
          id: rita.id,
          mesa: "a",
          privada: false,
          edicao: "dono",
        }),
      ),
    { timeout: 2500 },
  );
  clicar(/^Adicionar ficha$/);
  expect(screen.getByText(/não tem fichas finalizadas/)).toBeTruthy();
  clicar(/^Voltar à mesa$/);
  fireEvent.click(screen.getByText("Lia"));
  clicar(/^Campanha$/);
  expect(screen.getByText("Sobreviventes · 3")).toBeTruthy();
  clicar(/^Sobreviventes$/);
  expect(screen.getAllByText("Lia")).toHaveLength(1);
  expect(gravar).toHaveBeenCalledTimes(3);
}, 20000);

it("pesquisa sem acentos e permite confirmar os dois treinos fixos", async () => {
  render(<App nuvem={conta} />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Criar sobrevivente" }),
  );
  await screen.findByText("Trambiqueiro");
  expect(screen.queryByLabelText("Buscar origem")).toBeNull();
  expect(botao(/Teórico/)).toBeTruthy();
  clicar(/Trambiqueiro/);
  clicar(/Confirmar origem/);
  expect((botao(/Continuar/) as HTMLButtonElement).disabled).toBe(false);
});
it("finaliza uma ficha, resolve uma falha, verifica recursos e separa o histórico pessoal das campanhas", async () => {
  render(<App nuvem={conta} />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Criar sobrevivente" }),
  );
  await screen.findByText("Trambiqueiro");
  clicar(/Nerdola/);
  clicar(/Investigação d6/);
  clicar(/Confirmar origem/);
  clicar(/Continuar/);
  for (const t of [
    /Corpo d12/,
    /Garra d10/,
    /Mente d8/,
    /Carisma d6/,
    /Conflito d4/,
  ])
    clicar(t);
  clicar(/Continuar/);
  for (const t of [/^Amparo/, /^Condução/, /^Luta/, /^Medicina/]) clicar(t);
  clicar(/Continuar/);
  for (const [i, t] of [
    "Atento",
    "Generoso",
    "Teimoso",
    "Audacioso",
  ].entries()) {
    clicar(new RegExp("Escolher traço " + (i + 1)));
    fireEvent.click(screen.getByText(t));
  }
  clicar(/^Aumentar grau de Atento$/);
  clicar(/^Aumentar grau de Teimoso$/);
  clicar(/Continuar/);
  fireEvent.change(screen.getByLabelText(/Nome do sobrevivente/), {
    target: { value: "Lia" },
  });
  expect((botao(/Continuar/) as HTMLButtonElement).disabled).toBe(true);
  clicar(/^Escolher Vantagem/);
  clicar(/^Jogo de Pernas/);
  clicar(/Confirmar Vantagem/);
  clicar(/Continuar/);
  expect(screen.getByText("Jogo de Pernas")).toBeTruthy();
  clicar(/Finalizar/);
  expect(screen.getByText("Lia")).toBeTruthy();
  clicar(/^Investigação/);
  vi.spyOn(Math, "random").mockReturnValue(0);
  clicar(/Rolar d8/);
  expect(await screen.findByText(/Falha · 2/)).toBeTruthy();
  clicar(/Fechar rolagem/);
  expect(
    botao(/Investigação.*Lia.*DT 9.*Falha/).getAttribute("aria-expanded"),
  ).toBe("false");
  clicar(/^Campanhas$/);
  expect(
    screen.queryByRole("button", { name: /Investigação.*Lia.*DT 9.*Falha/ }),
  ).toBeNull();
  expect(screen.queryByText(/Histórico da mesa/)).toBeNull();
  clicar(/^Sobreviventes$/);
  expect(botao(/^Lia · Nerdola/)).toBeTruthy();
  expect(screen.queryByText(/24\/24 PV/)).toBeNull();
}, 15000);
it("exige autenticação antes de exibir as fichas e explica o bloqueio do popup", async () => {
  const entrar = vi.fn().mockRejectedValue({ code: "auth/popup-blocked" });
  render(
    <App
      nuvem={{
        ...conta,
        entrar,
        observar: (fn) => {
          fn("");
          return () => {};
        },
      }}
    />,
  );
  expect(screen.queryByLabelText("Buscar origem")).toBeNull();
  expect(screen.queryByRole("button", { name: "Ajustes" })).toBeNull();
  clicar(/Entrar com Google/);
  expect((await screen.findByRole("alert")).textContent).toMatch(
    /Permita a janela/,
  );
});
it("envia a última edição do rascunho à conta conectada", async () => {
  const gravar = vi.fn(async () => {});
  render(<App nuvem={{ ...conta, gravar }} />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Criar sobrevivente" }),
  );
  await screen.findByText("Trambiqueiro");
  clicar(/Trambiqueiro/);
  clicar(/Confirmar origem/);
  clicar(/Menu da conta/);
  await waitFor(() => expect(gravar).toHaveBeenCalled(), { timeout: 2500 });
  expect(gravar).toHaveBeenCalledWith(
    "dono",
    expect.objectContaining({ origem: "Trambiqueiro", escolha: "Crime" }),
  );
});
it("pausa e retoma a paisagem sem perder a criação em andamento", async () => {
  const { container } = render(<App nuvem={conta} />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Criar sobrevivente" }),
  );
  const origem = await screen.findByText("Nerdola");
  expect(container.querySelector("header .corvo")).toBeTruthy();
  clicar(/^Ajustes$/);
  expect(screen.queryByText(/Quem vê/)).toBeNull();
  clicar(/^Reduzido$/);
  expect(container.querySelector(".hero.pausada")).toBeTruthy();
  clicar(/^Completo$/);
  clicar(/^Concluir$/);
  expect(container.querySelector(".hero.pausada")).toBeNull();
  expect(screen.getByText("Nerdola")).toBe(origem);
});
it("omite traços no cartão e confirma a exclusão só da ficha escolhida", async () => {
  const x: Ficha = {
    ...nova(),
    nome: "Rui",
    origem: "Militar",
    pronta: true,
    tracos: ["Leal", "Atento"],
    adv: 3,
    pv: 12,
  };
  const excluirFicha = vi.fn(async () => {});
  render(
    <App nuvem={{ ...conta, ler: async () => [x, nova()], excluirFicha }} />,
  );
  await screen.findByText("Rui");
  expect(screen.queryByText("Leal")).toBeNull();
  expect(screen.queryByText(/3\/5 PA/)).toBeNull();
  clicar(/^Ações de Rui$/);
  clicar(/^Excluir Rui$/);
  clicar(/^Cancelar$/);
  expect(excluirFicha).not.toHaveBeenCalled();
  clicar(/^Ações de Rui$/);
  clicar(/^Excluir Rui$/);
  clicar(/^Excluir definitivamente$/);
  expect(excluirFicha).not.toHaveBeenCalled();
  segurar(botao(/^Excluir definitivamente$/));
  await screen.findByText("Continuar criação");
  expect(excluirFicha).toHaveBeenCalledWith("dono", x.id);
  expect(screen.queryByText("Rui")).toBeNull();
  expect(screen.getByText("Sem nome")).toBeTruthy();
});
it("exclui o rascunho com confirmação simples e sem espera", async () => {
  const x = { ...nova(), nome: "Lia" };
  const excluirFicha = vi.fn(async () => {});
  render(<App nuvem={{ ...conta, ler: async () => [x], excluirFicha }} />);
  await screen.findByText("Lia");
  clicar(/^Ações de Lia$/);
  clicar(/^Excluir Lia$/);
  expect(excluirFicha).not.toHaveBeenCalled();
  expect(screen.queryByText("Segure 4 s")).toBeNull();
  clicar(/^Excluir definitivamente$/);
  await waitFor(() => expect(excluirFicha).toHaveBeenCalledWith("dono", x.id));
});
it("descarta o custo de uma jogada atrasada e libera a próxima tentativa", async () => {
  const c: Campanha = {
    id: "a",
    mestre: "gm",
    membros: ["gm", "dono"],
    nome: "Lago",
    circulo: 1,
    bloqueados: [],
  };
  const escutar = () => () => {};
  const rede = {
    listar: (_: string, fn: (lista: Campanha[]) => void) => {
      fn([c]);
      return () => {};
    },
    perfil: escutar,
    perfis: escutar,
    pessoal: escutar,
    acompanhar: escutar,
    historico: escutar,
    registros: escutar,
  } as unknown as Rede;
  const f: Ficha = {
    ...nova(),
    pronta: true,
    nome: "Lia",
    mesa: "a",
    origem: "Nerdola",
    dados: { Mente: 10, Garra: 12, Conflito: 4, Corpo: 8, Carisma: 6 },
  };
  const gravar = vi
    .fn(async (_uid: string, _f: Ficha): Promise<void | "atrasada"> => {})
    .mockResolvedValueOnce("atrasada");
  render(<App nuvem={{ ...conta, rede, gravar, ler: async () => [f] }} />);
  fireEvent.click(await screen.findByText("Lia"));
  clicar(/^Rolagem rápida$/);
  vi.spyOn(Math, "random").mockReturnValue(0);
  clicar(/^Luta/);
  await screen.findByText(
    /A cena ou o Pavor mudou. O custo não foi aplicado/,
    {},
    { timeout: 2000 },
  );
  expect(
    screen.queryByRole("complementary", { name: "Última rolagem" }) === null,
  ).toBe(true);
  clicar(/^Luta/);
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(2));
  expect(gravar.mock.calls[1][1].adv).toBe(gravar.mock.calls[0][1].adv);
}, 15000);
it("mantém busca, modo de exibição e acesso aos PV ao abrir e voltar da ficha", async () => {
  const f: Ficha = {
    ...nova(),
    nome: "Ágata",
    pronta: true,
    origem: "Militar",
    pv: 12,
  };
  render(
    <App
      nuvem={{
        ...conta,
        ler: async () => [
          f,
          nova(),
          ...Array.from({ length: 4 }, (_, i) => ({
            ...nova(),
            nome: "Extra " + i,
          })),
        ],
      }}
    />,
  );
  const buscar = await screen.findByLabelText("Filtrar fichas");
  fireEvent.change(buscar, { target: { value: "agata" } });
  clicar(/^Ver em lista$/);
  expect(screen.queryByText("Sem nome")).toBeNull();
  clicar(/^Ágata · Militar/);
  clicar(/^Fichas$/);
  expect(botao(/^Ver em lista$/).getAttribute("aria-pressed")).toBe("true");
  expect(document.activeElement).toBe(botao(/^Ágata · Militar/));
  expect(screen.getByDisplayValue("agata")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Filtrar fichas"), {
    target: { value: "inexistente" },
  });
  expect(screen.getByText("Nenhuma ficha encontrada.")).toBeTruthy();
  clicar(/Limpar · Filtrar fichas/);
  expect(screen.getByText("Sem nome")).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByLabelText("Filtrar fichas"));
});

it("abre Sobreviventes também no primeiro acesso sem criar um rascunho", async () => {
  const gravar = vi.fn();
  render(<App nuvem={{ ...conta, gravar }} />);
  expect(await screen.findByText("0 fichas · 0 rascunhos")).toBeTruthy();
  expect(screen.queryByLabelText("Buscar origem")).toBeNull();
  expect(gravar).not.toHaveBeenCalled();
});
it("abrir e sair da criação sem escolher não deixa rascunho", async () => {
  const gravar = vi.fn();
  render(<App nuvem={{ ...conta, ler: async () => [], gravar }} />);
  await screen.findByRole("button", { name: "Criar sobrevivente" });
  clicar(/^Criar sobrevivente$/);
  clicar(/^Sobreviventes$/);
  expect(screen.getByText("0 fichas · 0 rascunhos")).toBeTruthy();
  expect(gravar).not.toHaveBeenCalled();
});
it("exige Continuar e permite retorno às etapas anteriores", async () => {
  const f = nova(),
    gravar = vi.fn(async (_uid: string, _f: Ficha) => {});
  render(<App nuvem={{ ...conta, ler: async () => [f], gravar }} />);
  expect(await screen.findByText("0 fichas · 1 rascunho")).toBeTruthy();
  clicar(/Sem nome.*Etapa 1/);
  for (const aba of [/Atributos/, /Habilidades/, /Revisão/]) clicar(aba);
  expect(screen.getByText("Etapa 1 de 6")).toBeTruthy();
  expect(screen.queryByText("Etapa 6 de 6")).toBeNull();
  expect(screen.queryByText(/d—/)).toBeNull();
  clicar(/^Sobreviventes$/);
  expect(screen.getByText("Etapa 1/6")).toBeTruthy();
  expect(gravar).not.toHaveBeenCalled();
  clicar(/Sem nome.*Etapa 1/);
  clicar(/Trambiqueiro/);
  clicar(/Confirmar origem/);
  clicar(/^Continuar$/);
  clicar(/^Voltar$/);
  clicar(/Revisão/);
  clicar(/^Sobreviventes$/);
  expect(screen.getByText("Etapa 2/6")).toBeTruthy();
  await waitFor(() => expect(gravar).toHaveBeenCalled(), { timeout: 2000 });
  expect(gravar.mock.calls.at(-1)?.[1].etapa).toBe(1);
  clicar(/Sem nome.*Etapa 2/);
  expect(screen.getByText("Etapa 2 de 6")).toBeTruthy();
});
it("filtra e pluraliza fichas e rascunhos separadamente", async () => {
  const fichas: Ficha[] = [
    { ...nova(), pronta: true, nome: "Lia", origem: "Nerdola" },
    { ...nova(), pronta: true, nome: "Eva", origem: "Nerdola" },
    nova(),
    nova(),
    nova(),
    nova(),
  ];
  render(<App nuvem={{ ...conta, ler: async () => fichas }} />);
  expect(await screen.findByText("2 fichas · 4 rascunhos")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Filtrar fichas"), {
    target: { value: "Lia" },
  });
  expect(screen.getByText("1 ficha · 0 rascunhos")).toBeTruthy();
});
it("mantém o botão Google anunciável durante a verificação da sessão", async () => {
  let receber!: (id: string) => void;
  render(
    <App
      nuvem={{
        ...conta,
        observar: (fn) => {
          receber = fn;
          return () => {};
        },
      }}
    />,
  );
  const entrar = botao(/Entrar com Google/) as HTMLButtonElement;
  expect(entrar.disabled).toBe(true);
  expect(entrar.getAttribute("aria-busy")).toBe("true");
  expect(screen.getByRole("status").textContent).toMatch(/sessão/);
  await act(async () => {
    receber("");
  });
  expect(botao(/Entrar com Google/)).toBe(entrar);
  expect(entrar.disabled).toBe(false);
});

it("abre as permissões pelo cartão sem editar o personagem", async () => {
  const f: Ficha = { ...nova(), nome: "Rita", pronta: true, origem: "Nerdola" };
  const gravar = vi.fn(async () => {});
  render(<App nuvem={{ ...conta, ler: async () => [f], gravar }} />);
  expect(await screen.findByText("Rita")).toBeTruthy();
  clicar(/^Ações de Rita$/);
  clicar(/^Acesso$/);
  expect(screen.getByText("Acesso à ficha")).toBeTruthy();
  clicar(/^Concluir$/);
  expect(gravar).not.toHaveBeenCalled();
});

function conexaoSuspensa() {
  localStorage.removeItem("adl/ajustes/dono");
  const c: Campanha = {
    id: "a",
    mestre: "gm",
    membros: ["gm", "dono"],
    nome: "Lago",
    circulo: 1,
    bloqueados: [],
  };
  const escutar = () => () => {};
  let publicar: (v: Evento[]) => void = () => {};
  const rede = {
    listar: (_: string, fn: (lista: Campanha[]) => void) => {
      fn([c]);
      return () => {};
    },
    perfil: escutar,
    perfis: escutar,
    pessoal: escutar,
    acompanhar: escutar,
    historico: (
      _: Campanha,
      secreto: boolean,
      fn: (lista: Evento[]) => void,
    ) => {
      if (!secreto) publicar = fn;
      return () => {};
    },
    registros: escutar,
  } as unknown as Rede;
  const f: Ficha = {
    ...nova(),
    nome: "Lia",
    mesa: "a",
    pronta: true,
    privada: false,
    adv: 1,
    origem: "Nerdola",
    dados: { Mente: 10, Garra: 12, Conflito: 4, Corpo: 8, Carisma: 6 },
  };
  let liberar: (r?: void | "atrasada") => void = () => {};
  const gravar = vi.fn(
    (_uid: string, _f: Ficha, _eventos: Evento[] = [], _sem?: Ficha) =>
      new Promise<void | "atrasada">((resolve) => {
        liberar = resolve;
      }),
  );
  const { container } = render(
    <App nuvem={{ ...conta, rede, gravar, ler: async () => [f] }} />,
  );
  return {
    gravar,
    container,
    confirmar: (v?: void | "atrasada") => act(async () => liberar(v)),
    receber: (v: Evento[]) => act(() => publicar(v)),
  };
}
it("aceita novas jogadas durante a gravação e preserva canais, ordem e identidade dos eventos", async () => {
  const { gravar, confirmar, container, receber } = conexaoSuspensa();
  fireEvent.click(await screen.findByText("Lia"));
  clicar(/^Rolagem rápida$/);
  vi.spyOn(Math, "random").mockReturnValue(0);
  clicar(/^Luta ·/);
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(1));
  expect(botao(/^Amparo ·/).matches(":disabled")).toBe(false);
  const primeiro = gravar.mock.calls[0][2]![0];
  expect(container.querySelectorAll(".entrada-historico")).toHaveLength(1);
  receber([primeiro]);
  expect(container.querySelectorAll(".entrada-historico")).toHaveLength(1);
  clicar(/^Quem vê/);
  clicar(/^Só o mestre$/);
  clicar(/^Amparo ·/);
  expect(container.querySelectorAll(".entrada-historico")).toHaveLength(1);
  clicar(/^Quem vê/);
  clicar(/^Só eu$/);
  clicar(/^Crime ·/);
  expect(container.querySelectorAll(".entrada-historico")).toHaveLength(2);
  expect(gravar).toHaveBeenCalledTimes(1);
  await confirmar();
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(2));
  await confirmar();
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(3));
  const lista = gravar.mock.calls.flatMap((x) => x[2] ?? []);
  expect(lista.map((e) => e.canal)).toEqual(["grupo", "mestre", "eu"]);
  expect(new Set(lista.map((e) => e.id)).size).toBe(3);
  expect(gravar.mock.calls[2][1].adv).toBe(3);
  await confirmar();
}, 15000);
it("registra tentativas dependentes sem custo quando a cena muda, preservando edições", async () => {
  const { gravar, confirmar, container } = conexaoSuspensa();
  fireEvent.click(await screen.findByText("Lia"));
  clicar(/^Rolagem rápida$/);
  vi.spyOn(Math, "random").mockReturnValue(0);
  clicar(/^Luta ·/);
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(1));
  clicar(/^Crime ·/);
  clicar(/^Identidade$/);
  fireEvent.change(screen.getByLabelText("Jogador"), {
    target: { value: "Pista" },
  });
  await confirmar("atrasada");
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(2));
  expect(gravar.mock.calls[1][1].adv).toBe(1);
  expect(gravar.mock.calls[1][2]![0].texto).toMatch(/^Sem efeito · .*Crime/);
  expect(container.querySelector(".capsula")).toBeNull();
  await confirmar();
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(3));
  expect(gravar.mock.calls[2][1]).toMatchObject({ adv: 1, jogador: "Pista" });
  await confirmar();
}, 15000);

it("permite gastar PA e rerrolar com a primeira gravação em trânsito, sem repetir o custo", async () => {
  const { gravar, confirmar, container } = conexaoSuspensa();
  fireEvent.click(await screen.findByText("Lia"));
  clicar(/^Rolagem rápida$/);
  fireEvent.change(screen.getByLabelText("DT personalizada"), {
    target: { value: "3" },
  });
  const sorteio = vi.spyOn(Math, "random").mockReturnValue(0);
  clicar(/^Luta ·/);
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(1));
  const sorteios = sorteio.mock.calls.length;
  clicar(/^Gastar 1 PA$/);
  expect(sorteio).toHaveBeenCalledTimes(sorteios);
  expect(container.querySelector(".placar")?.textContent).toBe(
    "Sucesso · 3 / DT 3",
  );
  clicar(/^Rerrolar$/);
  clicar(/Fechar rolagem/);
  expect(gravar).toHaveBeenCalledTimes(1);
  await confirmar();
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(2));
  await confirmar();
  await waitFor(() => expect(gravar).toHaveBeenCalledTimes(3));
  expect(gravar.mock.calls.map((x) => x[1].adv)).toEqual([2, 0, 1]);
  const eventos = gravar.mock.calls.flatMap((x) => x[2] ?? []);
  expect(eventos[1].texto).toMatch(/^Ajuste #/);
  expect(eventos[2].texto).toMatch(/^Rerrolagem de #/);
  expect(container.querySelectorAll(".entrada-historico")).toHaveLength(3);
  await confirmar();
}, 15000);
