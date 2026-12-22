// Só a navegação para a raiz recebe a tela sem conexão.
// Fichas, dados do Firebase e versões do app nunca são guardados por este worker.
const raiz = new URL(self.registration.scope);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.mode !== "navigate" ||
    url.origin !== raiz.origin ||
    (url.pathname !== raiz.pathname &&
      url.pathname !== raiz.pathname + "index.html")
  )
    return;
  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(
          '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Além da Lenda</title><body style="background:#0b0c0a;color:#efefeb;font:16px monospace;padding:12vh 8vw"><h1 style="color:#f2be68">Além da Lenda</h1><p>Sem conexão. Reconecte para acessar suas fichas e campanhas.</p><a href="./" style="display:inline-block;background:#ff4938;color:black;padding:14px">Tentar novamente</a></body></html>',
          {
            status: 503,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
            },
          },
        ),
    ),
  );
});
