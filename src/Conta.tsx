import { useState } from "react";
import { Save } from "lucide-react";
import type { Jogador, Rede, Campanha } from "./campanha";
import { Foto } from "./Fotos";
export function Conta({
  uid,
  rede,
  mesas,
  inicial,
  fechar,
}: {
  uid: string;
  rede: Rede;
  mesas: Campanha[];
  inicial: Jogador | null;
  fechar: () => void;
}) {
  const [nome, set] = useState(inicial?.nome || ""),
    [avatar, trocar] = useState(inicial?.avatar || ""),
    [editando, cortar] = useState(false),
    [salvando, esperar] = useState(false),
    [erro, falha] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!nome.trim() || salvando || editando) return;
        esperar(true);
        falha(false);
        try {
          await rede.salvarPerfil(uid, { nome: nome.trim(), avatar }, mesas);
          fechar();
        } catch {
          falha(true);
        } finally {
          esperar(false);
        }
      }}
    >
      <p>
        Seu nome e avatar aparecem para os participantes das suas campanhas. A
        foto de cada sobrevivente é independente.
      </p>
      <fieldset disabled={salvando}>
        <Foto tipo="avatar" src={avatar} mudar={trocar} pendente={cortar} />
        <label>
          Nome de exibição
          <input
            required
            maxLength={60}
            value={nome}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        {erro && (
          <p role="alert">
            Não foi possível salvar o perfil. Confira as regras do Firestore e a
            conexão.
          </p>
        )}
        <button className="primary wide" disabled={editando || !nome.trim()}>
          <Save />
          {salvando ? "Salvando…" : "Salvar perfil"}
        </button>
      </fieldset>
    </form>
  );
}
