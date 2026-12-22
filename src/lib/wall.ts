export type WallTargets = { m: number; t: number; d: number };

type Cell = { share: number; gaps: number };

export function justify(ratios: number[], target: number): Cell[] {
  const n = ratios.length;
  const cost = new Array<number>(n + 1).fill(Infinity);
  const from = new Array<number>(n + 1).fill(0);
  cost[0] = 0;
  for (let end = 1; end <= n; end++) {
    let sum = 0;
    for (let start = end - 1; start >= 0; start--) {
      sum += ratios[start];
      const off = (sum - target) / target;
      const next = cost[start] + (off < 0 ? off * off * 2 : off * off);
      if (next < cost[end]) {
        cost[end] = next;
        from[end] = start;
      }
      if (sum > target * 2.5) break;
    }
  }
  const cells = new Array<Cell>(n);
  for (let end = n; end > 0; end = from[end]) {
    const start = from[end];
    const total = ratios.slice(start, end).reduce((a, b) => a + b, 0);
    for (let i = start; i < end; i++)
      cells[i] = { share: ratios[i] / total, gaps: end - start - 1 };
  }
  return cells;
}
