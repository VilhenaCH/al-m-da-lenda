// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Historico } from "../src/Mesa";
import { lerRolagem } from "../src/regras/historico";
import { rolagemLivre } from "../src/regras/livre";
import type { Evento } from "../src/campanha";

afterEach(cleanup);
const e: Evento = {
  id: "1",
  autor: "j",
  nome: "Lia",
  quando: 1000,
  canal: "dupla",
  mesa: "c",
  ficha: "f",
  texto:
    "#ff0011 · Investigação · Mente d10 [10] → d12 [3] · Investigação d6 [2] · Item +2 · Bônus +1 · 18 / DT 12 · Sucesso",
};
it("mantém os dados recolhidos e a mesma entrada aberta quando chega outra mais recente", () => {
  const { rerender } = render(<Historico dados={[]} extras={[e]} />);
  const linha = screen.getByRole("button", {
    name: /Investigação.*Lia.*18.*DT 12.*Sucesso/,
  });
  expect(linha.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByText(/ff0011|Mente|Bônus/)).toBeNull();
  fireEvent.click(linha);
  expect(screen.getByText("Mente")).toBeTruthy();
  expect(screen.getByText("13")).toBeTruthy();
  expect(screen.getByText("Bônus")).toBeTruthy();
  expect(screen.getByText(/Eu e o mestre/)).toBeTruthy();
  expect(screen.getByLabelText("Explosão")).toBeTruthy();
  rerender(
    <Historico
      dados={[]}
      extras={[
        {
          ...e,
          id: "2",
          quando: 1100,
          texto: "#123abc · Garra · Total 5 · d6 [5]",
        },
        e,
      ]}
    />,
  );
  expect(
    screen.getByRole("button", { name: /Garra/ }).getAttribute("aria-expanded"),
  ).toBe("false");
  expect(linha.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText(/ff0011/)).toBeTruthy();
  fireEvent.click(linha);
  expect(screen.queryByText(/ff0011|Mente|Bônus/)).toBeNull();
});
it("preserva os críticos e o sucesso registrado quando a soma não alcança a DT", () => {
  const r = lerRolagem(
    "Luta · Bazinga! −1 PA · Conflito d12 [12] → d20 [20] · Tecnologia d6 [6] → d8 [1] · 20 natural · Dupla explosão · 39 / DT 50 · Sucesso",
  );
  expect(r).toMatchObject({
    titulo: "Luta",
    resultado: "Sucesso",
    total: "39",
    dt: "50",
    notas: ["20 natural", "Dupla explosão"],
    ajustes: [["Bazinga!", "−1 PA"]],
  });
  expect(r.dados.map((g) => g.soma)).toEqual([32, 7]);
});
it("separa um ajuste de PA do dano, da defesa e do consumo", () => {
  const r = lerRolagem(
    "Ajuste #aa001a · Pistola · Pontaria · Conflito d12 [5] · Pontaria d6 [3] · PA +1 · 9 / DT 9 · Sucesso · ×1 · Bloqueio −2 · RD 1 · Dano 4 · Munição d8 [1] · cai para d6",
  );
  expect(r).toMatchObject({
    titulo: "Pistola",
    tipo: "Ajuste de PA",
    origem: "#aa001a",
    total: "9",
    ajustes: [["PA", "+1"]],
  });
  expect(r.dados.map((g) => g.nome)).toEqual(["Conflito", "Pontaria"]);
  expect(r.efeitos).toEqual([
    ["Multiplicador", "×1"],
    ["Bloqueio", "−2"],
    ["RD", "1"],
    ["Dano", "4"],
    ["Munição", "d8 → 1 · cai para d6"],
  ]);
});
it("preserva a referência da rerrolagem e exibe atributo sem DT", () => {
  const r = lerRolagem(
    "Rerrolagem de #abcdef · #123fff · Corpo · Total 12 · d8 [8] → d10 [4]",
  );
  expect(r).toMatchObject({
    titulo: "Corpo",
    tipo: "Rerrolagem",
    codigo: "#123fff",
    origem: "#abcdef",
    total: "12",
  });
  expect(r.dt).toBeUndefined();
  expect(r.dados[0].faces).toHaveLength(2);
});
it("exibe dados livres do mestre com modificador e título e sem DT", () => {
  const { texto } = rolagemLivre(
    { dados: [4, 6], dt: null, bonus: -5, explodir: false },
    () => 1,
  );
  const r = lerRolagem("Vento · norte · " + texto, true);
  expect(r).toMatchObject({
    titulo: "Vento · norte",
    total: "-3",
    ajustes: [["Fórmula", "1d4 + 1d6 − 5"]],
  });
  expect(r.dados).toHaveLength(2);
  expect(r.resultado).toBeUndefined();
  expect(
    lerRolagem(
      rolagemLivre({ dados: [6], dt: 3, bonus: 0, explodir: false }, () => 1)
        .texto,
      true,
    ),
  ).toMatchObject({
    titulo: "Rolagem livre",
    total: "1",
    dt: "3",
    resultado: "Falha",
  });
});
it("apresenta pausas, consumo isolado e mantém legíveis descrições antigas", () => {
  expect(
    lerRolagem("#abc123 · Pausa curta · 2d6 [2, 3] · +5 PV"),
  ).toMatchObject({ titulo: "Pausa curta", total: "+5 PV" });
  expect(
    lerRolagem("#aabab1 · Corda · reforçada · Uso d6 [1] · cai para d4"),
  ).toMatchObject({
    titulo: "Corda · reforçada",
    total: "1",
    efeitos: [["Após o uso", "cai para d4"]],
  });
  const texto = "Registro antigo · DT 9";
  render(<Historico dados={[]} extras={[{ ...e, texto }]} />);
  expect(screen.queryByText(texto)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /Ver detalhes/ }));
  expect(screen.getByText(texto)).toBeTruthy();
});
it("não anuncia sucesso ao registrar uma jogada sem efeito na virada", () => {
  const r = lerRolagem("Sem efeito · A cena ou o Pavor mudou · " + e.texto);
  expect(r.titulo).toContain("Sem efeito");
  expect(r.resultado).toBeUndefined();
  expect(r.notas).toContain(e.texto);
});
