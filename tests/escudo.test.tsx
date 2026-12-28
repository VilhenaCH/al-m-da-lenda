import { nova } from "../src/regras/ficha";
// @vitest-environment jsdom
import { afterEach, beforeAll, it, expect, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import { DadosMestre } from "../src/DadosMestre";
import { Notas } from "../src/Notas";
import { Conta } from "../src/Conta";
import { useRede } from "../src/useRede";
import { Painel } from "../src/Painel";
import { corte, imagemSegura, Foto } from "../src/Fotos";
import { rolagemLivre, notacao, type Formula } from "../src/regras/livre";
import type { Campanha, Rede, Relato } from "../src/campanha";
const c: Campanha = {
  id: "mesa",
  mestre: "gm",
  membros: ["gm", "jogador"],
  bloqueados: [],
  circulo: 3,
  nome: "A vigília",
};
const registrar = vi.fn(async () => {}),
  rolar = vi.fn(async () => {}),
  salvarPerfil = vi.fn(async () => {}),
  remover = vi.fn(async () => {});
const rede = { registrar, rolar, salvarPerfil, remover } as unknown as Rede;
const f: Formula = { dados: [4, 8, 4], bonus: -2, dt: 17, explodir: true };
const btn = (name: string) => screen.getByRole("button", { name });
const click = (name: string) => fireEvent.click(btn(name));
const escrever = (titulo: string, value: string) =>
  fireEvent.change(screen.getByLabelText(titulo), { target: { value } });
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
  vi.clearAllMocks();
  vi.restoreAllMocks();
});
it("recorta a imagem mantendo proporção e limites em paisagem e retrato", () => {
  expect(corte(1600, 900, "foto", 1, 100, 0)).toEqual({
    left: 700,
    top: 0,
    width: 900,
    height: 900,
  });
  expect(corte(400, 1200, "capa", 1, 0, 100)).toEqual({
    left: 0,
    top: 1075,
    width: 400,
    height: 125,
  });
  expect(corte(400, 400, "avatar", 2, 50, 50).width).toBeCloseTo(200);
  expect(imagemSegura("data:image/jpeg;base64,YQ==")).toBe(true);
  expect(imagemSegura("https://exemplo.net/avatar")).toBe(false);
  expect(imagemSegura("data:image/svg+xml;base64,YQ==")).toBe(false);
});
it("rejeita tipos perigosos e permite remover a miniatura", () => {
  const mudar = vi.fn();
  render(<Foto tipo="foto" src="data:image/jpeg;base64,YQ==" mudar={mudar} />);
  fireEvent.change(screen.getByLabelText("Arquivo de foto"), {
    target: { files: [new File(["x"], "x.svg", { type: "image/svg+xml" })] },
  });
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(mudar).not.toHaveBeenCalled();
  click("Remover foto");
  expect(mudar).not.toHaveBeenCalled();
  click("Cancelar");
  expect(mudar).not.toHaveBeenCalled();
  click("Remover foto");
  click("Confirmar remoção");
  expect(mudar).toHaveBeenCalledWith("");
});
it("grava perfil e avatar nas campanhas da conta", async () => {
  render(
    <Conta inicial={null} uid="gm" rede={rede} mesas={[c]} fechar={() => {}} />,
  );
  escrever("Nome de exibição", " Eva ");
  click("Salvar perfil");
  await waitFor(() =>
    expect(salvarPerfil).toHaveBeenCalledWith(
      "gm",
      { nome: "Eva", avatar: "" },
      [c],
    ),
  );
});
it("combina dados, modificador e explosões e usa a DT inclusiva", () => {
  const seq = [4, 1, 8, 2, 4, 2];
  const r = rolagemLivre(f, () => seq.shift()!);
  expect(notacao(f)).toBe("2d4 + 1d8 − 2");
  expect(r.total).toBe(19);
  expect(r.sucesso).toBe(true);
  expect(r.linhas.map((l) => l.length)).toEqual([2, 2, 2]);
  expect(
    rolagemLivre({ ...f, dt: 14, explodir: false }, (d) => d).sucesso,
  ).toBe(true);
  expect(
    rolagemLivre({ ...f, dt: null, explodir: false }, (d) => d).sucesso,
  ).toBe(null);
  expect(rolagemLivre({ ...f, explodir: false }, (d) => d).sucesso).toBe(false);
  for (const dados of [[], [7], Array(13).fill(4)])
    expect(() => rolagemLivre({ ...f, dados })).toThrow();
});
it("oferece rolagens do mestre secretas por padrão e públicas quando solicitado", async () => {
  render(<DadosMestre c={c} docs={[]} rede={rede} />);
  escrever("Nome da rolagem", "Perseguição");
  click("Adicionar d6");
  click("Rolar em segredo");
  await waitFor(() =>
    expect(rolar).toHaveBeenCalledWith(
      c,
      expect.objectContaining({
        livre: true,
        canal: "mestre",
        autor: "gm",
        texto: expect.stringMatching(/Perseguição/),
      }),
    ),
  );
  click("Toda a mesa");
  click("Rolar para a mesa");
  await waitFor(() =>
    expect(rolar).toHaveBeenCalledWith(
      c,
      expect.objectContaining({ canal: "grupo" }),
    ),
  );
  click("Salvar rolagem");
  await waitFor(() =>
    expect(registrar).toHaveBeenCalledWith(
      c,
      expect.objectContaining({
        tipo: "Dados",
        formula: expect.objectContaining({ dados: [20, 6] }),
      }),
    ),
  );
});
it("retorna ao modo secreto ao selecionar uma rolagem nomeada", () => {
  const doc: Relato = {
    titulo: "Alarme",
    id: "x",
    tipo: "Dados",
    formula: f,
    texto: "",
    circulo: 2,
  };
  render(<DadosMestre c={c} docs={[doc]} rede={rede} />);
  click("Toda a mesa");
  escrever("Rolagens salvas", "x");
  expect(btn("Só o mestre").getAttribute("aria-pressed")).toBe("true");
  expect(
    (screen.getByLabelText("Nome da rolagem") as HTMLInputElement).value,
  ).toBe("Alarme");
});
it("filtra notas privadas e salva em pasta com destaque", async () => {
  const nota: Relato = {
    titulo: "Árvore",
    id: "a",
    tipo: "Anotações",
    texto: "tronco",
    circulo: 2,
  };
  render(<Notas c={c} docs={[nota]} rede={rede} />);
  escrever("Buscar nas anotações", "arvore");
  expect(screen.getByText("Árvore")).toBeTruthy();
  click("Nova anotação");
  escrever("Título", "Mapa");
  escrever("Pasta", "Pistas");
  escrever("Conteúdo", "Bosque");
  fireEvent.click(screen.getByLabelText("Fixar no topo"));
  click("Salvar anotação");
  await waitFor(() =>
    expect(registrar).toHaveBeenCalledWith(
      c,
      expect.objectContaining({
        titulo: "Mapa",
        pasta: "Pistas",
        fixado: true,
        tipo: "Anotações",
      }),
    ),
  );
});
function painel(uid: string) {
  const estado = {
    mesas: [c],
    atual: c,
    selecionar: vi.fn(),
    erro: "",
    compartilhadas: [],
    eventos: [],
    docs: [],
    perfis: [{ id: "jogador", nome: "Ana", avatar: "" }],
    jogador: null,
    erroPerfil: false,
  };
  render(
    <Painel
      uid={uid}
      rede={rede}
      vincular={vi.fn()}
      proprias={[]}
      estado={estado}
      abrir={vi.fn()}
    />,
  );
}
it("oculta ações administrativas do jogador", () => {
  painel("jogador");
  expect(screen.queryByRole("button", { name: "Adicionar ficha" })).toBeNull();
  click("Participantes");
  expect(screen.getByText("Ana (você)")).toBeTruthy();
  for (const nome of [
    "Dados",
    "Remover",
    "Anotações",
    "Ações da campanha",
    "Editar campanha",
    "Copiar convite",
  ])
    expect(screen.queryByRole("button", { name: nome })).toBeNull();
});
it("exige confirmação de remoção na campanha certa", async () => {
  painel("gm");
  click("Participantes");
  click("Remover");
  expect(remover).not.toHaveBeenCalled();
  click("Confirmar remoção");
  await waitFor(() => expect(remover).toHaveBeenCalledWith(c, "jogador"));
});
it("fecha o editor ao salvar a campanha e preserva o painel", async () => {
  const configurar = vi.fn(async () => {});
  const servico = { ...rede, configurar };
  const estado = {
    mesas: [c],
    atual: c,
    selecionar: vi.fn(),
    erro: "",
    compartilhadas: [],
    eventos: [],
    docs: [],
    perfis: [],
    jogador: null,
    erroPerfil: false,
  };
  render(
    <Painel
      uid="gm"
      rede={servico}
      vincular={vi.fn()}
      proprias={[]}
      estado={estado}
      abrir={() => {}}
    />,
  );
  click("Ações da campanha");
  click("Editar campanha");
  escrever("Nome da campanha", "Outro nome");
  click("Salvar campanha");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(configurar).toHaveBeenCalledWith(c, "Outro nome", "", 3);
  expect(btn("Participantes")).toBeTruthy();
});
it("só o mestre pode confirmar a exclusão da campanha", async () => {
  painel("jogador");
  expect(screen.queryByText("Excluir campanha")).toBeNull();
  cleanup();
  const excluirCampanha = vi.fn(async () => {});
  const estado = {
    mesas: [c],
    atual: c,
    selecionar: vi.fn(),
    erro: "",
    compartilhadas: [],
    eventos: [],
    docs: [],
    perfis: [],
    jogador: null,
    erroPerfil: false,
  };
  render(
    <Painel
      uid="gm"
      rede={{ ...rede, excluirCampanha }}
      vincular={vi.fn()}
      proprias={[]}
      estado={estado}
      abrir={() => {}}
    />,
  );
  click("Ações da campanha");
  click("Excluir campanha");
  click("Cancelar");
  expect(excluirCampanha).not.toHaveBeenCalled();
  click("Ações da campanha");
  click("Excluir campanha");
  click("Excluir definitivamente");
  await waitFor(() => expect(excluirCampanha).toHaveBeenCalledWith(c));
  expect(await screen.findByText("Campanha excluída.")).toBeTruthy();
});
it("abre uma mesa por vez e desliga os dados ao voltar aos cards", () => {
  const segunda = { ...c, id: "segunda", nome: "As ondas" };
  const terceira = {
    ...c,
    id: "terceira",
    nome: "A estrada",
    mestre: "jogador",
  };
  const desligar = vi.fn(),
    ignorar = () => () => {},
    receber = vi.fn();
  const registros = vi.fn((m: Campanha, fn: (docs: Relato[]) => void) => {
    fn([
      {
        id: "nota",
        tipo: "Anotações",
        titulo: "Nota " + m.nome,
        texto: "texto",
        circulo: 1,
      },
    ]);
    return desligar;
  });
  const historico = vi.fn(ignorar);
  const r = {
    listar: (_uid: string, fn: (mesas: Campanha[]) => void) => {
      fn([c, segunda, terceira]);
      return () => {};
    },
    perfil: ignorar,
    perfis: ignorar,
    pessoal: ignorar,
    acompanhar: ignorar,
    registros,
    historico,
  } as unknown as Rede;
  function Tela() {
    const estado = useRede(r, "gm", receber);
    return (
      <Painel
        uid="gm"
        rede={r}
        vincular={vi.fn()}
        proprias={[]}
        estado={estado}
        abrir={vi.fn()}
      />
    );
  }
  render(<Tela />);
  expect(historico).not.toHaveBeenCalled();
  expect(registros).not.toHaveBeenCalled();
  expect(screen.queryByText("Rolagens ao vivo")).toBeNull();
  expect(
    screen.queryByRole("button", { name: "Excluir campanha · A estrada" }),
  ).toBeNull();
  escrever("Buscar campanha", "vigilia");
  expect(screen.queryByText("As ondas")).toBeNull();
  escrever("Buscar campanha", "");
  click("Ações da campanha · A vigília");
  click("Editar campanha · A vigília");
  expect(
    (screen.getByLabelText("Nome da campanha") as HTMLInputElement).value,
  ).toBe(c.nome);
  click("Fechar");
  click("Abrir mesa · A vigília");
  expect(historico).toHaveBeenCalledTimes(2);
  click("Anotações");
  expect(screen.getByText("Nota A vigília")).toBeTruthy();
  click("Fechar mesa");
  expect(desligar).toHaveBeenCalledOnce();
  expect(screen.queryByText("Rolagens ao vivo")).toBeNull();
  click("Abrir mesa · As ondas");
  click("Anotações");
  expect(screen.getByText("Nota As ondas")).toBeTruthy();
  expect(screen.queryByText("Nota A vigília")).toBeNull();
  click("Fechar mesa");
  click("Abrir mesa · A estrada");
  expect(screen.queryByText("Anotações")).toBeNull();
  expect(registros).toHaveBeenCalledTimes(2);
  click("Fechar mesa");
  expect(screen.getByText("A vigília")).toBeTruthy();
});

