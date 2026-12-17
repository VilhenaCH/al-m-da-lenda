import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDocs,
  collection,
  runTransaction,
} from "firebase/firestore";
import type { Ficha } from "./regras/ficha";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export function conectar() {
  const app = initializeApp(config);
  const auth = getAuth(app),
    db = getFirestore(app);
  const revisoes = new Map<string, number>();
  return {
    observar: (fn: (id: string) => void) =>
      onAuthStateChanged(auth, (user) => fn(user?.uid || "")),
    entrar: () => signInWithPopup(auth, new GoogleAuthProvider()),
    sair: () => signOut(auth),
    async ler(uid: string) {
      const docs = await getDocs(collection(db, "usuarios", uid, "fichas"));
      if (docs.metadata.fromCache) throw Error("Sem conexão");
      return docs.docs.map((d) => {
        const { ficha, revisao } = d.data();
        revisoes.set(d.id, revisao);
        return { ...ficha, id: d.id } as Ficha;
      });
    },
    async gravar(uid: string, f: Ficha) {
      const ref = doc(db, "usuarios", uid, "fichas", f.id);
      const anterior = revisoes.get(f.id) ?? 0;
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if ((snap.data()?.revisao ?? 0) !== anterior) throw Error("Conflito");
        tx.set(ref, { revisao: anterior + 1, ficha: f });
      });
      revisoes.set(f.id, anterior + 1);
    },
  };
}
