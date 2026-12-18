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
    ctx.lineJoin = "round";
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
      ctx.strokeStyle = "#ffdb9d9c";
      ctx.lineWidth = 0.014;
      ctx.stroke();
      ctx.fillStyle = "#ffe3b3";
      for (const [ix, iy] of internos) {
        ctx.save();
        ctx.translate(ix, iy);
        ctx.rotate(Math.atan2(iy - y, ix - x));
        ctx.beginPath();
        ctx.moveTo(-0.065, 0);
        ctx.lineTo(0, -0.029);
        ctx.lineTo(0.05, 0);
        ctx.lineTo(0, 0.029);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.transform(r[0], r[1], s[0], s[1], x, y);
    ctx.scale(0.01, 0.01);
    ctx.font =
      "bold " +
      100 *
        (d === 4
          ? 0.56
          : d <= 8
            ? 0.7
            : d === 10
              ? 0.44
              : d === 12
                ? 0.5
                : 0.38) +
      "px Georgia";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = frente ? "#fff3d4" : "#ddc8aa";
    ctx.globalAlpha = Math.min(1, n[2] * 1.1);
    ctx.strokeStyle = "#210d08";
    ctx.lineWidth = 2.4;
    if (frente) ctx.strokeText(String(j + 1), 0, 3.5);
    ctx.fillText(String(j + 1), 0, 3.5);
    ctx.restore();
  }
}
