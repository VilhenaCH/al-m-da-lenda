type V = [number, number, number];
const produto = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vezes = (a: V, t: number) => a.map((x) => x * t) as V;
const unit = (a: V) => vezes(a, 1 / Math.hypot(...a));
const menos = (a: V, b: V) => a.map((x, i) => x - b[i]) as V;
const cruz = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
type Face = { n: V; centro: V; vertices: V[]; x: V; y: V };
function casco(p: V[]) {
  const faces: Face[] = [];
  for (let i = 0; i < p.length; i++)
    for (let j = i + 1; j < p.length; j++)
      for (let k = j + 1; k < p.length; k++) {
        let n = unit(cruz(menos(p[j], p[i]), menos(p[k], p[i])));
        if (produto(p[i], n) < 0) n = vezes(n, -1);
        const d = produto(n, p[i]);
        if (
          !Number.isFinite(d) ||
          p.some((v) => produto(n, v) > d + 0.0001) ||
          faces.some((f) => produto(f.n, n) > 0.99999)
        )
          continue;
        const vertices = p.filter((v) => Math.abs(produto(n, v) - d) < 0.0001);
        const centro = vezes(
          vertices.reduce((a, b) => menos(a, vezes(b, -1))),
          1 / vertices.length,
        );
        const y = unit(menos(centro, vertices[0])),
          x = cruz(y, n);
        const ang = (v: V) =>
          Math.atan2(
            produto(menos(v, centro), y),
            produto(menos(v, centro), x),
          );
        vertices.sort((a, b) => ang(a) - ang(b));
        faces.push({ n, centro, vertices, x, y });
      }
  return faces;
}
function pontos(d: number): V[] {
  const s = [-1, 1],
    a = (1 + Math.sqrt(5)) / 2;
  if (d === 4 || d === 6)
    return s.flatMap((x) =>
      s.flatMap((y) =>
        s.filter((z) => d === 6 || x * y * z === 1).map((z) => unit([x, y, z])),
      ),
    );
  if (d === 8)
    return s.flatMap(
      (x) =>
        [
          [x, 0, 0],
          [0, x, 0],
          [0, 0, x],
        ] as V[],
    );
  if (d === 20)
    return s.flatMap((x) =>
      s.flatMap((y) => [
        unit([0, x, y * a]),
        unit([x, y * a, 0]),
        unit([y * a, 0, x]),
      ]),
    );
  if (d === 12) return casco(pontos(20)).map((f) => f.n);
  // O d10 é o dual de um antiprisma pentagonal.
  const base: V[] = Array.from({ length: 10 }, (_, i) => [
    Math.cos((i * Math.PI) / 5),
    Math.sin((i * Math.PI) / 5),
    i % 2 ? 0.59 : -0.59,
  ]);
  return casco(base).map((f) => vezes(f.n, 0.59 / produto(f.n, f.centro)));
}
const cache = new Map<number, Face[]>();
export function solido(d: number) {
  if (!cache.has(d)) cache.set(d, casco(pontos(d)));
  return cache.get(d)!;
}
// Numerais recortados na face. A mesma matriz é usada na cápsula e no escudo.
const algarismos = [
  "M1 2L8 0 11 3 10 15 2 16 0 13ZM4 4L3 13 7 12 8 3Z",
  "M0 5L7 0 9 0 8 15 4 16 5 5 0 8Z",
  "M0 1L9 0 11 2 10 7 4 13 11 12 10 16 0 16 0 12 7 5 7 3 1 5Z",
  "M0 1L11 0 10 6 8 8 11 10 10 15 0 16 1 13 7 12 7 10 3 9 3 7 7 6 8 3 0 5Z",
  "M3 0L7 0 3 9 7 9 8 5 11 4 10 16 6 16 7 12 0 13 0 9Z",
  "M1 1L11 0 10 4 4 4 4 7 10 6 11 13 8 16 0 16 1 13 7 12 7 9 0 10Z",
  "M10 0L9 3 5 4 4 7 10 6 11 14 8 16 1 16 0 10 2 3ZM4 10L4 13 8 13 7 9Z",
  "M0 1L11 0 10 4 5 16 1 16 7 4 0 5Z",
  "M1 1L10 0 11 6 9 8 11 10 10 15 1 16 0 10 2 8 0 6ZM4 4V7L7 6 8 3ZM4 10L3 13 7 13 7 10Z",
  "M1 1L10 0 11 6 9 14 1 16 2 13 6 12 7 9 1 10 0 4ZM4 4L4 7 7 6 7 3Z",
];
let glifos: Path2D[] | undefined;
function gravar(
  ctx: CanvasRenderingContext2D,
  valor: number,
  altura: number,
  frente: boolean,
) {
  glifos ??= algarismos.map((d) => new Path2D(d));
  const texto = String(valor);
  ctx.scale(altura / 16, altura / 16);
  ctx.translate(texto.length === 1 ? -5.5 : -12, -8);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "#170c08";
  for (const digito of texto) {
    const marca = glifos[+digito];
    if (frente) ctx.stroke(marca);
    ctx.fill(marca, "evenodd");
    ctx.translate(13, 0);
  }
}
export function desenhar(
  ctx: CanvasRenderingContext2D,
  d: number,
  valor: number,
  t: number,
  grafite: boolean,
) {
  const faces = solido(d),
    alvo = faces[valor - 1];
  const aceleracao = (1 - t) ** 2 * 10;
  const a = aceleracao + (grafite ? -0.17 : 0.17),
    b = aceleracao * (grafite ? -1.25 : 1.15) + 0.15,
    giro = aceleracao * 0.54;
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    cg = Math.cos(giro),
    sg = Math.sin(giro);
  function transformar(v: V): V {
    const u = produto(v, alvo.x),
      w = produto(v, alvo.y),
      z = produto(v, alvo.n);
    const x = u * ca + z * sa,
      h = z * ca - u * sa,
      y = w * cb - h * sb;
    return [x * cg - y * sg, x * sg + y * cg, w * sb + h * cb];
  }
  for (let j = 0; j < faces.length; j++) {
    const f = faces[j],
      n = transformar(f.n);
    if (n[2] <= 0) continue;
    const luz = Math.max(0, produto(n, [-0.42, -0.55, 0.74]));
    ctx.beginPath();
    for (const p of f.vertices) {
      const [x, y] = transformar(p);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const frente = j === valor - 1 && t > 0.72;
    const grad = ctx.createLinearGradient(-0.42, -0.88, 0.38, 0.82);
    const tono = grafite ? "32 9% " : "4 72% ";
    grad.addColorStop(
      0,
      "hsl(" + tono + (10 + (grafite ? 39 : 58) * luz) + "%)",
    );
    grad.addColorStop(
      0.4,
      "hsl(" + tono + (6 + (grafite ? 19 : 33) * luz) + "%)",
    );
    grad.addColorStop(1, "hsl(" + tono + (3 + (grafite ? 6 : 10) * luz) + "%)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(240,191,139," + (0.38 + 0.56 * luz) + ")";
    ctx.lineJoin = "bevel";
    ctx.lineWidth = 0.026;
    ctx.stroke();
    if (n[2] < 0.23) continue;
    const [x, y] = transformar(f.centro),
      r = transformar(f.x),
      s = transformar(f.y);
    ctx.save();
    ctx.clip();
    if (frente) {
      const internos = f.vertices.map((p) => {
        const [px, py] = transformar(p);
        return [x + (px - x) * 0.82, y + (py - y) * 0.82];
      });
      ctx.beginPath();
      for (const [ix, iy] of internos) ctx.lineTo(ix, iy);
      ctx.closePath();
      ctx.strokeStyle = "#ffd58da6";
      ctx.lineWidth = 0.014;
      ctx.stroke();
      // Três incisões na aresta superior, sempre longe do numeral.
      const [ax, ay] = internos.reduce((a, b) => (a[1] < b[1] ? a : b));
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(Math.atan2(y - ay, x - ax) - Math.PI / 2);
      ctx.fillStyle = "#ffc361";
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 0.045 - 0.005, -0.06);
        ctx.lineTo(i * 0.045 + 0.023, -0.06);
        ctx.lineTo(i * 0.045 - 0.016, i === 0 ? 0.086 : 0.05);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.transform(r[0], r[1], s[0], s[1], x, y);
    ctx.fillStyle = frente ? "#fff0c3" : "#dfb689";
    ctx.globalAlpha = Math.min(1, n[2] * 1.1);
    gravar(
      ctx,
      j + 1,
      d === 4
        ? 0.43
        : d === 6
          ? 0.54
          : d === 8
            ? 0.49
            : d === 10
              ? 0.31
              : d === 12
                ? 0.36
                : 0.265,
      frente,
    );
    ctx.restore();
  }
}
