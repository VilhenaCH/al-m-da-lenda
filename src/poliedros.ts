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
  azul: boolean,
) {
  const faces = solido(d),
    alvo = faces[valor - 1];
  const a = (1 - t) ** 2 * 10,
    b = a * (azul ? -1.25 : 1.15),
    giro = a * 0.54;
  function transformar(v: V): V {
    const u = produto(v, alvo.x),
      w = produto(v, alvo.y),
      z = produto(v, alvo.n);
    const x = u * Math.cos(a) + z * Math.sin(a),
      h = z * Math.cos(a) - u * Math.sin(a);
    const y = w * Math.cos(b) - h * Math.sin(b);
    return [
      x * Math.cos(giro) - y * Math.sin(giro),
      x * Math.sin(giro) + y * Math.cos(giro),
      w * Math.sin(b) + h * Math.cos(b),
    ];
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
    const matiz = azul ? "184 30% " : "7 67% ";
    const grad = ctx.createLinearGradient(-0.45, -0.85, 0.45, 0.85);
    grad.addColorStop(0, "hsl(" + matiz + (17 + 38 * luz) + "%)");
    grad.addColorStop(1, "hsl(" + matiz + (4 + 21 * luz) + "%)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,215,158," + (0.32 + 0.55 * luz) + ")";
    ctx.lineWidth = 0.022;
    ctx.stroke();
    if (n[2] < 0.23) continue;
    const [x, y] = transformar(f.centro),
      r = transformar(f.x),
      s = transformar(f.y);
    ctx.save();
    ctx.clip();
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
    ctx.fillStyle = "#fff3d4";
    ctx.globalAlpha = Math.min(1, n[2] * 1.1);
    ctx.fillText(String(j + 1), 0, 3.5);
    ctx.restore();
  }
}
