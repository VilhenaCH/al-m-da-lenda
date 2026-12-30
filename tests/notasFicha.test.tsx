// @vitest-environment jsdom
import { afterEach, it, expect, vi } from "vitest";
import {
  screen,
  cleanup,
  render,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { NotaFicha } from "../src/NotaFicha";
import { nova } from "../src/regras/ficha";
import type { Nota, NotasFicha } from "../src/notasFicha";
const c = {
  id: "mesa",
  mestre: "gm",
  membros: ["gm", "p"],
  circulo: 1,
  nome: "Lago",
  bloqueados: [],
};
const f = { ...nova(), mesa: c.id, privada: false };
const nota: Nota = { canal: "eu", texto: "Antiga", mesa: "", versao: 1 };
afterEach(cleanup);
function rede(ler: NotasFicha["observar"]) {
  return { observar: ler, salvar: vi.fn(async () => {}), migrar: vi.fn() };
}
it("o autor confirma o envio cego e deixa de ver o texto", async () => {
  const n = rede((_u, _id, _a, ok) => {
    ok(nota);
    return () => {};
  });
  render(<NotaFicha rede={n} campanha={c} uid="p" dono="p" f={f} />);
  fireEvent.click(screen.getByText("Anotações"));
  const quem = await screen.findByLabelText("Quem vê");
  expect(screen.getAllByRole("option")).toHaveLength(4);
  fireEvent.change(quem, { target: { value: "mestre" } });
  fireEvent.click(screen.getByText("Salvar anotação"));
  expect(n.salvar).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Confirmar"));
  await screen.findByText("Enviada · Só o mestre");
  expect(n.salvar).toHaveBeenCalledWith("p", f.id, {
    ...nota,
    canal: "mestre",
    mesa: c.id,
    versao: 2,
  });
  expect(screen.queryByDisplayValue("Antiga")).toBeNull();
});
it("reabrir consulta o novo público sem mostrar a nota anterior ao perder acesso", async () => {
  let acesso = false;
  const n = rede((_u, _id, _a, ok, erro) => {
    if (acesso) ok({ ...nota, mesa: c.id, canal: "dupla" });
    else erro();
    return () => {};
  });
  const { container } = render(
    <NotaFicha rede={n} campanha={c} uid="gm" dono="p" f={f} />,
  );
  const toque = () => fireEvent.click(screen.getByText("Anotações"));
  toque();
  await screen.findByText(/Nenhuma anotação/);
  toque();
  await waitFor(() =>
    expect(container.querySelector("details")?.open).toBe(false),
  );
  acesso = true;
  fireEvent(container.querySelector("details")!, new Event("toggle"));
  toque();
  await screen.findByText("Antiga");
  expect(screen.queryByRole("textbox")).toBeNull();
  toque();
  await waitFor(() => expect(screen.queryByText("Antiga")).toBeNull());
});
