import { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  X,
  Minus,
  Plus,
  Monitor,
  Flame,
  Diamond,
  Activity,
  HeartPulse,
  Crosshair,
  Wrench,
  NotebookPen,
  Car,
  Flashlight,
  Network,
  Orbit,
  Dumbbell,
  Medal,
  Dices,
} from "lucide-react";
import { Foto } from "./Fotos";
import { origens } from "./regras/catalogo";
import type { Ficha } from "./regras/ficha";
export type Editor = { f: Ficha; alterar: (patch: Partial<Ficha>) => void };
export const normal = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function Simbolo({ nome }: { nome: string }) {
  const Icon =
    [
      Monitor,
      Flame,
      Diamond,
      Activity,
      HeartPulse,
      Crosshair,
      Wrench,
      NotebookPen,
      Car,
      Flashlight,
      Network,
      Orbit,
      Dumbbell,
      Medal,
      Dices,
    ][origens.findIndex((o) => o.name === nome)] ?? Dices;
  return (
    <span className="icon">
      <Icon size={29} strokeWidth={1.5} />
    </span>
  );
}
export function Janela({
  titulo,
  fechar,
  children,
}: {
  titulo: string;
  fechar: () => void;
  children: ReactNode;
}) {
  const el = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const d = el.current!;
    const origem = document.activeElement;
    d.showModal();
    return () => {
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
      onCancel={(e) => {
        e.preventDefault();
        fechar();
      }}
    >
      <div className="row">
        <h2>{titulo}</h2>
        <button aria-label="Fechar" onClick={fechar}>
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
  return (
    <>
      <Foto
        pendente={pendente}
        tipo="foto"
        src={f.foto}
        mudar={(foto) => alterar({ foto })}
      />
      <div className="form">
        {chaves.map((k, i) => (
          <Campo
            key={k}
            titulo={campos[k] + (i === 0 ? " *" : "")}
            valor={f[k]}
            longo={i > 2}
            set={(v) => alterar({ [k]: v })}
          />
        ))}
      </div>
    </>
  );
}
