// @vitest-environment jsdom
import { vi, it, afterEach, beforeAll, expect } from "vitest";
import {
  screen,
  render,
  cleanup,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import type { Rede, Campanha, Remota } from "../src/campanha";
import { Configuracao } from "../src/Painel";
import { BarraCena, Gerenciar } from "../src/EscudoCena";
import { maxPV, nova } from "../src/regras/ficha";
import { Mesa } from "../src/Mesa";

const c: Campanha = {
  id: "m",
  nome: "Casa",
  membros: ["gm", "p"],
  bloqueados: [],
  circulo: 1,
  mestre: "gm",
  cena: { numero: 2, tipo: "Combate", pavor: "x" },
};
const r: Remota = {
  dono: "p",
  revisao: 2,
  f: {
    ...nova(),
    mesa: "m",
    nome: "Lia",
    pronta: true,
    origem: "Militar",
    privada: true,
    edicao: "mestre",
    tracos: ["Atento"],
    graus: [2],
    grausDefinidos: true,
    dados: { Garra: 8 },
    cenaVinculo: "m/2",
    itens: [{ nome: "Kit de Reparos", local: "bolso", espacos: 1 }],
  },
};
const gerenciar = vi.fn<
    (c: Campanha, r: Remota, p: Partial<Remota["f"]>) => Promise<void>
  >(async () => {}),
  conduzir = vi.fn(async () => {});
const rede = { gerenciar, conduzir } as unknown as Rede;
const btn = (name: RegExp) =>
  screen.getByRole("button", { name }) as HTMLButtonElement;
const click = (n: RegExp) => fireEvent.click(btn(n));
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
  vi.clearAllMocks();
});
it("troca o tipo sem avançar, confirma avanço e desliga o dado", async () => {
  render(<BarraCena c={c} rede={rede} gm />);
  fireEvent.change(screen.getByLabelText("Tipo de cena"), {
    target: { value: "Perseguição" },
  });
  await waitFor(() =>
    expect(conduzir).toHaveBeenCalledWith(c, {
      numero: 2,
      tipo: "Perseguição",
      pavor: "x",
    }),
  );
  click(/Próxima cena/);
  click(/Confirmar avanço/);
  await waitFor(() =>
    expect(conduzir).toHaveBeenCalledWith(c, {
      numero: 3,
      tipo: "Livre",
      pavor: "",
    }),
  );
});
it("só o mestre administra a cena e somente com permissão edita a ficha", () => {
  render(
    <>
      <BarraCena c={c} rede={rede} gm={false} />
      <Gerenciar
        r={{ ...r, f: { ...r.f, edicao: "dono" } }}
        c={c}
        rede={rede}
        uid="gm"
      />
    </>,
  );
  expect(screen.queryByLabelText("Tipo de cena")).toBeNull();
  expect(screen.queryByText(/Aplicar Pavor/)).toBeNull();
  expect(screen.getByText(/Somente leitura/)).toBeTruthy();
});
it("aplica apenas no alvo editável e desconta o uso pelo painel", async () => {
  render(<Gerenciar r={r} c={c} rede={rede} uid="gm" />);
  click(/Gerenciar/);
  click(/Aplicar Pavor/);
  await waitFor(() =>
    expect(gerenciar).toHaveBeenCalledWith(
      c,
      r,
      expect.objectContaining({ pavor: 6, pavorAtivo: "x" }),
    ),
  );
  click(/Gastar uso de Atento/);
  await waitFor(() =>
    expect(gerenciar).toHaveBeenCalledWith(
      c,
      expect.objectContaining({
        dono: r.dono,
        revisao: 3,
        f: expect.objectContaining({ id: r.f.id, pavor: 6 }),
      }),
      expect.objectContaining({ usosTracos: [1] }),
    ),
  );
  click(/^Itens$/);
  click(/Gastar uso de Kit de Reparos/);
  await waitFor(() =>
    expect(gerenciar).toHaveBeenCalledWith(
      c,
      expect.objectContaining({
        dono: r.dono,
        revisao: 4,
        f: expect.objectContaining({ id: r.f.id, usosTracos: [1] }),
      }),
      expect.objectContaining({
        itens: [expect.objectContaining({ usos: 2 })],
      }),
    ),
  );
});
it("perfil vinculado só consulta e confirma perda sem controles de mestre", () => {
  const alterar = vi.fn();
  render(
    <Mesa
      f={{ ...r.f, pavor: 6 }}
      uid="p"
      dona
      leitura={false}
      mesas={[c]}
      eventos={[]}
      sair={() => {}}
      alterar={alterar}
    />,
  );
  expect(screen.getByText(/Cena 2 · Combate/)).toBeTruthy();
  expect(
    screen.queryByText(/Nova cena|Adicionar traço|Apavorado|Perigo e Pavor/),
  ).toBeNull();
  click(/Atento Ativo/);
  expect(screen.getByText(/pergunta ao mestre/)).toBeTruthy();
  expect(
    screen.queryByText(/Rolar traço|Registrar uso|Aumento de grau/),
  ).toBeNull();
  click(/Perder traço/);
  expect(alterar).not.toHaveBeenCalled();
  click(/Confirmar perda/);
  expect(alterar.mock.calls[0][0].perdidos).toEqual(["Atento"]);
});
it("mostra o dado apenas com a ativação correta e sem controles", () => {
  const tela = (pavor: string) => (
    <Mesa
      f={{ ...r.f, pavor: 6, pavorAtivo: "x" }}
      uid="p"
      dona
      leitura={false}
      mesas={[{ ...c, cena: { ...c.cena!, pavor } }]}
      eventos={[]}
      sair={() => {}}
      alterar={() => {}}
    />
  );
  const a = render(tela("x"));
  expect(screen.getByText(/Apavorado · d6/)).toBeTruthy();
  a.rerender(tela("outra"));
  expect(screen.queryByText(/Apavorado|Pavor/)).toBeNull();
});
it("entrega pelo catálogo e pede confirmação para retirar um item", async () => {
  const tela = (alvo: Remota) => (
    <Gerenciar r={alvo} c={c} rede={rede} uid="gm" />
  );
  const a = render(tela(r));
  click(/Gerenciar/);
  click(/^Itens$/);
  click(/Entregar item/);
  click(/^Mochila/);
  click(/Adicionar ao inventário/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(1));
  const itens = gerenciar.mock.calls[0];
  expect(itens[2].itens?.[1].nome).toBe("Mochila");
  a.rerender(tela({ ...r, revisao: 3, f: { ...r.f, ...itens[2] } }));
  click(/^Mochila/);
  const remover = btn(/Remover item/);
  const janela = remover.closest("dialog");
  fireEvent.click(remover);
  expect(btn(/Confirmar remoção/).closest("dialog")).toBe(janela);
  expect(screen.queryByText("Salvar item")).toBeNull();
  click(/^Cancelar$/);
  expect(btn(/Remover item/)).toBe(document.activeElement);
  click(/Remover item/);
  expect(gerenciar).toHaveBeenCalledTimes(1);
  click(/Confirmar remoção/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(2));
  expect(gerenciar.mock.calls[1][2].itens).toHaveLength(1);
});
it("preserva o canal e a cápsula ao mudar apenas o tipo, fecha ao trocar a cena ou desativar o dado", () => {
  const tela = (
    numero: number,
    pavor: string,
    tipo: "Combate" | "Livre" = "Livre",
  ) => (
    <Mesa
      f={{
        ...r.f,
        pavor: 6,
        pavorAtivo: "x",
        dados: { Garra: 8, Conflito: 6, Corpo: 8, Mente: 10, Carisma: 4 },
      }}
      uid="p"
      dona
      leitura={false}
      mesas={[{ ...c, cena: { numero, pavor, tipo } }]}
      eventos={[]}
      sair={() => {}}
      alterar={() => {}}
    />
  );
  const a = render(tela(2, "x"));
  click(/^Quem vê/);
  click(/^Só eu$/);
  click(/^Rolagem rápida$/);
  click(/^Luta/);
  const aberta = () =>
    screen.queryByRole("complementary", { name: "Última rolagem" });
  expect(aberta()).toBeTruthy();
  a.rerender(tela(2, "x", "Combate"));
  expect(aberta()).toBeTruthy();
  a.rerender(tela(2, ""));
  expect(aberta() === null).toBe(true);
  click(/^Luta/);
  expect(aberta()).toBeTruthy();
  a.rerender(tela(3, ""));
  expect(aberta() === null).toBe(true);
  expect(btn(/^Quem vê/).textContent).toContain("Só eu");
}, 15000);
it("fecha a edição do item que saiu da ficha quando o mestre alterou a grade", () => {
  const tela = (itens: Remota["f"]["itens"]) => (
    <Mesa
      f={{ ...r.f, itens }}
      uid="p"
      dona
      leitura={false}
      mesas={[c]}
      eventos={[]}
      sair={() => {}}
      alterar={() => {}}
    />
  );
  const lanterna = { nome: "Lanterna", espacos: 1, local: "bolso" as const };
  const a = render(tela([...r.f.itens, lanterna]));
  click(/Inventário/);
  click(/^Kit de Reparos/);
  expect(screen.getByRole("dialog")).toBeTruthy();
  a.rerender(tela([lanterna]));
  expect(screen.queryByRole("dialog") === null).toBe(true);
  expect(btn(/^Lanterna/)).toBeTruthy();
});
it("mestre pode subir o grau e registrar perda de trauma após confirmação simples", async () => {
  const alvo = {
    ...r,
    f: { ...r.f, marcas: [{ nome: "Escuro", perdida: false }] },
  };
  render(<Gerenciar r={alvo} c={c} rede={rede} uid="gm" />);
  click(/Gerenciar/);
  click(/^Atento Ativo/);
  fireEvent.click(screen.getByText(/Aumento de grau/));
  click(/Confirmar grau 3/);
  await waitFor(() =>
    expect(gerenciar).toHaveBeenCalledWith(
      c,
      alvo,
      expect.objectContaining({ graus: [3] }),
    ),
  );
  click(/^Escuro Ativo/);
  const perda = btn(/Marcar como perdido/);
  fireEvent.click(perda);
  expect(gerenciar).toHaveBeenCalledTimes(1);
  click(/Confirmar perda/);
  await waitFor(() =>
    expect(gerenciar).toHaveBeenCalledWith(
      c,
      expect.objectContaining({
        dono: alvo.dono,
        revisao: 3,
        f: expect.objectContaining({ id: alvo.f.id, graus: [3] }),
      }),
      expect.objectContaining({ marcas: [{ nome: "Escuro", perdida: true }] }),
    ),
  );
});
it("limpa saldos ao mudar de campanha mesmo se o destino está na cena 1", () => {
  const alterar = vi.fn();
  render(
    <Mesa
      f={{
        ...r.f,
        pavor: 6,
        pavorAtivo: "x",
        usosTracos: [1],
        superados: [0],
        socialFalhou: true,
      }}
      uid="p"
      dona
      leitura={false}
      mesas={[c, { ...c, id: "b", cena: undefined }]}
      eventos={[]}
      sair={() => {}}
      alterar={alterar}
    />,
  );
  click(/^Ações do personagem$/);
  click(/^Acesso$/);
  fireEvent.change(screen.getByLabelText(/^Campanha/), {
    target: { value: "b" },
  });
  expect(alterar.mock.calls[0][0]).toMatchObject({
    mesa: "b",
    usosTracos: [],
    superados: [],
    socialFalhou: false,
    pavor: 0,
    pavorAtivo: "",
    cenaVinculo: "",
  });
});

