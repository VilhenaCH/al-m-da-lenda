import { marcas } from "./regras/identidade";
import type { Editor } from "./ui";
import { ConfirmarAcao } from "./ConfirmarAcao";

export function CorrigirTrauma({
  f,
  alterar,
  i,
  fechar,
}: Editor & { i: number; fechar: () => void }) {
  const ts = marcas(f);
  if (!ts[i]) return null;
  return (
    <ConfirmarAcao
      contexto={f}
      titulo={"Remover " + ts[i].nome + " da contagem de traumas?"}
      confirmacao="Confirmar correção"
      executar={() => {
        alterar({
          marcas: ts.filter((_, j) => j !== i),
          traumas: "",
          superados: (f.superados ?? [])
            .filter((j) => j !== i)
            .map((j) => (j > i ? j - 1 : j)),
          consequencia: (f.consequencia ?? 0) + 1,
        });
        fechar();
      }}
    >
      Corrigir ficha · Remover trauma
    </ConfirmarAcao>
  );
}
