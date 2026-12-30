import { notasFicha } from "./notasFicha";
import {
  getDocs,
  collection,
  getFirestore,
  doc,
  runTransaction,
} from "firebase/firestore";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import type { Ficha } from "./regras/ficha";

import {
  campanha,
  registrarEventos,
  conferirInterludio,
  type Evento,
} from "./campanha";
import { projeto } from "./config";
export async function conectar() {
  const app = initializeApp(projeto);
  const auth = getAuth(app);
  auth.languageCode = "pt-BR";
  const db = getFirestore(app);
  const revisoes = new Map<string, number>();
  return {
    rede: campanha(db),
    notas: notasFicha(db),
    revisaoAtual: (uid: string, id: string) => revisoes.get(uid + "/" + id),
    versao(dono: string, id: string, n: number) {
      revisoes.set(dono + "/" + id, n);
    },
    observar: (fn: (id: string) => void) =>
      onAuthStateChanged(auth, (user) => fn(user?.uid || "")),
    entrar: () => signInWithPopup(auth, new GoogleAuthProvider()),
    sair: () => signOut(auth),
    async ler(uid: string) {
      const docs = await getDocs(collection(db, "usuarios", uid, "fichas"));
      if (docs.metadata.fromCache) throw Error("Sem conexão");
      return Promise.all(
        docs.docs.map(async (d) => {
          let dados = d.data();
          if (dados.ficha.notas !== "") {
            try {
              dados = await notasFicha(db).migrar(uid, d.id);
            } catch {
              /* Sem as novas regras, o texto original continua na ficha. */
            }
          }
          const { ficha, revisao } = dados;
          revisoes.set(uid + "/" + d.id, revisao);
          return { ...ficha, id: d.id } as Ficha;
        }),
      );
    },
    async excluirFicha(uid: string, id: string) {
      const chave = uid + "/" + id;
      const ref = doc(db, "usuarios", uid, "fichas", id);
      const versao = revisoes.get(chave);
      if (versao === undefined) return;
      const excluir = (comNotas: boolean) =>
        runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          if (!snap.exists()) return;
          if (snap.data().revisao !== versao) throw Error("Conflito");
          if (comNotas) {
            tx.delete(doc(ref, "anotacoes", "atual"));
            tx.delete(doc(ref, "anotacoes", "destino"));
          }
          tx.delete(ref);
        });
      try {
        await excluir(true);
      } catch (e) {
        // Regras anteriores não conhecem os subdocumentos. As novas impedem
        // apagar somente a ficha se qualquer uma das duas partes existir.
        if ((e as { code?: string }).code !== "permission-denied") throw e;
        await excluir(false);
      }
      revisoes.delete(chave);
    },
    async gravar(
      uid: string,
      f: Ficha,
      eventos: Evento[] = [],
      semJogada?: Ficha,
    ): Promise<void | "atrasada"> {
      const ref = doc(db, "usuarios", uid, "fichas", f.id);
      const anterior = revisoes.get(uid + "/" + f.id) ?? 0;
      const registrada = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if ((snap.data()?.revisao ?? 0) !== anterior) throw Error("Conflito");
        const antiga = snap.data()?.ficha as Ficha | undefined;
        if (
          antiga?.notas &&
          f.mesa &&
          (antiga.mesa !== f.mesa || antiga.privada !== f.privada)
        )
          throw Error("Transfira a anotação antes de compartilhar a ficha.");
        await conferirInterludio(db, tx, f, antiga);
        const valida = await registrarEventos(db, tx, f, eventos);
        if (f.mesa && antiga && !antiga.mesa) {
          for (const x of antiga.historico
            .filter(
              (e) =>
                e.texto.includes("DT ") ||
                /^(#|Ajuste #|Rerrolagem)/.test(e.texto),
            )
            .slice(0, 45)) {
            const id = crypto.randomUUID();
            tx.set(doc(db, "usuarios", uid, "rolagens", id), {
              texto: x.texto,
              quando: x.quando,
              id,
              autor: uid,
              nome: f.nome,
              mesa: "",
              ficha: f.id,
              canal: "eu",
            });
          }
        }
        const salvar = valida ? f : semJogada;
        if (!salvar) throw Error("Conflito");
        tx.set(ref, {
          revisao: anterior + 1,
          ficha: salvar.mesa ? { ...salvar, historico: [] } : salvar,
        });
        return valida;
      });
      revisoes.set(uid + "/" + f.id, anterior + 1);
      if (!registrada) return "atrasada";
    },
  };
}
