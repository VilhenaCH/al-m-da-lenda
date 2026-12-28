import { Segurar } from "./Segurar";
import { useState } from "react";
import { Menu } from "./Menu";
import { Ellipsis, LockKeyhole, Pencil, Save, Trash2 } from "./Icones";
import { Janela, Perfil, type Editor } from "./ui";
import type { Ficha } from "./regras/ficha";

export function ConfirmarExclusao({
  personagem = false,
  titulo,
  nome,
  detalhe,
  fechar,
  excluir,
}: {
  personagem?: boolean;
  titulo: string;
  nome: string;
  detalhe: string;
  fechar: () => void;
  excluir: () => Promise<void>;
}) {
  const [espera, travar] = useState(false),
    [erro, aviso] = useState("");
  return (
    <Janela
      titulo={titulo}
      fechar={() => {
        if (!espera) fechar();
      }}
    >
      <h3>{nome}</h3>
      <p>{detalhe}</p>
      {erro && <p role="alert">{erro}</p>}
      <div className="actions">
        <button autoFocus disabled={espera} onClick={fechar}>
          Cancelar
        </button>
        <Segurar
          liberar={!personagem}
          disabled={espera}
          className="primary"
          executar={async () => {
            travar(true);
            aviso("");
            try {
              await excluir();
              fechar();
            } catch (e) {
              aviso(
                e instanceof Error && e.message === "Conflito"
                  ? "Os dados mudaram. Recarregue a página e confira antes de excluir."
                  : "Não foi possível concluir. Confira a conexão e as regras do Firestore e tente novamente.",
              );
              travar(false);
            }
          }}
        >
          <Trash2 />
          {espera ? "Excluindo…" : "Excluir definitivamente"}
        </Segurar>
      </div>
    </Janela>
  );
}
function EditarPersonagem({
  f,
  alterar,
  fechar,
}: Editor & { fechar: () => void }) {
  const [patch, mudar] = useState<Partial<Ficha>>({}),
    [cortando, recortar] = useState(false);
  const atual = { ...f, ...patch };
  return (
    <Janela titulo="Editar personagem" fechar={fechar}>
      <form
        className="editar-personagem"
        onSubmit={(e) => {
          e.preventDefault();
          if (!atual.nome.trim() || cortando) return;
          alterar({ ...patch, nome: atual.nome.trim() });
          fechar();
        }}
      >
        <Perfil
          f={atual}
          alterar={(p) => mudar((anterior) => ({ ...anterior, ...p }))}
          pendente={recortar}
        />
        <div className="botoes-edicao">
          {!atual.nome.trim() && <small>Informe o nome do personagem.</small>}
          {cortando && (
            <small>Aplique ou cancele o recorte antes de salvar.</small>
          )}
          <div className="actions">
            <button type="button" onClick={fechar}>
              Cancelar
            </button>
            <button
              className="primary"
              disabled={!atual.nome.trim() || cortando}
            >
              <Save />
              Salvar alterações
            </button>
          </div>
        </div>
      </form>
    </Janela>
  );
}
export type Exclusao = { excluir?: () => Promise<void>; salvando?: boolean };
export function AcoesFicha({
  f,
  alterar,
  excluir,
  salvando,
  cartao = false,
  acesso,
}: Editor & Exclusao & { cartao?: boolean; acesso?: () => void }) {
  const [janela, abrir] = useState<"editar" | "excluir">();
  const fechar = () => abrir(undefined);
  const nome = f.nome || "Sem nome";
  const botoes = (
    <>
      {acesso && (
        <button onClick={acesso}>
          <LockKeyhole />
          Acesso
        </button>
      )}
      {f.pronta && (
        <button
          className="editar-ficha"
          aria-label={cartao ? "Editar " + nome : "Editar personagem"}
          onClick={() => abrir("editar")}
        >
          <Pencil />
          {cartao ? "Editar" : "Editar personagem"}
        </button>
      )}
      {excluir && (
        <button
          className="perigo"
          title={salvando ? "Aguarde o salvamento" : "Excluir " + nome}
          disabled={salvando}
          aria-label={cartao ? "Excluir " + nome : "Excluir personagem"}
          onClick={() => abrir("excluir")}
        >
          <Trash2 />
          Excluir
        </button>
      )}
    </>
  );
  return (
    <>
      {(acesso || f.pronta || excluir) && (
        <Menu
          titulo={cartao ? "Ações de " + nome : "Ações do personagem"}
          icone={<Ellipsis />}
        >
          {botoes}
        </Menu>
      )}
      {janela === "editar" && <EditarPersonagem {...{ f, alterar, fechar }} />}
      {janela === "excluir" && excluir && (
        <ConfirmarExclusao
          personagem={f.pronta}
          titulo={f.pronta ? "Excluir personagem?" : "Excluir rascunho?"}
          nome={nome}
          detalhe="A ficha e a foto serão apagadas da sua conta. Rolagens já enviadas à campanha permanecem no histórico. Esta ação é permanente."
          {...{ fechar, excluir }}
        />
      )}
    </>
  );
}
