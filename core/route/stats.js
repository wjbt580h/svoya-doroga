// core/route/stats.js
import { getItem, setItem } from '../storage.js';

export const TOP_ROUTES_BY_CITY = {
  'Москва': [
    {
      id: 'small-golden',
      name: 'Малое Золотое кольцо',
      city: 'Москва',
      count: 142,
      mode: 'safe',
      points: [
        { name: 'Москва',               lat: 55.75, lng: 37.62, serviceMin: 0 },
        { name: 'Сергиев Посад',        lat: 56.31, lng: 38.13, serviceMin: 60 },
        { name: 'Переславль-Залесский', lat: 56.73, lng: 38.85, serviceMin: 90 },
        { name: 'Ростов',               lat: 57.18, lng: 39.41, serviceMin: 60 },
        { name: 'Ярославль',            lat: 57.63, lng: 39.87, serviceMin: 120 },
        { name: 'Кострома',             lat: 57.77, lng: 40.93, serviceMin: 120 },
        { name: 'Иваново',              lat: 57.00, lng: 40.97, serviceMin: 90 },
        { name: 'Суздаль',              lat: 56.42, lng: 40.45, serviceMin: 90 },
        { name: 'Владимир',             lat: 56.13, lng: 40.40, serviceMin: 90 },
      ],
    },
    {
      id: 'big-golden',
      name: 'Большое Золотое кольцо',
      city: 'Москва',
      count: 87,
      mode: 'safe',
      points: [
        { name: 'Москва',           lat: 55.75, lng: 37.62, serviceMin: 0 },
        { name: 'Тверь',            lat: 56.86, lng: 35.90, serviceMin: 60 },
        { name: 'Торжок',           lat: 57.04, lng: 34.96, serviceMin: 60 },
        { name: 'Вышний Волочёк',   lat: 57.59, lng: 34.56, serviceMin: 45 },
        { name: 'Валдай',           lat: 57.98, lng: 33.25, serviceMin: 60 },
        { name: 'Великий Новгород', lat: 58.52, lng: 31.27, serviceMin: 120 },
        { name: 'Псков',            lat: 57.82, lng: 28.33, serviceMin: 90 },
        { name: 'Смоленск',         lat: 54.78, lng: 32.04, serviceMin: 90 },
      ],
    },
  ],
};

export function trackRouteChoice(routeId, city) {
  const key = `routes:${city}`;
  const stats = getItem(key) ?? {};
  stats[routeId] = (stats[routeId] ?? 0) + 1;
  setItem(key, stats);
}

export function topRoutes(city, limit = 3) {
  const local = getItem(`routes:${city}`) ?? {};
  const base = TOP_ROUTES_BY_CITY[city] ?? [];

  const merged = base.map(r => ({
    ...r,
    count: (r.count ?? 0) + (local[r.id] ?? 0),
  }));

  for (const [id, count] of Object.entries(local)) {
    if (!merged.find(r => r.id === id)) {
      merged.push({ id, name: 'Пользовательский маршрут', city, count, points: [] });
    }
  }

  merged.sort((a, b) => b.count - a.count);
  return merged.slice(0, limit);
}