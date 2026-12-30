import {
  doc,
  runTransaction,
  onSnapshot,
  type Firestore,
} from "firebase/firestore";
import type { Canal } from "./campanha";
import type { Ficha } from "./regras/ficha";
export type Destino = { canal: Canal; mesa: string; versao: number };
export type Nota = Destino & { texto: string };
const fichaRef = (db: Firestore, uid: string, id: string) =>
  doc(db, "usuarios", uid, "fichas", id);

// O texto nunca vai no documento da ficha. O comprovante só contém o destino
// e a versão, para o autor poder substituir um envio cego sem poder relê-lo.
export function notasFicha(db: Firestore) {
  return {
    async migrar(uid: string, id: string) {
      const ref = fichaRef(db, uid, id);
      return runTransaction(db, async (tx) => {
        const dados = (await tx.get(ref)).data();
        if (!dados) throw Error("Ficha removida");
        const f = dados.ficha as Ficha;
        if (f.notas === "") return dados;
        if (!f.notas) {
          const novo = {
            ficha: { ...f, notas: "" },
            revisao: dados.revisao + 1,
          };
          tx.update(ref, novo);
          return novo;
        }
        const destino = doc(ref, "anotacoes", "destino");
        if ((await tx.get(destino)).exists())
          throw Error("Há uma anotação anterior");
        const d: Destino = { canal: "eu", mesa: "", versao: 1 };
        tx.set(destino, d);
        tx.set(doc(ref, "anotacoes", "atual"), { ...d, texto: f.notas });
        const novo = { ficha: { ...f, notas: "" }, revisao: dados.revisao + 1 };
        tx.update(ref, novo);
        return novo;
      });
    },
    observar(
      uid: string,
      id: string,
      autor: boolean,
      mostrar: (n: Nota | null) => void,
      erro: () => void,
    ) {
      const ref = fichaRef(db, uid, id);
      let parar: (() => void) | undefined;
      const ler = () =>
        onSnapshot(
          doc(ref, "anotacoes", "atual"),
          { includeMetadataChanges: true },
          (s) => {
            if (!s.metadata.fromCache && !s.metadata.hasPendingWrites)
              mostrar(s.exists() ? (s.data() as Nota) : null);
          },
          erro,
        );
      if (!autor) return ler();
      const off = onSnapshot(
        doc(ref, "anotacoes", "destino"),
        { includeMetadataChanges: true },
        (s) => {
          if (s.metadata.fromCache || s.metadata.hasPendingWrites) return;
          parar?.();
          const d = s.data() as Destino | undefined;
          if (!d) mostrar(null);
          else if (d.canal === "mestre") mostrar({ ...d, texto: "" });
          else parar = ler();
        },
        erro,
      );
      return () => {
        off();
        parar?.();
      };
    },
    async salvar(uid: string, id: string, n: Nota) {
      const ref = fichaRef(db, uid, id);
      const destino = doc(ref, "anotacoes", "destino");
      await runTransaction(db, async (tx) => {
        const anterior = await tx.get(destino);
        if ((anterior.data()?.versao ?? 0) !== n.versao - 1)
          throw Error("Conflito");
        const { mesa, canal, versao } = n;
        tx.set(destino, { mesa, canal, versao });
        tx.set(doc(ref, "anotacoes", "atual"), n);
      });
    },
  };
}
export type NotasFicha = ReturnType<typeof notasFicha>;
