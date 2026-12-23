// tests/demo2.js
import { buildRoute } from '../core/index.js';
import { topRoutes } from '../core/route/stats.js';

const points = [
  { id: 'A', name: 'Москва',   lat: 55.75, lng: 37.62, serviceMin: 0 },
  { id: 'B', name: 'Тверь',    lat: 56.86, lng: 35.90, serviceMin: 60 },
  { id: 'C', name: 'Новгород', lat: 58.52, lng: 31.27, serviceMin: 120 },
  { id: 'D', name: 'Псков',    lat: 57.82, lng: 28.33, serviceMin: 90 },
  { id: 'E', name: 'Смоленск', lat: 54.78, lng: 32.04, serviceMin: 60 },
];

const edge = (km, min, extra = {}) => ({
  distanceKm: km, durationMin: min,
  accidentRate: 0.2, weatherRisk: 0.1, trafficScore: 0.3,
  federal: true, unpaved: false, poorCondition: false, lat: 56,
  ...extra,
});

const edgeData = Array.from({ length: points.length }, () => Array(points.length).fill(null));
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

const safe = buildRoute(points, edgeData, { distance: 1, time: 0.05, risk: 1000 }, {
  restThresholdMin: 120,
  restThresholdKm: 200,
  restMin: 30,
});

console.log('=== БЕЗОПАСНЫЙ С ОСТАНОВКАМИ ===');
console.log('Порядок:', safe.order.map(p => p.name).join(' → '));
console.log('Итог:', safe.total);

console.log('\nПлечи:');
safe.legs.forEach(l => {
  console.log(`  ${l.from.name} → ${l.to.name}: ${l.distanceKm} км, ${l.durationMin} мин, риск ${l.risk.toFixed(2)}`);
  if (l.stops.length) {
    l.stops.forEach(s => console.log(`     ⏸ ${s.name} (${s.type}, ${s.serviceMin} мин, рейтинг ${s.rating})`));
  } else {
    console.log('     (остановки не требуются)');
  }
});

console.log('\n=== ТОП-3 ДЛЯ МОСКВЫ ===');
topRoutes('Москва').forEach(r => console.log(`  ${r.name} — ${r.count} выборов`));