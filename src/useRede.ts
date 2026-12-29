import { reconciliarTraumas } from "./regras/identidade";
import { useState, useEffect } from "react";
import type {
  Jogador,
  Campanha,
  Remota,
  Evento,
  Relato,
  Rede,
} from "./campanha";
export function useRede(
  rede: Rede | undefined,
  uid: string,
  receber: (d: Remota[]) => void,
  mesaDaFicha?: string,
) {
  const [jogador, perfil] = useState<Jogador | null>(),
    [perfis, participantes] = useState<(Jogador & { id: string })[]>([]),
    [erroPerfil, falhou] = useState(false);
  const [confirmadas, carregar] = useState(false);
  const [todas, listar] = useState<Campanha[]>([]),
    [escolha, selecionar] = useState(""),
    [erro, avisar] = useState("");
  const [remotas, set] = useState<Record<string, Remota[]>>({}),
    [privados, pessoal] = useState<Evento[]>([]),
    [publicos, grupo] = useState<Record<string, Evento[]>>({}),
    [docs, registros] = useState<Relato[]>([]);
  const mesas = todas.filter((c) => !c.encerrando);
  const atual = mesas.find((x) => x.id === escolha);
  const daFicha = mesas.find((x) => x.id === mesaDaFicha);
  useEffect(() => {
    perfil(undefined);
    falhou(false);
    if (!rede || !uid) return;
    return rede.perfil(uid, perfil, () => falhou(true));
  }, [uid, rede]);
  useEffect(() => {
    participantes([]);
    if (!rede || !atual || atual.encerrando || !uid) return;
    return rede.perfis(atual, participantes, () => falhou(true));
  }, [rede, atual?.id, atual?.encerrando, uid]);
  useEffect(() => {
    listar([]);
    carregar(false);
    selecionar("");
    avisar("");
    pessoal([]);
    if (!uid || !rede) return;
    const falha = () =>
      avisar(
        "Campanhas indisponíveis. Confira a conexão e as regras do Firestore.",
      );
    const parar = [
      rede.listar(
        uid,
        (lista) => {
          listar(lista);
          carregar(true);
        },
        () => {
          carregar(false);
          falha();
        },
      ),
      rede.pessoal(uid, pessoal, falha),
      rede.acompanhar(uid, uid, null, receber, falha),
    ];
    return () => parar.forEach((p) => p());
  }, [uid, rede, receber]);
  useEffect(() => {
    grupo({});
    set({});
    if (!uid || !rede) return;
    const parar: (() => void)[] = [];
    for (const c of new Set([atual, daFicha])) {
      if (!c) continue;
      const erro = () =>
        avisar("Não foi possível sincronizar todos os dados da campanha.");
      if (c === atual)
        for (const dono of c.membros)
          if (dono !== uid) {
            parar.push(
              rede.acompanhar(
                dono,
                uid,
                c,
                (lista) => set((x) => ({ ...x, [c.id + dono]: lista })),
                erro,
              ),
            );
          }
      for (const secreto of c.mestre === uid ? [true, false] : [false]) {
        parar.push(
          rede.historico(
            c,
            secreto,
            (v) => grupo((x) => ({ ...x, [c.id + secreto]: v })),
            erro,
          ),
        );
      }
    }
    return () => parar.forEach((p) => p());
    // Uma troca de cena não muda as consultas. Não desmontar as fichas abertas.
  }, [
    uid,
    rede,
    atual?.id,
    atual?.mestre,
    JSON.stringify(atual?.membros),
    daFicha?.id,
    daFicha?.mestre,
  ]);
  useEffect(() => {
    registros([]);
    if (atual && !atual.encerrando && atual.mestre === uid && rede)
      return rede.registros(atual, registros, () =>
        avisar("Falha ao ler o caderno."),
      );
  }, [atual?.id, atual?.mestre, rede, uid]);
  const compartilhadas = Object.values(remotas)
    .flat()
    .map((r) => ({ ...r, f: reconciliarTraumas(r.f) }))
    .filter(
      ({ f, dono }) =>
        !!atual &&
        atual.id === f.mesa &&
        atual.membros.includes(dono) &&
        (atual.mestre === uid || !f.privada),
    );
  const eventos = Array.from(
    new Map(
      [...privados, ...Object.values(publicos).flat()].map((e) => [
        e.autor + "/" + e.id,
        e,
      ]),
    ).values(),
  );
  return {
    mesas,
    todas,
    confirmadas,
    atual,
    selecionar,
    erro,
    compartilhadas,
    eventos,
    docs,
    jogador,
    perfis,
    erroPerfil,
  };
}
