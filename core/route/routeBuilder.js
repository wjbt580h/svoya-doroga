// core/route/routeBuilder.js
import { solveTsp } from '../solver/tsp.js';
import { buildCostMatrix } from './matrix.js';
import { riskScore } from '../risk/riskModel.js';
import { recommendStops } from './stops.js';

export function buildRoute(points, edgeData, weights, options = {}) {
  const {
    restThresholdMin = 120,
    restThresholdKm = 200,
    restMin = 30,
    poiList,
  } = options;

  const cost = buildCostMatrix(points, edgeData, weights);
  const { order, cost: total } = solveTsp(cost);

  const legs = [];
  let totalKm = 0, totalMin = 0, totalRisk = 0, totalServiceMin = 0;
  let totalRestMin = 0;

  for (let i = 0; i < order.length; i++) {
    const a = order[i];
    const b = order[(i + 1) % order.length];
    if (a === b) continue;

    const e = edgeData[a][b];
    if (!e) throw new Error(`Нет ребра ${a}→${b}`);

    const r = riskScore(e);
    const leg = {
      from: points[a], to: points[b],
      distanceKm: e.distanceKm, durationMin: e.durationMin,
      risk: r,
    };

    // Рекомендованные остановки для плеча
    const stops = recommendStops(leg, poiList, {
      maxDurationMin: restThresholdMin,
      maxDistanceKm: restThresholdKm,
      restMin,
    });
    leg.stops = stops;

    // Если нужна остановка, но POI не нашлось — всё равно добавляем «отдых»
    const needRest = leg.durationMin > restThresholdMin || leg.distanceKm > restThresholdKm;
    const restTime = needRest ? (stops.length > 0 ? stops.length * restMin : restMin) : 0;

    leg.restMin = restTime;
    totalRestMin += restTime;

    legs.push(leg);
    totalKm += e.distanceKm ?? 0;
    totalMin += e.durationMin ?? 0;
    totalRisk += r;

    // Время пребывания в точке назначения (плановой)
    totalServiceMin += points[b].serviceMin ?? 60;
  }

  return {
    order: order.map(i => points[i]),
    legs,
    total: {
      km: totalKm,
      min: totalMin + totalServiceMin + totalRestMin,
      travelMin: totalMin,
      serviceMin: totalServiceMin,
      restMin: totalRestMin,
      riskAvg: legs.length ? totalRisk / legs.length : 0,
      cost: total,
    },
  };
}