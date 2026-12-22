import { Search, X } from "lucide-react";

export function Busca({
  nome,
  dica,
  valor,
  mudar,
}: {
  nome: string;
  dica: string;
  valor: string;
  mudar: (v: string) => void;
}) {
  return (
    <div className="busca">
      <Search aria-hidden="true" />
      <input
        aria-label={nome}
        placeholder={dica}
        type="search"
        value={valor}
        onChange={(e) => mudar(e.target.value)}
      />
      {valor && (
        <button
          type="button"
          aria-label={"Limpar · " + nome}
          onClick={(e) => {
            e.currentTarget.parentElement?.querySelector("input")?.focus();
            mudar("");
          }}
        >
          <X />
        </button>
      )}
    </div>
  );
}
