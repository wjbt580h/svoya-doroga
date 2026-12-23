// core/solver/tsp.js

// Held-Karp для N ≤ 12 (точное решение)
export function heldKarp(cost, n = cost.length) {
  if (n <= 1) return { order: [0], cost: 0 };

  const m = n - 1;              // число «нестартовых» точек
  const FULL = (1 << m) - 1;    // маска по m битам
  const dp = Array.from({ length: 1 << m }, () => new Float64Array(n).fill(Infinity));
  const parent = Array.from({ length: 1 << m }, () => new Int8Array(n).fill(-1));

  // База: из 0 в i (i = 1..n-1), бит i-1
  for (let i = 1; i < n; i++) {
    dp[1 << (i - 1)][i] = cost[0][i];
  }

  for (let mask = 1; mask <= FULL; mask++) {
    for (let last = 1; last < n; last++) {
      const bit = 1 << (last - 1);
      if (!(mask & bit)) continue;

      const prev = mask ^ bit;
      if (prev === 0) continue;

      let best = Infinity, bestK = -1;
      for (let k = 1; k < n; k++) {
        if (!(prev & (1 << (k - 1)))) continue;
        const v = dp[prev][k] + cost[k][last];
        if (v < best) { best = v; bestK = k; }
      }
      dp[mask][last] = best;
      parent[mask][last] = bestK;
    }
  }

  // Замыкаем: возврат в 0
  let best = Infinity, bestLast = -1;
  for (let i = 1; i < n; i++) {
    const v = dp[FULL][i] + cost[i][0];
    if (v < best) { best = v; bestLast = i; }
  }

  if (bestLast === -1) return { order: [0], cost: Infinity };

  // Восстановление пути
  const order = [];
  let mask = FULL, last = bestLast;
  while (last !== -1) {
    order.push(last);
    const p = parent[mask][last];
    mask ^= (1 << (last - 1));
    last = p;
  }
  order.push(0);
  order.reverse();
  return { order, cost: best };
}

// 2-opt для N > 12
export function twoOpt(cost, order) {
  const n = order.length;
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < n - 2; i++) {
      for (let j = i + 2; j < n; j++) {
        const a = order[i], b = order[i + 1];
        const c = order[j], d = order[(j + 1) % n];
        const delta = (cost[a][c] + cost[b][d]) - (cost[a][b] + cost[c][d]);
        if (delta < -1e-9) {
          let l = i + 1, r = j;
          while (l < r) { [order[l], order[r]] = [order[r], order[l]]; l++; r--; }
          improved = true;
        }
      }
    }
  }
  return order;
}

export function solveTsp(cost) {
  const n = cost.length;
  if (n <= 12) return heldKarp(cost, n);

  // nearest neighbor + 2-opt
  const order = [0];
  const used = new Set([0]);
  let cur = 0;
  while (order.length < n) {
    let best = -1, bestV = Infinity;
    for (let i = 0; i < n; i++) {
      if (used.has(i)) continue;
      if (cost[cur][i] < bestV) { bestV = cost[cur][i]; best = i; }
    }
    order.push(best);
    used.add(best);
    cur = best;
  }
  twoOpt(cost, order);
  let total = 0;
  for (let i = 0; i < n; i++) total += cost[order[i]][order[(i + 1) % n]];
  return { order, cost: total };
}