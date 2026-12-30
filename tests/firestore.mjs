import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from "@firebase/rules-unit-testing";
import { readFile } from "node:fs/promises";
import {
  doc,
  getDoc,
  runTransaction,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  arrayUnion,
  arrayRemove,
  writeBatch,
  updateDoc,
  orderBy,
  limit,
} from "firebase/firestore";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import {
  campanha,
  registrarEventos,
  conferirInterludio,
} from "../src/campanha.ts";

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
  notas: "",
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
test("Impede revisão antiga, chave trocada, saldo inválido", async () => {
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
  await assertFails(deleteDoc(ref(outro)));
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
      where("ficha.notas", "==", ""),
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
test("Sessão compartilhada só aceita o mestre e não altera a cena", async () => {
  const inicial = { ...(await getDoc(mesa(gm))).data(), id };
  await assertFails(updateDoc(mesa(dono), { sessao: 3 }));
  for (const sessao of [-1, 1.2, 10000, "3", null])
    await assertFails(updateDoc(mesa(gm), { sessao }));
  await assertSucceeds(campanha(gm).definirSessao(inicial, 0));
  await assert.rejects(campanha(gm).definirSessao(inicial, 8));
  await assertSucceeds(
    campanha(gm).definirSessao({ ...inicial, sessao: 0 }, 7, {
      nome: "Retorno",
      capa: "",
      circulo: 2,
    }),
  );
  assert.deepEqual(
    { ...(await getDoc(mesa(dono))).data(), id },
    { ...inicial, sessao: 7, nome: "Retorno", capa: "", circulo: 2 },
  );
});
test("Somente o mestre conduz cenas válidas e transações antigas não voltam a cena", async () => {
  const c = { ...(await getDoc(mesa(gm))).data(), id };
  const cena = { numero: 1, tipo: "Interlúdio", pavor: "" };
  await assertFails(updateDoc(mesa(dono), { cena }));
  for (const patch of [
    { tipo: "outra" },
    { numero: 0 },
    { numero: 2.5 },
    { pavor: 7 },
    { outra: true },
  ])
    await assertFails(updateDoc(mesa(gm), { cena: { ...cena, ...patch } }));
  await assertSucceeds(campanha(gm).conduzir(c, cena));
  const verificar = (campo, valor) =>
    runTransaction(dono, (tx) =>
      conferirInterludio(dono, tx, { ...vinculada, [campo]: valor }, vinculada),
    );
  for (const campo of ["ultimoBolso", "ultimoAvanco"]) {
    await assertSucceeds(verificar(campo, id.slice(-16) + "/1"));
    await assert.rejects(verificar(campo, id.slice(-16) + "/2"));
  }
  await assert.rejects(campanha(gm).conduzir(c, { ...cena, tipo: "Combate" }));
  const nova = { numero: 2, tipo: "Combate", pavor: crypto.randomUUID() };
  await assertSucceeds(campanha(gm).conduzir({ ...c, cena }, nova));
  await assertFails(updateDoc(mesa(dono), { cena: { ...nova, pavor: "" } }));
  await assert.rejects(verificar("ultimoAvanco", id.slice(-16) + "/1"));
  await assert.rejects(verificar("ultimoBolso", id.slice(-16) + "/2"));
  assert.deepEqual((await getDoc(mesa(dono))).data().cena, nova);
  assert.equal((await getDoc(mesa(dono))).data().sessao, 7);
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
  const c = { ...(await getDoc(mesa(gm))).data(), id };
  const medo = { pavor: 6, pavorAtivo: c.cena.pavor, cenaVinculo: id + "/2" };
  await assertFails(salvar(dono, 4, medo));
  const alvo = { dono: "jogador", f: vinculada, revisao: 3 };
  await assert.rejects(campanha(gm).gerenciar(c, alvo, { usosTracos: [1] }));
  await assertSucceeds(salvar(dono, 4, { edicao: "mestre" }));
  await assertFails(salvar(gm, 5, { edicao: "grupo" }));
  const ativa = { ...alvo, revisao: 4, f: { ...vinculada, edicao: "mestre" } };
  await assertSucceeds(
    campanha(gm).gerenciar(c, ativa, {
      usosTracos: [1],
      vantagens: ["Família"],
      adv: 3,
      pv: 9,
      sinais: { Família: { estado: "Ativa", prazo: "" } },
      ...medo,
    }),
  );
  await assert.rejects(campanha(gm).gerenciar(c, ativa, { usosTracos: [0] }));
  assert.deepEqual((await getDoc(ref(dono))).data().ficha.vantagens, [
    "Família",
  ]);
  await assert.rejects(
    campanha(gm).gerenciar(c, { ...ativa, revisao: 5 }, { edicao: "grupo" }),
  );
  assert.deepEqual((await getDoc(ref(dono))).data().ficha.usosTracos, [1]);
  await assertFails(salvar(dono, 6, { ...medo, pavor: 12, edicao: "mestre" }));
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
test("confere a cena na transação e mantém tentativas atrasadas somente no canal escolhido", async () => {
  const ev = {
    autor: "jogador",
    mesa: id,
    ficha: "sobrevivente",
    canal: "mestre",
    quando: 3,
    nome: "Lia",
    texto: "Ajuste #123",
  };
  const gravar = (numero, token = "") =>
    runTransaction(dono, (tx) =>
      registrarEventos(
        dono,
        tx,
        { ...vinculada, cenaVinculo: id + "/" + numero, pavorAtivo: token },
        [{ ...ev, id: "atraso" + numero + token }],
      ),
    );
  assert.equal(await gravar(1), false);
  assert.equal(await gravar(2, "antigo"), false);
  assert.equal(await gravar(2), true);
  const path = (db) => doc(mesa(db), "segredos", "atraso1");
  assert.match((await getDoc(path(gm))).data().texto, /Sem efeito/);
  await assertFails(getDoc(path(dono)));
  assert.equal(
    (await getDoc(doc(mesa(gm), "segredos", "atraso2"))).data().texto,
    ev.texto,
  );
});
test("Nome e avatar ficam restritos à conta e às campanhas do jogador", async () => {
  const perfil = (db) => doc(db, "usuarios/jogador/perfil/principal");
  const publica = (db) => doc(mesa(db), "perfis", "jogador");
  const dados = {
    nome: "Lia",
    avatar: "data:image/webp;base64," + "A".repeat(30000),
  };
  const lote = writeBatch(dono);
  lote.set(perfil(dono), dados);
  lote.set(publica(dono), dados);
  await assertSucceeds(lote.commit());
  await assertFails(getDoc(perfil(gm)));
  await assertSucceeds(getDoc(publica(gm)));
  await assertFails(getDoc(publica(outro)));
  await assertFails(setDoc(publica(gm), dados));
  await assertFails(
    setDoc(publica(dono), {
      ...dados,
      avatar: "https://example.org/avatar.jpg",
    }),
  );
  await assertFails(
    setDoc(perfil(dono), { ...dados, avatar: dados.avatar + "A".repeat(3000) }),
  );
  await assertFails(setDoc(perfil(dono), { ...dados, email: "teste" }));
});
test("Capa e retrato admitem recortes e respeitam a visibilidade", async () => {
  const base = "data:image/jpeg;base64,";
  const capa = base + "A".repeat(205000);
  await assertSucceeds(updateDoc(mesa(gm), { nome: "Dia", capa, circulo: 7 }));
  await assertFails(updateDoc(mesa(dono), { capa: "" }));
  await assertFails(updateDoc(mesa(gm), { capa: "https://example.org/capa" }));
  await assertSucceeds(salvar(dono, 9, { foto: base + "A".repeat(105000) }));
  await assertSucceeds(getDoc(ref(gm)));
  await assertFails(getDoc(ref(outro)));
  await assertFails(salvar(dono, 10, { foto: base + "A".repeat(108000) }));
  await assertSucceeds(updateDoc(mesa(gm), { capa: "" }));
});
test("Apenas mestre registra rolagens livres e consulta anotações e atalhos", async () => {
  for (const [destino, canal] of [
    ["publicas", "grupo"],
    ["segredos", "mestre"],
  ]) {
    const r = (db) => doc(mesa(db), destino, "teste-livre");
    const livre = {
      livre: true,
      ficha: "",
      autor: "mestre",
      mesa: id,
      canal,
      quando: 55,
      nome: "Mestre",
      texto: "Vigia · 1d8 · Total 7",
    };
    await assertFails(setDoc(r(dono), { ...livre, autor: "jogador" }));
    await assertSucceeds(setDoc(r(gm), livre));
    if (canal === "grupo") await assertSucceeds(getDoc(r(dono)));
    else await assertFails(getDoc(r(dono)));
  }
  for (const tipo of ["Dados", "Anotações"]) {
    const nota = (db) => doc(mesa(db), "registros", tipo);
    await assertSucceeds(setDoc(nota(gm), { titulo: "Pista", tipo }));
    await assertFails(getDoc(nota(dono)));
    await assertFails(deleteDoc(nota(dono)));
    await assertSucceeds(deleteDoc(nota(gm)));
  }
});
test("Desbloquear só permite reentrada pelo convite. A remoção apaga o perfil da campanha", async () => {
  await assertFails(updateDoc(mesa(dono), { bloqueados: [] }));
  await assertSucceeds(
    updateDoc(mesa(gm), { bloqueados: arrayRemove("terceiro") }),
  );
  await assertFails(getDoc(mesa(outro)));
  await assertSucceeds(entrada(outro, "terceiro"));
  const perfil = (db) => doc(mesa(db), "perfis", "terceiro");
  await assertSucceeds(
    setDoc(perfil(outro), { nome: "Visitante", avatar: "" }),
  );
  const lote = writeBatch(gm);
  lote.update(mesa(gm), {
    bloqueados: arrayUnion("terceiro"),
    membros: arrayRemove("terceiro"),
  });
  lote.delete(perfil(gm));
  await assertSucceeds(lote.commit());
  assert.equal((await getDoc(perfil(gm))).exists(), false);
  await assertFails(getDoc(mesa(outro)));
});
test("Somente o mestre encerra a campanha. A limpeza é retomável e preserva as fichas", async () => {
  const rede = campanha(gm);
  const c = { ...(await getDoc(mesa(gm))).data(), id };
  await assertFails(deleteDoc(mesa(gm)));
  await assertFails(
    updateDoc(mesa(dono), { encerrando: true, membros: ["jogador"] }),
  );
  await assertFails(deleteDoc(doc(mesa(gm), "publicas", "grupo")));
  const extras = writeBatch(gm);
  for (let i = 0; i < 103; i++)
    extras.set(doc(mesa(gm), "registros", "r" + i), { titulo: "Teste" });
  await extras.commit();
  await assertSucceeds(
    updateDoc(mesa(gm), { membros: ["mestre"], encerrando: true }),
  );
  await assertFails(entrada(dono, "jogador"));
  await assertFails(setDoc(doc(mesa(gm), "registros", "novo"), { texto: "x" }));
  await assertFails(deleteDoc(mesa(gm)));
  await assertSucceeds(rede.excluirCampanha(c));
  await assertFails(entrada(dono, "jogador"));
  const { id: codigo, ...dados } = c;
  await assertFails(setDoc(mesa(gm), { ...dados, membros: ["mestre"] }));
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    assert.equal((await getDoc(mesa(db))).exists(), false);
    for (const nome of ["registros", "perfis", "publicas", "segredos"])
      assert.equal((await getDocs(collection(mesa(db), nome))).size, 0);
  });
  assert.equal((await getDoc(ref(dono))).data().ficha.nome, "Teste");
  await assertSucceeds(salvar(dono, 10, { mesa: "" }));
});
test("Somente o proprietário pode excluir o personagem", async () => {
  await assertFails(deleteDoc(ref(gm)));
  await assertFails(deleteDoc(ref(visitante)));
  await assertSucceeds(deleteDoc(ref(dono)));
  assert.equal((await getDoc(ref(dono))).exists(), false);
});
test("Exclusão direta da interface cancela o convite e limpa a campanha", async () => {
  const rede = campanha(gm);
  const novo = await rede.criar("Excluir", "mestre");
  const referencia = doc(gm, "mesas", novo);
  const c = { ...(await getDoc(referencia)).data(), id: novo };
  await rede.excluirCampanha(c);
  await assertFails(updateDoc(referencia, { membros: arrayUnion("mestre") }));
});

test("Campo compartilhado só permite reação própria e passagem válida pelo ator", async () => {
  const cod = await campanha(gm).criar("Campo", "mestre");
  const c = { id: cod, nome: "Campo", mestre: "mestre" };
  await campanha(dono).entrar(cod, "jogador");
  const ref = (db) => doc(db, "mesas", cod, "iniciativa", "atual");
  const privado = (db) => doc(db, "mesas", cod, "registros", "carta");
  const atores = {
    a: { dono: "jogador" },
    b: { dono: "mestre" },
    c: { dono: "jogador" },
  };
  const f = {
    atores,
    cena: 1,
    rodada: 1,
    feitos: [],
    gastas: [],
    vez: "a",
    passando: false,
    revisao: 0,
  };
  await assertFails(setDoc(ref(dono), { ...f, revisao: 1 }));
  await assertSucceeds(campanha(gm).mudarCampo(c, f));
  await assertSucceeds(setDoc(privado(gm), { pv: 8, verso: "segredo" }));
  await assertFails(getDoc(privado(dono)));
  await assertFails(getDoc(ref(outro)));
  await assertFails(getDoc(ref(visitante)));
  await assertSucceeds(getDoc(ref(dono)));
  const alterar = (revisao, p) => updateDoc(ref(dono), { revisao, ...p });
  await assertFails(alterar(2, { gastas: ["b"] }));
  await assertFails(alterar(2, { atores: {} }));
  await assertFails(alterar(2, { vez: "b", feitos: ["a"] }));
  await assertSucceeds(alterar(2, { gastas: ["c"] }));
  await assertFails(alterar(3, { gastas: [] }));
  await assertSucceeds(updateDoc(ref(gm), { revisao: 3, gastas: [] }));
  await assertSucceeds(alterar(4, { passando: true }));
  await assertFails(
    alterar(5, { vez: "c", feitos: [], passando: false, rodada: 2 }),
  );
  await assertSucceeds(
    alterar(5, { vez: "b", feitos: ["a"], passando: false }),
  );
  await assertFails(alterar(6, { passando: true }));
  await assert.rejects(campanha(gm).mudarCampo(c, f));
  await assertSucceeds(
    updateDoc(ref(gm), {
      revisao: 6,
      vez: "c",
      feitos: ["a", "b"],
      passando: true,
    }),
  );
  await assertSucceeds(
    alterar(7, {
      rodada: 2,
      vez: "a",
      feitos: [],
      gastas: [],
      passando: false,
    }),
  );
  await assertSucceeds(
    updateDoc(doc(gm, "mesas", cod), {
      cena: { numero: 2, tipo: "Combate", pavor: "" },
    }),
  );
  await assertFails(alterar(8, { passando: true }));
  await assertSucceeds(campanha(gm).excluirCampanha(c));
});

import { notasFicha } from "../src/notasFicha.ts";
test("Número exibido opcional, com avanço independente e controle do mestre", async () => {
  const cod = "55555555-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
  const c = {
    mestre: "mestre",
    membros: ["mestre"],
    nome: "Teste da cena",
    circulo: 1,
    bloqueados: [],
    cena: { tipo: "Livre", pavor: "", numero: 7 },
  };
  const ref = (db) => doc(db, "mesas", cod);
  await assertSucceeds(setDoc(ref(gm), c));
  await assertSucceeds(
    updateDoc(ref(dono), { membros: arrayUnion("jogador") }),
  );
  const exibir = (db, n) => updateDoc(ref(db), { "cena.numeroExibido": n });
  for (const n of [0, -1, 1.2, "3", 2000001]) await assertFails(exibir(gm, n));
  await assertFails(exibir(dono, 2));
  await assertSucceeds(
    campanha(gm).conduzir({ ...c, id: cod }, { ...c.cena, numeroExibido: 3 }),
  );
  assert.deepEqual((await getDoc(ref(dono))).data().cena, {
    ...c.cena,
    numeroExibido: 3,
  });
});
test("Notas antigas passam para Só eu e os quatro públicos têm leituras distintas", async () => {
  const cod = "66666666-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
  const id = "nova-nota";
  const f = (db) => doc(db, caminho, id);
  const n = (db, parte = "atual") => doc(f(db), "anotacoes", parte);
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "mesas", cod), {
      mestre: "mestre",
      membros: ["mestre", "jogador", "terceiro"],
      bloqueados: [],
      nome: "Lago",
      circulo: 1,
    });
    await setDoc(f(db), {
      revisao: 4,
      ficha: {
        ...vinculada,
        id,
        mesa: cod,
        privada: false,
        edicao: "grupo",
        notas: "Pista",
      },
    });
  });
  await assertFails(getDoc(f(gm)));
  await assertFails(getDoc(f(outro)));
  const notas = notasFicha(dono);
  await assertSucceeds(notas.migrar("jogador", id));
  assert.equal((await getDoc(f(outro))).data().ficha.notas, "");
  assert.equal((await getDoc(n(dono))).data().texto, "Pista");
  await assertFails(getDoc(n(gm)));
  await assertFails(getDoc(n(outro)));
  await assertFails(getDoc(n(visitante)));
  await assertFails(getDoc(n(gm, "destino")));
  await assertFails(updateDoc(f(outro), { "ficha.marcas": [], revisao: 6 }));
  await assertFails(deleteDoc(f(dono)));
  await assertFails(
    updateDoc(f(outro), { "ficha.notas": "alterada", revisao: 6 }),
  );
  await assertFails(updateDoc(n(gm), { texto: "mudou" }));
  await assertFails(updateDoc(n(dono), { canal: "grupo" }));
  const salvar = (canal, versao, mesa = cod) =>
    notas.salvar("jogador", id, {
      canal,
      mesa,
      versao,
      texto: "Pista " + versao,
    });
  await assertFails(salvar("grupo", 2, "outra"));
  await assertSucceeds(salvar("dupla", 2));
  await assertSucceeds(getDoc(n(gm)));
  await assertSucceeds(getDoc(n(dono)));
  await assertFails(getDoc(n(outro)));
  await assertSucceeds(salvar("mestre", 3));
  await assertFails(getDoc(n(dono)));
  await assertFails(getDoc(n(outro)));
  await assertSucceeds(getDoc(n(gm)));
  await assertSucceeds(salvar("grupo", 4));
  await assertSucceeds(getDoc(n(outro)));
  await assertSucceeds(
    updateDoc(f(dono), { "ficha.privada": true, revisao: 6 }),
  );
  await assertFails(getDoc(n(outro)));
  await assertFails(salvar("grupo", 5));
  await assertSucceeds(updateDoc(f(dono), { "ficha.mesa": "", revisao: 7 }));
  await assertFails(getDoc(n(gm)));
  await assertSucceeds(salvar("eu", 5, ""));
  await assert.rejects(salvar("eu", 5, ""));
  const lote = writeBatch(dono);
  lote.delete(n(dono));
  lote.delete(n(dono, "destino"));
  lote.delete(f(dono));
  await assertSucceeds(lote.commit());
});

test("Ficha sem campo e campanha encerrada mantêm o texto só para o dono", async () => {
  const n = notasFicha(dono);
  for (const antigo of [false, true]) {
    const key = antigo ? "encerrada" : "ausente";
    const f = {
      ...vinculada,
      id: key,
      mesa: "campanha-inexistente",
      notas: "Antiga",
    };
    if (!antigo) delete f.notas;
    await env.withSecurityRulesDisabled(async (c) =>
      setDoc(doc(c.firestore(), caminho, key), { ficha: f, revisao: 1 }),
    );
    const migrada = await n.migrar("jogador", key);
    assert.equal(migrada.ficha.notas, "");
    assert.equal(migrada.revisao, 2);
    if (antigo)
      assert.equal(
        (await getDoc(doc(dono, caminho, key, "anotacoes", "atual"))).data()
          .texto,
        "Antiga",
      );
  }
});