it("aceita sessão zero, impede números fracionários e mantém a cena", async () => {
  const definirSessao = vi.fn(async () => {});
  const fechar = vi.fn();
  render(
    <Configuracao c={c} rede={{ ...rede, definirSessao }} fechar={fechar} />,
  );
  const campo = screen.getByLabelText("Número da sessão");
  fireEvent.change(campo, { target: { value: "2.5" } });
  expect(btn(/Salvar campanha/).disabled).toBe(true);
  fireEvent.change(campo, { target: { value: "0" } });
  click(/^Salvar campanha$/);
  await waitFor(() => expect(fechar).toHaveBeenCalled());
  expect(definirSessao).toHaveBeenCalledWith(c, 0, {
    nome: c.nome,
    circulo: 1,
    capa: "",
  });
  expect(conduzir).not.toHaveBeenCalled();
});

it("concede fora de Interlúdio e desfaz a revisão certa", async () => {
  const tela = (alvo: Remota) => (
    <Gerenciar r={alvo} c={c} rede={rede} uid="gm" />
  );
  const a = render(tela(r));
  click(/Gerenciar/);
  click(/^Vantagens$/);
  click(/Conceder Vantagem/);
  click(/^Família$/);
  click(/Confirmar concessão$/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(1));
  const p = gerenciar.mock.calls[0][2];
  expect(p.vantagens).toEqual(["Família"]);
  const proxima = { ...r, revisao: 3, f: { ...r.f, ...p } };
  a.rerender(tela(proxima));
  click(/Desfazer/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(2));
  expect(gerenciar.mock.calls[1][2].vantagens).toBeUndefined();
});
it("pede nova confirmação para repor um saldo que mudou", async () => {
  const a = render(<Gerenciar r={r} c={c} rede={rede} uid="gm" />);
  click(/Gerenciar/);
  click(/Aumentar PA/);
  await waitFor(() =>
    expect(gerenciar).toHaveBeenCalledWith(
      c,
      r,
      expect.objectContaining({ adv: 1 }),
    ),
  );
  a.rerender(
    <Gerenciar
      r={{ ...r, revisao: 4, f: { ...r.f, adv: 2 } }}
      c={c}
      rede={rede}
      uid="gm"
    />,
  );
  expect(screen.queryByRole("button", { name: /Desfazer/ })).toBeNull();
  click(/Revisar ajuste/);
  expect(gerenciar).toHaveBeenCalledTimes(1);
  click(/Confirmar reposição/);
  await waitFor(() =>
    expect(gerenciar).toHaveBeenLastCalledWith(
      c,
      expect.anything(),
      expect.objectContaining({ adv: 0 }),
    ),
  );
});
it("desfaz PA sem mexer no PV alterado pelo jogador", async () => {
  const tela = (alvo: Remota) => (
    <Gerenciar r={alvo} c={c} rede={rede} uid="gm" />
  );
  const a = render(tela(r));
  click(/Gerenciar/);
  click(/Aumentar PA/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(1));
  a.rerender(tela({ ...r, revisao: 4, f: { ...r.f, adv: 1, pv: 7 } }));
  click(/Desfazer/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(2));
  const p = gerenciar.mock.calls[1][2];
  expect(p.adv).toBe(0);
  expect(p).not.toHaveProperty("pv");
});
it("o mestre confirma antes de exceder os PV máximos", async () => {
  const pv = maxPV(r.f);
  render(
    <Gerenciar r={{ ...r, f: { ...r.f, pv } }} c={c} rede={rede} uid="gm" />,
  );
  click(/Gerenciar/);
  expect(btn(/Aumentar PV/).disabled).toBe(true);
  fireEvent.click(screen.getByText("Ajuste extra de PV"));
  click(/Forçar \+1 PV/);
  expect(gerenciar).not.toHaveBeenCalled();
  click(/Confirmar PV/);
  await waitFor(() =>
    expect(gerenciar).toHaveBeenCalledWith(
      c,
      expect.anything(),
      expect.objectContaining({ pv: pv + 1 }),
    ),
  );
});

