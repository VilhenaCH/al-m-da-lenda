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
  query,
  where,
  arrayUnion,
  updateDoc,
  orderBy,
  limit,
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
const gm = env.authenticatedContext("mestre").firestore();
const id = "12345678-aaaa-bbbb-cccc-123456789abc";
const mesa = (db) => doc(db, "mesas", id);
const entrada = (db, uid) => updateDoc(mesa(db), { membros: arrayUnion(uid) });
const vinculada = {
  ...ficha,
  pronta: true,
  mesa: id,
  privada: true,
  edicao: "dono",
};
const salvar = (db, revisao, patch = {}) =>
  setDoc(ref(db), { revisao, ficha: { ...vinculada, ...patch } });
const listar = (db, privado) =>
  getDocs(
    query(
      collection(db, caminho),
      where("ficha.mesa", "==", id),
      ...(privado ? [] : [where("ficha.privada", "==", false)]),
    ),
  );
test("Convite, leitura da campanha e controle do mestre", async () => {
  await assertSucceeds(
    setDoc(mesa(gm), {
      nome: "Noite",
      circulo: 1,
      mestre: "mestre",
      membros: ["mestre"],
      bloqueados: [],
    }),
  );
  await assertFails(getDoc(mesa(outro)));
  await assertFails(
    updateDoc(mesa(outro), { membros: ["terceiro"], mestre: "terceiro" }),
  );
  await assertSucceeds(entrada(dono, "jogador"));
  await assertSucceeds(entrada(outro, "terceiro"));
  await assertSucceeds(
    getDocs(
      query(
        collection(dono, "mesas"),
        where("membros", "array-contains", "jogador"),
      ),
    ),
  );
  await assertFails(updateDoc(mesa(dono), { circulo: 9 }));
  await assertSucceeds(updateDoc(mesa(gm), { circulo: 9 }));
  const nota = (db) => doc(mesa(db), "registros", "a");
  await assertSucceeds(setDoc(nota(gm), { titulo: "segredo" }));
  await assertFails(getDoc(nota(dono)));
});
test("Visibilidade e delegação independentes, sem escalada de privilégios", async () => {
  await assertFails(salvar(dono, 3, { historico: [{ texto: "antigo" }] }));
  await assertSucceeds(salvar(dono, 3));
  await assertSucceeds(getDoc(ref(gm)));
  await assertFails(getDoc(ref(outro)));
  assert.equal((await assertSucceeds(listar(gm, true))).size, 1);
  assert.equal((await assertSucceeds(listar(outro, false))).size, 0);
  await assertFails(listar(outro, true));
  await assertFails(salvar(gm, 4, { pv: 10 }));
  await assertSucceeds(salvar(dono, 4, { edicao: "mestre" }));
  await assertFails(salvar(gm, 5, { edicao: "grupo" }));
  await assertSucceeds(salvar(gm, 5, { edicao: "mestre", pv: 19 }));
  await assertSucceeds(salvar(dono, 6, { privada: false, edicao: "grupo" }));
  assert.equal((await listar(outro, false)).size, 1);
  await assertSucceeds(
    salvar(outro, 7, { privada: false, edicao: "grupo", pv: 12 }),
  );
  await assertFails(salvar(outro, 8, { edicao: "grupo", pv: 12 }));
  await assertSucceeds(salvar(dono, 8, { privada: false }));
  await assertFails(salvar(outro, 9, { privada: false, pv: 13 }));
});
test("Resultados separados por destinatário e remoção de participante", async () => {
  const enviar = (db, p, canal) =>
    setDoc(doc(db, p, canal), {
      canal,
      nome: "Lia",
      autor: "jogador",
      ficha: "sobrevivente",
      quando: 12,
      texto: "dt",
      mesa: id,
    });
  const ler = (db, p) =>
    getDocs(query(collection(db, p), orderBy("quando", "desc"), limit(45)));
  const pessoal = "usuarios/jogador/rolagens",
    seg = "mesas/" + id + "/segredos",
    pub = "mesas/" + id + "/publicas";
  await assertSucceeds(enviar(dono, pessoal, "eu"));
  await assertSucceeds(enviar(dono, pessoal, "dupla"));
  await assertSucceeds(enviar(dono, seg, "dupla"));
  await assertSucceeds(enviar(dono, seg, "mestre"));
  await assertSucceeds(enviar(dono, pub, "grupo"));
  await assertFails(enviar(dono, pub, "mestre"));
  await assertFails(enviar(outro, pub, "grupo"));
  await assertFails(ler(gm, pessoal));
  await assertFails(ler(outro, pessoal));
  await assertFails(ler(dono, seg));
  await assertFails(ler(outro, seg));
  assert.equal((await ler(gm, seg)).size, 2);
  assert.equal((await ler(dono, pessoal)).size, 2);
  assert.equal((await ler(outro, pub)).size, 1);
  await assertSucceeds(
    updateDoc(mesa(gm), {
      membros: ["mestre", "jogador"],
      bloqueados: ["terceiro"],
    }),
  );
  await assertFails(entrada(outro, "terceiro"));
  await assertFails(ler(outro, pub));
  await assertFails(getDoc(ref(outro)));
});
