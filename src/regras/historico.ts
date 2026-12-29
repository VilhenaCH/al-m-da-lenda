// Eventos antigos e atuais guardam a descrição em texto. Só a apresentação
// muda. O total e o desfecho sempre vêm do registro, inclusive nos críticos.
export type Grupo = {
  nome: string;
  faces: { d: number; valor: number }[];
  soma: number;
};
type Linha = [string, string];
export type Leitura = {
  titulo: string;
  total?: string;
  dt?: string;
  resultado?: "Sucesso" | "Falha";
  tipo?: "Rerrolagem" | "Ajuste de PA";
  codigo?: string;
  origem?: string;
  dados: Grupo[];
  ajustes: Linha[];
  efeitos: Linha[];
  notas: string[];
};

function grupo(nome: string, texto: string): Grupo | undefined {
  const faces = [];
  let soma = 0;
  for (const parte of texto.split(" → ")) {
    const m = /^d(\d+) \[(\d+)\]$/.exec(parte);
    if (!m) return;
    faces.push({ d: Number(m[1]), valor: Number(m[2]) });
    soma += Number(m[2]);
  }
  return { nome, faces, soma };
}

function efeitos(r: Leitura, partes: string[]) {
  for (let i = 0; i < partes.length; i++) {
    const texto = partes[i];
    const uso = /^(Munição|Desgaste|Uso) (d\d+) \[(\d+)\]$/.exec(texto);
    const valor = /^(Dano|RD|Bloqueio|Preparada) ([+−]?\d+)$/.exec(texto);
    if (uso) {
      const estado = partes[++i] ?? "";
      r.efeitos.push([
        uso[1],
        [uso[2] + " → " + uso[3], estado].filter(Boolean).join(" · "),
      ]);
    } else if (valor) r.efeitos.push([valor[1], valor[2]]);
    else if (/^×\d+$/.test(texto)) r.efeitos.push(["Multiplicador", texto]);
    else if (texto === "2º alvo") {
      r.efeitos.push([texto, partes.slice(i + 1, i + 3).join(" · ")]);
      i += 2;
    } else if (/^(Proteção |Kit de Reparos)/.test(texto) && partes[i + 1]) {
      r.efeitos.push([texto, partes[++i]]);
    } else if (
      [
        "Esquiva",
        "Bloqueio",
        "Corpo a corpo",
        "Disparo",
        "20 natural",
      ].includes(texto) &&
      partes[i + 1]
    ) {
      r.efeitos.push([texto, partes[++i]]);
    } else r.efeitos.push(["", texto]);
  }
}

export function lerRolagem(texto: string, livre = false): Leitura {
  const partes = texto.split(" · ");
  const r: Leitura = {
    titulo: "Rolagem",
    dados: [],
    ajustes: [],
    efeitos: [],
    notas: [],
  };
  if (
    !livre &&
    partes[0] === "Sem efeito" &&
    partes[1] === "A cena ou o Pavor mudou"
  ) {
    return {
      ...r,
      titulo: "Custo não aplicado",
      notas: [
        partes[1],
        partes
          .slice(2)
          .filter((x) => !/^((Ajuste|Rerrolagem de) )?#[0-9a-f]+$/i.test(x))
          .join(" · "),
      ],
    };
  }
  if (!livre) {
    const ref = /^(Ajuste|Rerrolagem de) (#[0-9a-f]+)$/i.exec(partes[0]);
    if (ref) {
      r.tipo = ref[1] === "Ajuste" ? "Ajuste de PA" : "Rerrolagem";
      r.origem = ref[2];
      partes.shift();
    }
    if (/^#[0-9a-f]+$/i.test(partes[0])) r.codigo = partes.shift();
  }

  // O título de uma fórmula livre pode conter o mesmo separador dos dados.
  if (livre) {
    const fim = partes.at(-1);
    if (fim === "Sucesso" || fim === "Falha") {
      r.resultado = fim;
      partes.pop();
      const dt = /^DT (\d+)$/.exec(partes.at(-1) ?? "");
      if (dt) {
        r.dt = dt[1];
        partes.pop();
      }
    }
    const total = /^Total (-?\d+)$/.exec(partes.at(-1) ?? "");
    if (total && partes.length >= 3) {
      r.total = total[1];
      const formula = partes.at(-3)!;
      r.titulo = partes.slice(0, -3).join(" · ") || "Rolagem livre";
      const dados = partes.at(-2)!.split(" + ");
      dados.forEach((d, i) => {
        const g = grupo("Dado " + (i + 1), d);
        if (g) r.dados.push(g);
        else r.notas.push(d);
      });
      r.ajustes.push(["Fórmula", formula]);
      return r;
    }
    return { ...r, titulo: "Rolagem livre", notas: [texto] };
  }

  const fim = partes.findIndex((p) => /^\d+ \/ DT \d+$/.test(p));
  const desfecho = partes[fim + 1];
  if (fim > 0 && (desfecho === "Sucesso" || desfecho === "Falha")) {
    [r.total, r.dt] = partes[fim].split(" / DT ");
    r.resultado = desfecho;
    r.titulo = partes[0];
    for (const p of partes.slice(1, fim)) {
      const dados = /^(.+?) (d\d+ \[.*)$/.exec(p);
      const g = dados && grupo(dados[1], dados[2]);
      const ajuste = /^(Item|Bônus|PA) (\+\d+)$/.exec(p);
      if (g) r.dados.push(g);
      else if (ajuste) r.ajustes.push([ajuste[1], ajuste[2]]);
      else if (p === "Bazinga! −1 PA") r.ajustes.push(["Bazinga!", "−1 PA"]);
      else if (p === "20 natural" || p === "Crítico" || p === "Dupla explosão")
        r.notas.push(p);
      else if (
        p !== r.titulo &&
        !partes.slice(1, fim).some((dado) => dado.startsWith(p + " d"))
      )
        r.ajustes.push(["Teste", p]);
    }
    efeitos(r, partes.slice(fim + 2));
    return r;
  }

  const total = /^Total (\d+)$/.exec(partes[1] ?? "");
  const pausa = /^2d6 \[(\d+), (\d+)\]$/.exec(partes[1] ?? "");
  const uso = /^(Munição|Desgaste|Uso) d(\d+) \[(\d+)\]$/.exec(
    partes.at(-2) ?? "",
  );
  if (uso && partes.length >= 3) {
    r.titulo = partes.slice(0, -2).join(" · ");
    r.total = uso[3];
    r.dados.push(grupo(uso[1], "d" + uso[2] + " [" + uso[3] + "]")!);
    r.efeitos.push(["Após o uso", partes.at(-1)!]);
  } else if (total) {
    r.titulo = partes[0];
    r.total = total[1];
    for (const p of partes.slice(2)) {
      const g = p.startsWith("Pavor d")
        ? grupo("Pavor", p.slice(6))
        : grupo(r.titulo, p);
      if (g) r.dados.push(g);
      else r.notas.push(p);
    }
  } else if (pausa && partes[2]) {
    r.titulo = partes[0];
    r.total = partes[2];
    r.notas.push(...partes.slice(3));
    r.dados.push(
      grupo("1º dado", "d6 [" + pausa[1] + "]")!,
      grupo("2º dado", "d6 [" + pausa[2] + "]")!,
    );
  } else {
    // Registros de versões desconhecidas permanecem acessíveis na íntegra.
    r.notas.push(partes.join(" · ") || texto);
  }
  return r;
}