it("permite inconsciência manual acima de zero PV até o mestre encerrar", async () => {
  const { ativas, encerrar } = await import("../src/regras/condicoes");
  const alvo = { ...r, f: { ...r.f, pv: 4 } };
  render(<Gerenciar r={alvo} c={c} rede={rede} uid="gm" />);
  click(/Gerenciar/);
  click(/^Condições/);
  click(/^Inconsciente/);
  click(/Forçar inconsciência/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(1));
  const f = { ...alvo.f, ...gerenciar.mock.calls[0][2] };
  expect(ativas(f)).toContain("Inconsciente");
  expect(ativas({ ...f, ...encerrar(f, "Inconsciente") })).not.toContain(
    "Inconsciente",
  );
});
it("o Bolso de Emergência é configurável pelo escudo no Interlúdio", () => {
  const alvo = { ...r, f: { ...r.f, vantagens: ["Bolso de Emergência"] } };
  render(
    <Gerenciar
      r={alvo}
      c={{ ...c, cena: { numero: 2, tipo: "Interlúdio", pavor: "" } }}
      rede={rede}
      uid="gm"
    />,
  );
  click(/Gerenciar/);
  click(/^Itens$/);
  expect(screen.getByText(/Escolha dois itens diferentes/)).toBeTruthy();
});

