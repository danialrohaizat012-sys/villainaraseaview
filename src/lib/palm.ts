/**
 * Jana laluan SVG daun palma (gaya line-art poster). Deterministik — sama di server & klien.
 * Batang = lengkung kuadratik; anak daun = lengkung yang mengecil ke hujung.
 */
export function palmFrondPaths(opts: { leaves?: number; length?: number; bend?: number } = {}) {
  const { leaves = 22, length = 300, bend = 70 } = opts;
  const P0 = [0, 0], P1 = [length * 0.45, -bend], P2 = [length, -bend * 0.35];
  const at = (t: number) => [
    (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0],
    (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1],
  ];
  const tan = (t: number) => {
    const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
    const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l];
  };
  const r = (n: number) => Math.round(n * 10) / 10;
  const stem = `M${P0} Q${P1} ${P2}`;
  const leafs: string[] = [];
  for (let i = 1; i <= leaves; i++) {
    const t = 0.08 + (i / leaves) * 0.9;
    const [x, y] = at(t);
    const [tx, ty] = tan(t);
    const len = length * 0.42 * Math.sin(Math.PI * (0.18 + t * 0.78));
    for (const side of [1, -1]) {
      // arah anak daun: condong ke hujung batang
      const nx = -ty * side, ny = tx * side;
      const dx = nx * 0.85 + tx * 0.55, dy = ny * 0.85 + ty * 0.55;
      const ex = x + dx * len, ey = y + dy * len + (side === 1 ? len * 0.18 : len * 0.1);
      const cx = x + (dx * 0.5 + tx * 0.2) * len, cy = y + (dy * 0.5 + ty * 0.2) * len - len * 0.12;
      leafs.push(`M${r(x)},${r(y)} Q${r(cx)},${r(cy)} ${r(ex)},${r(ey)}`);
    }
  }
  return { stem, leaves: leafs.join(" "), viewBox: `${-length * 0.35} ${-length * 0.75} ${length * 1.6} ${length * 1.25}` };
}
