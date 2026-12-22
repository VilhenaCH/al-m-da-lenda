// @vitest-environment jsdom
import { it, expect } from "vitest";
import { catalogo } from "../src/regras/inventario";
import { insignias, IconeDado, SeloHabilidade } from "../src/Icones";
import { origens, lista } from "../src/regras/catalogo";
import { renderToStaticMarkup } from "react-dom/server";
import { escala } from "../src/regras/ficha";
it("distingue origens, itens de catálogo, munições e tipos de dado", () => {
  expect(
    new Set(
      lista.map((nome) => renderToStaticMarkup(<SeloHabilidade nome={nome} />)),
    ).size,
  ).toBe(lista.length);
  const tipos = origens.map((o) => insignias[o.name]);
  expect(tipos.every(Boolean)).toBe(true);
  const desenhos = [...tipos, ...catalogo.map((m) => m.Icon)].map((I) =>
    renderToStaticMarkup(<I />),
  );
  expect(new Set(desenhos).size).toBe(desenhos.length);
  expect(
    new Set(escala.map((d) => renderToStaticMarkup(<IconeDado d={d} />))).size,
  ).toBe(escala.length);
});