it("guarda três cliques durante a gravação lenta e avança as revisões", async () => {
  let terminar!: () => void;
  gerenciar.mockImplementationOnce(
    () =>
      new Promise<void>((res) => {
        terminar = res;
      }),
  );
  render(
    <Gerenciar
      c={c}
      uid="gm"
      rede={rede}
      r={{ ...r, f: { ...r.f, adv: 0 } }}
    />,
  );
  click(/Gerenciar/);
  click(/Aumentar PA/);
  click(/Aumentar PA/);
  click(/Aumentar PA/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(1));
  terminar();
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(3));
  expect(
    gerenciar.mock.calls.map(([, base, p]) => [base.revisao, p.adv]),
  ).toEqual([
    [2, 1],
    [3, 2],
    [4, 3],
  ]);
});

it("corrige a numeração sem renovar a cena nem desligar o Pavor", async () => {
  render(<BarraCena c={c} rede={rede} gm />);
  click(/Corrigir número da cena/);
  fireEvent.change(screen.getByLabelText("Número exibido"), {
    target: { value: "1" },
  });
  click(/Salvar número/);
  await waitFor(() =>
    expect(conduzir).toHaveBeenCalledWith(c, { ...c.cena, numeroExibido: 1 }),
  );
});

it("equipar no escudo mantém a janela até fechar", async () => {
  render(
    <Gerenciar
      r={{
        ...r,
        f: { ...r.f, itens: [{ nome: "Facão", local: "bolso", espacos: 1 }] },
      }}
      c={c}
      rede={rede}
      uid="gm"
    />,
  );
  click(/Gerenciar/);
  click(/^Itens$/);
  click(/^Facão/);
  click(/^Equipar arma$/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalled());
  expect(screen.getByRole("dialog").getAttribute("aria-label")).toContain(
    "Facão",
  );
});

it("corrigir o número exibido entre dois ajustes mantém a fila e as revisões", async () => {
  let liberar!: () => void;
  gerenciar.mockImplementationOnce(
    () =>
      new Promise<void>((ok) => {
        liberar = ok;
      }),
  );
  const base = { ...r, f: { ...r.f, adv: 0 } };
  const tela = render(<Gerenciar c={c} uid="gm" rede={rede} r={base} />);
  click(/Gerenciar/);
  click(/Aumentar PA/);
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(1));
  tela.rerender(
    <Gerenciar
      c={{ ...c, cena: { ...c.cena!, numeroExibido: 1 } }}
      uid="gm"
      rede={rede}
      r={base}
    />,
  );
  click(/Aumentar PA/);
  expect(gerenciar).toHaveBeenCalledTimes(1);
  liberar();
  await waitFor(() => expect(gerenciar).toHaveBeenCalledTimes(2));
  expect(gerenciar.mock.calls[1][1].revisao).toBe(3);
  expect(gerenciar.mock.calls[1][2].adv).toBe(2);
});
