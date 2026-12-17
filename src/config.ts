export const projeto = {
  authDomain: "adl-sistema-f989b.firebaseapp.com",
  projectId: "adl-sistema-f989b",
  storageBucket: "adl-sistema-f989b.firebasestorage.app",
  messagingSenderId: "581937201925",
  appId: "1:581937201925:web:8e9622a1a154ec75baed6c",
};
export async function configuracao() {
  let apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  if (!apiKey) {
    const resposta = await fetch("/__/firebase/init.json", {
      cache: "no-store",
    });
    if (!resposta.ok) throw Error("Configuração do Firebase indisponível.");
    const dados = await resposta.json();
    if (
      dados.projectId !== projeto.projectId ||
      typeof dados.apiKey !== "string" ||
      !dados.apiKey
    )
      throw Error("Confira o projeto do Firebase Hosting.");
    apiKey = dados.apiKey;
  }
  return { ...projeto, apiKey };
}