it("conta apenas alvos da ativação atual na mesa do mestre e preserva a leitura", () => {
  const atual: Campanha = {
    ...c,
    cena: { numero: 2, tipo: "Livre", pavor: "agora" },
  };
  const ficha = (nome: string, mesa: string, pavorAtivo: string) => ({
    f: {
      ...nova(),
      pronta: true,
      nome,
      mesa,
      cenaVinculo: mesa + "/2",
      pavorAtivo,
      pavor: 6,
      edicao: "dono" as const,
    },
    dono: "jogador",
    revisao: 1,
  });
  const estado = {
    mesas: [atual],
    atual,
    selecionar: vi.fn(),
    erro: "",
    compartilhadas: [
      ficha("Vera", "mesa", "agora"),
      ficha("Ivo", "mesa", "antes"),
      ficha("Caio", "outra", "agora"),
    ],
    eventos: [],
    docs: [],
    perfis: [],
    jogador: null,
    erroPerfil: false,
  };
  const tela = (uid: string) => (
    <Painel
      uid={uid}
      rede={rede}
      vincular={vi.fn()}
      proprias={[]}
      estado={estado}
      abrir={vi.fn()}
    />
  );
  const { rerender } = render(tela("gm"));
  expect(screen.getByText("Pavor ativo · 1 alvo")).toBeTruthy();
  expect(screen.queryByText("Caio")).toBeNull();
  expect(screen.queryByRole("button", { name: /Gerenciar/ })).toBeNull();
  escrever("Buscar na campanha", "Ivo");
  expect(screen.getByText("Pavor ativo · 1 alvo")).toBeTruthy();
  rerender(tela("jogador"));
  expect(screen.queryByText(/Pavor ativo/)).toBeNull();
});

it("o mestre pode rolar novamente com envio pendente e refazer o envio sem sortear", async () => {
  let falhar!: () => void;
  const enviar = vi
    .fn(async (_c: Campanha, _e: import("../src/campanha").Evento) => {})
    .mockImplementationOnce(
      () =>
        new Promise<void>((_, reject) => {
          falhar = () => reject(Error("Sem rede"));
        }),
    );
  render(<DadosMestre c={c} docs={[]} rede={{ ...rede, rolar: enviar }} />);
  click("Rolar em segredo");
  expect(btn("Rolar em segredo").matches(":disabled")).toBe(false);
  expect(screen.getByText(/^Total /)).toBeTruthy();
  click("Toda a mesa");
  click("Rolar para a mesa");
  expect(enviar).toHaveBeenCalledTimes(2);
  falhar();
  await screen.findByRole("button", { name: "Reenviar 1 rolagem" });
  click("Reenviar 1 rolagem");
  expect(enviar.mock.calls[2][1]).toEqual(enviar.mock.calls[0][1]);
  expect(enviar.mock.calls[1][1].canal).toBe("grupo");
  await waitFor(() => expect(screen.queryByText(/Reenviar/)).toBeNull());
});
