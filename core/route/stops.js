// core/route/stops.js

export const POI_LIST = [
  { id: 'p1', name: 'Заправка Лукойл', type: 'fuel', lat: 56.86, lng: 35.90, rating: 4.5 },
  { id: 'p2', name: 'Кафе Дорожное',   type: 'food', lat: 56.86, lng: 35.90, rating: 4.2 },
  { id: 'p3', name: 'Зона отдыха №1',  type: 'rest', lat: 57.82, lng: 28.33, rating: 4.8 },
  { id: 'p4', name: 'Заправка ТНК',    type: 'fuel', lat: 54.78, lng: 32.04, rating: 4.0 },
  { id: 'p5', name: 'Кафе У озера',    type: 'food', lat: 58.52, lng: 31.27, rating: 4.7 },
];

const DEFAULT_SERVICE_BY_TYPE = {
  fuel: 15,
  food: 40,
  rest: 25,
  hotel: 480,
};

const SHORT_STOP_EXCLUDE = new Set(['hotel']);

function isNearRoute(poi, from, to) {
  const minLat = Math.min(from.lat, to.lat) - 0.5;
  const maxLat = Math.max(from.lat, to.lat) + 0.5;
  const minLng = Math.min(from.lng, to.lng) - 0.5;
  const maxLng = Math.max(from.lng, to.lng) + 0.5;
  return poi.lat >= minLat && poi.lat <= maxLat &&
         poi.lng >= minLng && poi.lng <= maxLng;
}

function scoreStop(poi, leg) {
  const midLat = (leg.from.lat + leg.to.lat) / 2;
  const midLng = (leg.from.lng + leg.to.lng) / 2;
  const dist = Math.hypot(poi.lat - midLat, poi.lng - midLng);
  return (poi.rating ?? 0) - dist * 0.1;
}

export function recommendStops(leg, poiList = POI_LIST, options = {}) {
  const {
    maxDurationMin = 120,
    maxDistanceKm = 200,
    topN = 1, // по умолчанию — одна остановка на плечо
  } = options;

  const needStop = (leg.durationMin ?? 0) > maxDurationMin ||
                   (leg.distanceKm ?? 0) > maxDistanceKm;
  if (!needStop) return [];

  const candidates = poiList
    .filter(p => !SHORT_STOP_EXCLUDE.has(p.type))
    .filter(p => isNearRoute(p, leg.from, leg.to));

  candidates.sort((a, b) => scoreStop(b, leg) - scoreStop(a, leg));

  return candidates.slice(0, topN).map(p => ({
    ...p,
    type: 'recommended',
    serviceMin: DEFAULT_SERVICE_BY_TYPE[p.type] ?? 30,
  }));
}