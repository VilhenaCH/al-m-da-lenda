// @vitest-environment jsdom
import { it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useState } from "react";
import { EscolhaTracos } from "../src/EscolhaTracos";
import { nova } from "../src/regras/ficha";
it("busca sem acentos e protege o quinto traço", () => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  function Etapa() {
    const [f, set] = useState({
      ...nova(),
      tracos: ["Atento", "Generoso", "Perspicaz", "Teimoso", "Agressivo"],
    });
    return <EscolhaTracos f={f} alterar={(p) => set({ ...f, ...p })} />;
  }
  render(<Etapa />);
  fireEvent.click(screen.getByText("Escolher trauma"));
  fireEvent.change(screen.getByLabelText("Buscar trauma"), {
    target: { value: "verificacao" },
  });
  fireEvent.click(screen.getByText("Verificação compulsiva"));
  fireEvent.click(screen.getByText("4 traços"));
  expect(screen.getByText("Agressivo")).toBeTruthy();
  expect(screen.getByText("Verificação compulsiva")).toBeTruthy();
  expect(screen.getByText("Cancelar")).toBeTruthy();
});
