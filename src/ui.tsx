import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X, Minus, Plus, Dices, insignias } from "./Icones";
import { Foto } from "./Fotos";

import type { Ficha } from "./regras/ficha";
export type Editor = { f: Ficha; alterar: (patch: Partial<Ficha>) => void };
export const normal = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function Simbolo({ nome }: { nome: string }) {
  const Icon = Object.hasOwn(insignias, nome) ? insignias[nome] : Dices;
  return (
    <span className="icon">
      <Icon size={29} strokeWidth={1.5} />
    </span>
  );
}
export function Janela({
  titulo,
  fechar,
  fecharFora = false,
  imediata = false,
  children,
}: {
  titulo: string;
  fechar: () => void;
  fecharFora?: boolean;
  imediata?: boolean;
  children: ReactNode;
}) {
  const el = useRef<HTMLDialogElement>(null);
  const fora = useRef(false);
  const saida = useRef<number | undefined>(undefined);
  function fundo(e: React.MouseEvent<HTMLDialogElement>) {
    if (!fecharFora || e.target !== e.currentTarget) return false;
    const r = e.currentTarget.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX >= r.right ||
      e.clientY < r.top ||
      e.clientY >= r.bottom
    );
  }
  const fecharAtual = useRef(fechar);
  useLayoutEffect(() => {
    fecharAtual.current = fechar;
  }, [fechar]);
  function dispensar() {
    const d = el.current;
    if (
      imediata ||
      !d ||
      !document.querySelector('.site[data-suave="true"]') ||
      !d.getAnimations
    )
      return fechar();
    if (d.dataset.saindo) return;
    d.dataset.saindo = "true";
    // A marca permanece até desmontar. Removê-la aqui reabria a entrada por um quadro.
    const sair = () => {
      if (d.isConnected && d.open) fecharAtual.current();
    };
    saida.current = window.setTimeout(sair, 100);
  }
  useLayoutEffect(() => {
    const d = el.current!;
    const origem = document.activeElement;
    d.showModal();
    return () => {
      window.clearTimeout(saida.current);
      d.close();
      if (
        origem instanceof HTMLElement &&
        origem.isConnected &&
        document.activeElement === document.body
      )
        origem.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={el}
      aria-label={titulo}
      onPointerDown={(e) => {
        fora.current = e.button === 0 && fundo(e);
      }}
      onPointerCancel={() => {
        fora.current = false;
      }}
      onClick={(e) => {
        const fechar = fora.current && fundo(e);
        fora.current = false;
        if (fechar) dispensar();
      }}
      onCancel={(e) => {
        e.preventDefault();
        dispensar();
      }}
    >
      <div className="row">
        <h2>{titulo}</h2>
        <button aria-label="Fechar" onClick={dispensar}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Contador({
  nome,
  n,
  max,
  set,
  min = 0,
}: {
  nome: string;
  n: number;
  min?: number;
  max: number;
  set: (v: number) => void;
}) {
  return (
    <div className="counter">
      <label>{nome}</label>
      <div className="row">
        <button
          aria-label={"Diminuir " + nome}
          disabled={n <= min}
          onClick={() => set(n - 1)}
        >
          <Minus />
        </button>
        <b>
          {n}
          <small> / {max}</small>
        </b>
        <button
          aria-label={"Aumentar " + nome}
          disabled={n >= max}
          onClick={() => set(n + 1)}
        >
          <Plus />
        </button>
      </div>
      <meter aria-label={nome} min={0} max={max || 1} value={n} />
    </div>
  );
}
export function Campo({
  titulo,
  valor,
  set,
  longo = false,
}: {
  titulo: string;
  valor: string;
  set: (v: string) => void;
  longo?: boolean;
}) {
  const props = {
    value: valor,
    onChange: (e: { target: { value: string } }) => set(e.target.value),
  };
  return (
    <label>
      {titulo}
      {longo ? (
        <textarea {...props} rows={4} maxLength={3500} />
      ) : (
        <input {...props} maxLength={90} />
      )}
    </label>
  );
}
export const campos = {
  nome: "Nome do sobrevivente",
  jogador: "Jogador",
  idade: "Idade",
  aparencia: "Aparência",
  personalidade: "Personalidade",
  historia: "Histórico",
  incidente: "Incidente",
} as const;
export const chaves = Object.keys(campos) as (keyof typeof campos)[];
export function Perfil({
  f,
  alterar,
  pendente,
}: Editor & { pendente?: (v: boolean) => void }) {
  const iniciais = useRef(f);
  return (
    <>
      <Foto
        pendente={pendente}
        tipo="foto"
        src={f.foto}
        mudar={(foto) => alterar({ foto })}
      />
      <div className="form">
        {chaves.map((k, i) => {
          const campo = (
            <Campo
              key={k}
              titulo={campos[k] + (i === 0 ? " *" : "")}
              valor={f[k]}
              longo={i > 2}
              set={(v) => alterar({ [k]: v })}
            />
          );
          return f.pronta && i > 2 ? (
            <details
              key={k}
              className="campo-longo"
              open={!!iniciais.current[k] || undefined}
            >
              <summary>{campos[k]}</summary>
              <textarea
                aria-label={campos[k]}
                rows={4}
                maxLength={3500}
                value={f[k]}
                onChange={(e) => alterar({ [k]: e.target.value })}
              />
            </details>
          ) : (
            campo
          );
        })}
      </div>
    </>
  );
}
