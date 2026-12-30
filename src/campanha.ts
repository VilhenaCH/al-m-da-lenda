import type { Campo } from "./regras/iniciativa";
import { semEfeito } from "./fila.ts";
import {
  collection,
  getDocsFromServer,
  runTransaction,
  doc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  writeBatch,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  setDoc,
  updateDoc,
  type Firestore,
  type Transaction,
  type Query,
} from "firebase/firestore";
import type { Ficha } from "./regras/ficha";
export type Jogador = { nome: string; avatar: string };
export const tiposCena = [
  "Livre",
  "Investigação",
  "Combate",
  "Perseguição",
  "Furtividade",
  "Interlúdio",
] as const;
export type CenaMesa = {
  numeroExibido?: number;
  numero: number;
  tipo: (typeof tiposCena)[number];
  pavor: string;
};
export const inicioCena: CenaMesa = { numero: 1, tipo: "Livre", pavor: "" };
export function mesmaCena(a: CenaMesa = inicioCena, b: CenaMesa = inicioCena) {
  return a.numero === b.numero && a.tipo === b.tipo && a.pavor === b.pavor;
}
export type Campanha = {
  sessao?: number;
  cena?: CenaMesa;
  encerrando?: boolean;
  capa?: string;
  id: string;
  nome: string;
  mestre: string;
  membros: string[];
  bloqueados: string[];
  circulo: number;
};
export const canais = {
  grupo: "Toda a mesa",
  dupla: "Eu e o mestre",
  eu: "Só eu",
  mestre: "Só o mestre",
};
export type Canal = keyof typeof canais;
export type Evento = {
  livre?: boolean;
  texto: string;
  quando: number;
  nome: string;
  ficha: string;
  autor: string;
  mesa: string;
  canal: Canal;
  id: string;
};
export type Remota = { f: Ficha; dono: string; revisao: number };
export type Relato = {
  carta?: import("./regras/ameaca").Carta;
  tipo:
    | "Criatura"
    | "Ameaças"
    | "Cenas"
    | "Combates"
    | "Relatórios"
    | "Anotações"
    | "Dados";
  fixado?: boolean;
  atualizado?: number;
  pasta?: string;
  titulo: string;
  texto: string;
  circulo: number;
  id: string;
};
export function podeEditar(f: Ficha, dono: string, uid: string, c?: Campanha) {
  return (
    dono === uid ||
    (!!c &&
      c.id === f.mesa &&
      c.membros.includes(uid) &&
      c.membros.includes(dono) &&
      (uid === c.mestre
        ? f.edicao === "mestre" || f.edicao === "grupo"
        : !f.privada && f.edicao === "grupo"))
  );
}
export function destino(e: Evento) {
  const base = "mesas/" + e.mesa + "/";
  const proprio = "usuarios/" + e.autor + "/rolagens";
  switch (e.canal) {
    case "grupo":
      return [base + "publicas"];
    case "eu":
      return [proprio];
    case "mestre":
      return [base + "segredos"];
    case "dupla":
      return [proprio, base + "segredos"];
  }
}
// Releia o tipo e o número na mesma transação, inclusive numa edição sem dados.
export async function conferirInterludio(
  db: Firestore,
  tx: Transaction,
  f: Ficha,
  anterior?: Ficha,
) {
  if (!f.mesa || anterior?.mesa !== f.mesa) return;
  const mudancas = (["ultimoAvanco", "ultimoBolso"] as const).filter(
    (k) => f[k] !== anterior[k],
  );
  if (!mudancas.length) return;
  const mesa = (await tx.get(doc(db, "mesas", f.mesa))).data();
  if (
    !mesa ||
    mesa.encerrando ||
    mesa.cena?.tipo !== "Interlúdio" ||
    mudancas.some((k) => f[k] !== f.mesa!.slice(-16) + "/" + mesa.cena.numero)
  )
    throw Error("O Interlúdio mudou. Confira a cena antes de escolher.");
}
// O avanço de cena não escreve nas fichas. Leia a campanha na mesma
// transação da rolagem para não aplicar um custo depois da virada.
export async function registrarEventos(
  db: Firestore,
  tx: Transaction,
  f: Ficha,
  eventos: Evento[],
) {
  if (!eventos.length) return true;
  if (!f.mesa || eventos.some((e) => e.mesa !== f.mesa || e.ficha !== f.id))
    throw Error("Conflito");
  const mesa = (await tx.get(doc(db, "mesas", f.mesa))).data();
  if (!mesa || mesa.encerrando) throw Error("Conflito");
  const cena: CenaMesa = mesa.cena ?? inicioCena;
  const valida =
    f.cenaVinculo === f.mesa + "/" + cena.numero &&
    (!f.pavorAtivo || f.pavorAtivo === cena.pavor);
  for (const e of eventos) {
    const registro = valida ? e : semEfeito(e);
    for (const p of destino(e)) tx.set(doc(db, p, e.id), registro);
  }
  return valida;
}
export function campanha(db: Firestore) {
  const ref = (id: string) => doc(db, "mesas", id);
  const fichas = (uid: string) => collection(db, "usuarios", uid, "fichas");
  const escutar = <T>(q: Query, fn: (dados: T[]) => void, erro: () => void) =>
    onSnapshot(
      q,
      { includeMetadataChanges: true },
      (s) => {
        if (!s.metadata.fromCache && !s.metadata.hasPendingWrites)
          fn(s.docs.map((d) => ({ ...d.data(), id: d.id }) as T));
      },
      () => {
        fn([]);
        erro();
      },
    );
  const eventos = (
    p: string,
    fn: (dados: Evento[]) => void,
    erro: () => void,
  ) =>
    escutar(
      query(collection(db, p), orderBy("quando", "desc"), limit(45)),
      fn,
      erro,
    );
  const pessoal = (uid: string) =>
    doc(db, "usuarios", uid, "perfil", "principal");
  const participante = (id: string, uid: string) => doc(ref(id), "perfis", uid);
  return {
    async definirSessao(
      c: Campanha,
      sessao: number,
      config?: Pick<Campanha, "nome" | "circulo" | "capa">,
    ) {
      if (!Number.isSafeInteger(sessao) || sessao < 0 || sessao > 9999)
        throw Error("Use um número inteiro de 0 a 9999.");
      const mesa = ref(c.id);
      await runTransaction(db, async (tx) => {
        const atual = (await tx.get(mesa)).data();
        if (!atual || atual.encerrando || atual.sessao !== c.sessao)
          throw Error(
            "A sessão mudou. Confira o número atual e tente novamente.",
          );
        tx.update(
          mesa,
          config
            ? {
                sessao,
                nome: config.nome,
                circulo: config.circulo,
                capa: config.capa ?? "",
              }
            : { sessao },
        );
      });
    },
    async conduzir(c: Campanha, cena: CenaMesa) {
      const mesa = ref(c.id);
      await runTransaction(db, async (tx) => {
        const atual = (await tx.get(mesa)).data();
        if (
          !atual ||
          atual.encerrando ||
          !mesmaCena(atual.cena, c.cena) ||
          atual.cena?.numeroExibido !== c.cena?.numeroExibido
        )
          throw Error(
            "A cena mudou. Confira a mesa antes de tentar novamente.",
          );
        if (cena.numero !== (atual.cena?.numero ?? 1))
          tx.delete(doc(mesa, "iniciativa", "atual"));
        tx.update(mesa, { cena });
      });
    },
    async gerenciar(c: Campanha, r: Remota, patch: Partial<Ficha>) {
      const alvo = doc(fichas(r.dono), r.f.id);
      const campos = [
        "pv",
        "exposicao",
        "vantagens",
        "permanentes",
        "somarTreino",
        "evolucao",
        "sinais",
        "bolsos",
        "avancos",
        "ultimoAvanco",
        "ultimoBolso",
        "porCansaco",
        "inconscienteManual",
        "condicoes",
        "exausto",
        "ferimento",
        "fimCena",
        "itens",
        "mochila",
        "tracos",
        "graus",
        "grausDefinidos",
        "usosTracos",
        "marcas",
        "traumas",
        "superados",
        "perdidos",
        "pavor",
        "pavorAtivo",
        "cenaVinculo",
        "consequencia",
        "socialFalhou",
        "adv",
      ];
      if (Object.keys(patch).some((k) => !campos.includes(k)))
        throw Error("Campo fora dos controles de mesa.");
      await runTransaction(db, async (tx) => {
        const mesa = (await tx.get(ref(c.id))).data();
        if (
          !mesa ||
          mesa.encerrando ||
          mesa.mestre !== c.mestre ||
          mesa.sessao !== c.sessao ||
          !mesmaCena(mesa.cena, c.cena)
        )
          throw Error("A cena mudou. Confira a mesa.");
        const dados = (await tx.get(alvo)).data();
        if (
          !dados ||
          dados.ficha.mesa !== c.id ||
          !podeEditar(dados.ficha, r.dono, mesa.mestre, {
            ...mesa,
            id: c.id,
          } as Campanha)
        )
          throw Error("O dono não liberou a edição desta ficha.");
        if (dados.revisao !== r.revisao)
          throw Error(
            "A ficha mudou. Confira os valores antes de tentar novamente.",
          );
        // Desfazer também restaura a ausência de campos opcionais em fichas antigas.
        const ficha = { ...dados.ficha, ...patch };
        for (const k of Object.keys(patch))
          if (ficha[k] === undefined) delete ficha[k];
        tx.update(alvo, {
          ficha,
          revisao: dados.revisao + 1,
        });
      });
    },
    perfil(uid: string, fn: (p: Jogador | null) => void, erro: () => void) {
      return onSnapshot(
        pessoal(uid),
        { includeMetadataChanges: true },
        (s) => {
          if (!s.metadata.fromCache && !s.metadata.hasPendingWrites)
            fn(s.exists() ? (s.data() as Jogador) : null);
        },
        erro,
      );
    },
    perfis(
      c: Campanha,
      fn: (p: (Jogador & { id: string })[]) => void,
      erro: () => void,
    ) {
      return escutar(collection(ref(c.id), "perfis"), fn, erro);
    },
    async salvarPerfil(uid: string, j: Jogador, mesas: Campanha[]) {
      const lote = writeBatch(db);
      lote.set(pessoal(uid), j);
      for (const c of mesas) lote.set(participante(c.id, uid), j);
      await lote.commit();
    },
    publicarPerfil: (id: string, uid: string, j: Jogador) =>
      setDoc(participante(id, uid), { nome: j.nome, avatar: j.avatar }),
    async excluirCampanha(c: Campanha) {
      const campanha = ref(c.id);
      // Fecha o convite e interrompe gravações antes de limpar cada coleção.
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(campanha);
        if (snap.data()?.nome !== c.nome) throw Error("Conflito");
        if (!snap.data()?.encerrando)
          tx.update(campanha, { encerrando: true, membros: [c.mestre] });
      });
      for (const grupo of [
        "publicas",
        "segredos",
        "registros",
        "perfis",
        "iniciativa",
      ]) {
        const pagina = query(collection(campanha, grupo), limit(100));
        while (true) {
          const docs = await getDocsFromServer(pagina);
          if (docs.empty) break;
          const lote = writeBatch(db);
          for (const d of docs.docs) lote.delete(d.ref);
          await lote.commit();
          if (docs.size < 100) break;
        }
      }
      const fim = writeBatch(db);
      fim.set(doc(db, "convitesEncerrados", c.id), { inativo: true });
      fim.delete(campanha);
      await fim.commit();
    },
    configurar: (c: Campanha, nome: string, capa: string, circulo: number) =>
      updateDoc(ref(c.id), { nome, capa, circulo }),
    desbloquear: (c: Campanha, uid: string) =>
      updateDoc(ref(c.id), { bloqueados: arrayRemove(uid) }),
    excluir: (c: Campanha, id: string) =>
      deleteDoc(doc(ref(c.id), "registros", id)),
    async rolar(c: Campanha, e: Evento) {
      const canal = e.canal === "grupo" ? "publicas" : "segredos";
      await setDoc(doc(ref(c.id), canal, e.id), e);
    },
    listar(uid: string, fn: (dados: Campanha[]) => void, erro: () => void) {
      return escutar(
        query(collection(db, "mesas"), where("membros", "array-contains", uid)),
        fn,
        erro,
      );
    },
    async criar(nome: string, uid: string) {
      const id = crypto.randomUUID();
      await setDoc(ref(id), {
        nome,
        mestre: uid,
        membros: [uid],
        bloqueados: [],
        circulo: 1,
      });
      return id;
    },
    async entrar(id: string, uid: string) {
      if (!/^[0-9a-f-]{36}$/.test(id)) throw Error("Código inválido");
      await updateDoc(ref(id), { membros: arrayUnion(uid) });
    },
    async remover(c: Campanha, uid: string) {
      const lote = writeBatch(db);
      lote.update(ref(c.id), {
        membros: arrayRemove(uid),
        bloqueados: arrayUnion(uid),
      });
      lote.delete(participante(c.id, uid));
      await lote.commit();
    },
    circulo: (c: Campanha, n: number) => updateDoc(ref(c.id), { circulo: n }),
    acompanhar(
      dono: string,
      uid: string,
      c: Campanha | null,
      fn: (dados: Remota[]) => void,
      erro: () => void,
    ) {
      const filtros = c
        ? [
            where("ficha.mesa", "==", c.id),
            where("ficha.notas", "==", ""),
            ...(c.mestre === uid ? [] : [where("ficha.privada", "==", false)]),
          ]
        : [];
      return onSnapshot(
        query(fichas(dono), ...filtros),
        { includeMetadataChanges: true },
        (s) => {
          if (s.metadata.fromCache || s.metadata.hasPendingWrites) return;
          fn(
            s.docs.map((d) => ({
              f: { ...d.data().ficha, id: d.id } as Ficha,
              dono,
              revisao: d.data().revisao,
            })),
          );
        },
        () => {
          fn([]);
          erro();
        },
      );
    },
    pessoal: (uid: string, fn: (v: Evento[]) => void, erro: () => void) =>
      eventos("usuarios/" + uid + "/rolagens", fn, erro),
    historico: (
      c: Campanha,
      segredo: boolean,
      fn: (v: Evento[]) => void,
      erro: () => void,
    ) =>
      eventos(
        "mesas/" + c.id + (segredo ? "/segredos" : "/publicas"),
        fn,
        erro,
      ),
    observarCampo(
      c: Campanha,
      fn: (v: Campo | null) => void,
      erro: () => void,
    ) {
      return onSnapshot(
        doc(ref(c.id), "iniciativa", "atual"),
        { includeMetadataChanges: true },
        (s) => {
          if (!s.metadata.fromCache && !s.metadata.hasPendingWrites)
            fn((s.data() as Campo | undefined) ?? null);
        },
        erro,
      );
    },
    async mudarCampo(c: Campanha, proximo: Campo) {
      const endereco = doc(ref(c.id), "iniciativa", "atual");
      await runTransaction(db, async (tx) => {
        const anterior = (await tx.get(endereco)).data();
        if ((anterior?.revisao ?? 0) !== proximo.revisao)
          throw Error("A iniciativa mudou");
        tx.set(endereco, { ...proximo, revisao: proximo.revisao + 1 });
      });
    },
    registros: (c: Campanha, fn: (v: Relato[]) => void, erro: () => void) =>
      escutar(collection(ref(c.id), "registros"), fn, erro),
    registrar: (c: Campanha, r: Relato) =>
      setDoc(doc(ref(c.id), "registros", r.id), r),
  };
}
export type Rede = ReturnType<typeof campanha>;
