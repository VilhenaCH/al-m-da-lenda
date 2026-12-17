import {
  collection,
  doc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  arrayUnion,
  arrayRemove,
  setDoc,
  updateDoc,
  type Firestore,
  type Query,
} from "firebase/firestore";
import type { Ficha } from "./regras/ficha";
export type Campanha = {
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
  tipo: "Ameaças" | "Cenas" | "Combates" | "Relatórios";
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
export function campanha(db: Firestore) {
  const ref = (id: string) => doc(db, "mesas", id);
  const fichas = (uid: string) => collection(db, "usuarios", uid, "fichas");
  const escutar = <T>(q: Query, fn: (dados: T[]) => void, erro: () => void) =>
    onSnapshot(
      q,
      { includeMetadataChanges: true },
      (s) => {
        if (!s.metadata.fromCache)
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
  return {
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
      await updateDoc(ref(c.id), {
        membros: arrayRemove(uid),
        bloqueados: arrayUnion(uid),
      });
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
    registros: (c: Campanha, fn: (v: Relato[]) => void, erro: () => void) =>
      escutar(collection(ref(c.id), "registros"), fn, erro),
    registrar: (c: Campanha, r: Relato) =>
      setDoc(doc(ref(c.id), "registros", r.id), r),
  };
}
export type Rede = ReturnType<typeof campanha>;
