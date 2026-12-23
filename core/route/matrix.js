// core/route/matrix.js
import { riskScore } from '../risk/riskModel.js';

export function buildCostMatrix(points, edgeData, weights = { distance: 1, time: 0.05, risk: 10 }) {
  const n = points.length;
  const cost = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) { cost[i][j] = 0; continue; }
      const e = edgeData[i][j];
      const r = riskScore(e);
      cost[i][j] =
        weights.distance * (e.distanceKm ?? 0) +
        weights.time * (e.durationMin ?? 0) +
        weights.risk * r;
    }
  }
  return cost;
}