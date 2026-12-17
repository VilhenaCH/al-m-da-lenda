import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from "@firebase/rules-unit-testing";
import { readFile } from "node:fs/promises";
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
} from "firebase/firestore";
import { test, after } from "node:test";
import assert from "node:assert/strict";

const projectId = "demo-alem-da-lenda";
if (!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST ?? ""))
  throw Error("Use o emulador do Firestore.");
const env = await initializeTestEnvironment({
  projectId,
  firestore: { rules: await readFile("firestore.rules", "utf8") },
});
after(() => env.cleanup());
const dono = env.authenticatedContext("jogador").firestore();
const outro = env.authenticatedContext("terceiro").firestore();
const visitante = env.unauthenticatedContext().firestore();
const caminho = "usuarios/jogador/fichas";
const ref = (db) => doc(db, caminho, "sobrevivente");
const ficha = {
  id: "sobrevivente",
  pronta: false,
  nome: "Teste",
  pv: 0,
  adv: 0,
  historico: [],
};
const inicial = { ficha, revisao: 1 };
test("Dono pode criar, listar e editar", async () => {
  await assertSucceeds(setDoc(ref(dono), inicial));
  assert.equal(
    (await assertSucceeds(getDocs(collection(dono, caminho)))).size,
    1,
  );
  await assertSucceeds(
    setDoc(ref(dono), {
      ficha: { ...ficha, pv: 20, pronta: true },
      revisao: 2,
    }),
  );
  assert.equal((await getDoc(ref(dono))).data().ficha.pv, 20);
});
for (const [nome, db] of [
  ["Outro jogador", outro],
  ["Visitante", visitante],
]) {
  test(nome + " não lê, lista ou altera fichas alheias", async () => {
    await assertFails(getDoc(ref(db)));
    await assertFails(getDocs(collection(db, caminho)));
    await assertFails(setDoc(ref(db), { ...inicial, revisao: 3 }));
    await assertFails(deleteDoc(ref(db)));
    await assertFails(
      setDoc(doc(db, caminho, "nova"), {
        ficha: { ...ficha, id: "nova" },
        revisao: 1,
      }),
    );
  });
}
test("Impede revisão antiga, chave trocada, saldo inválido e exclusão", async () => {
  await assertFails(setDoc(ref(dono), inicial));
  for (const patch of [
    { id: "outra" },
    { adv: 6 },
    { adv: -1 },
    { pv: -1 },
    { pv: 33 },
  ])
    await assertFails(
      setDoc(ref(dono), { ficha: { ...ficha, ...patch }, revisao: 3 }),
    );
  await assertFails(deleteDoc(ref(dono)));
});
