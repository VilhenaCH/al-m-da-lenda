// Mapas do Firestore podem voltar com as chaves em outra ordem. Listas mantêm sua ordem.
export function conteudo(valor: unknown): string {
  return JSON.stringify(valor, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}
