import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import type { Ficha } from "./regras/ficha";

import { projeto } from "./config";
export async function conectar() {
  const app = initializeApp(projeto);
  const auth = getAuth(app);
  const banco = async () => {
    const sdk = await import("firebase/firestore");
    return { sdk, db: sdk.getFirestore(app) };
  };
  auth.languageCode = "pt-BR";
  const revisoes = new Map<string, number>();
  return {
    observar: (fn: (id: string) => void) =>
      onAuthStateChanged(auth, (user) => fn(user?.uid || "")),
    entrar: () => signInWithPopup(auth, new GoogleAuthProvider()),
    sair: () => signOut(auth),
    async ler(uid: string) {
      const {
        sdk: { getDocs, collection },
        db,
      } = await banco();
      const docs = await getDocs(collection(db, "usuarios", uid, "fichas"));
      if (docs.metadata.fromCache) throw Error("Sem conexão");
      return docs.docs.map((d) => {
        const { ficha, revisao } = d.data();
        revisoes.set(uid + "/" + d.id, revisao);
        return { ...ficha, id: d.id } as Ficha;
      });
    },
    async gravar(uid: string, f: Ficha) {
      const {
        sdk: { doc, runTransaction },
        db,
      } = await banco();
      const ref = doc(db, "usuarios", uid, "fichas", f.id);
      const anterior = revisoes.get(uid + "/" + f.id) ?? 0;
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if ((snap.data()?.revisao ?? 0) !== anterior) throw Error("Conflito");
        tx.set(ref, { revisao: anterior + 1, ficha: f });
      });
      revisoes.set(uid + "/" + f.id, anterior + 1);
    },
  };
}
