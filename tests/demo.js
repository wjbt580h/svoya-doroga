// tests/demo.js
import { buildRoute } from '../core/index.js';

const points = [
  { id: 'A', name: 'Москва',   lat: 55.75, lng: 37.62 },
  { id: 'B', name: 'Тверь',    lat: 56.86, lng: 35.90 },
  { id: 'C', name: 'Новгород', lat: 58.52, lng: 31.27 },
  { id: 'D', name: 'Псков',    lat: 57.82, lng: 28.33 },
  { id: 'E', name: 'Смоленск', lat: 54.78, lng: 32.04 },
];

// Фабрика ребра: distanceKm, durationMin + факторы риска
const edge = (km, min, extra = {}) => ({
  distanceKm: km,
  durationMin: min,
  accidentRate: 0.2,
  weatherRisk: 0.1,
  trafficScore: 0.3,
  federal: true,
  unpaved: false,
  poorCondition: false,
  lat: 56,
  ...extra,
});

// Матрица рёбер, изначально пустая
const edgeData = Array.from({ length: points.length }, () =>
  Array(points.length).fill(null)
);

// Все пары точек с параметрами
const pairs = [
  [0, 1, 180, 130],
  [0, 2, 530, 380, { poorCondition: true, accidentRate: 0.6 }],
  [0, 3, 730, 520],
  [0, 4, 400, 300],
  [1, 2, 360, 260, { unpaved: true, weatherRisk: 0.7, accidentRate: 0.8 }],
  [1, 3, 520, 400],
  [1, 4, 420, 320],
  [2, 3, 200, 160],
  [2, 4, 560, 430],
  [3, 4, 350, 280],
];

for (const [i, j, km, min, extra] of pairs) {
  const e = edge(km, min, extra);
  edgeData[i][j] = e;
  edgeData[j][i] = { ...e };
}

// Сценарий «быстрый»: риск почти не влияет
const fast = buildRoute(points, edgeData, { distance: 1, time: 0.05, risk: 1 });

// Сценарий «безопасный»: риск доминирует
const safe = buildRoute(points, edgeData, { distance: 1, time: 0.05, risk: 1000 });

const fmt = (r) => ({
  order: r.order.map(p => p.name).join(' → '),
  km: Math.round(r.total.km),
  min: Math.round(r.total.min),
  riskAvg: +r.total.riskAvg.toFixed(3),
  cost: +r.total.cost.toFixed(1),
});

console.log('=== БЫСТРЫЙ (риск почти не учитывается) ===');
console.log(fmt(fast));

console.log('\n=== БЕЗОПАСНЫЙ (риск доминирует) ===');
console.log(fmt(safe));

console.log('\nПлечи безопасного маршрута:');
safe.legs.forEach(l =>
  console.log(
    `  ${l.from.name} → ${l.to.name}: ${l.distanceKm} км, риск ${l.risk.toFixed(2)}`
  )
);