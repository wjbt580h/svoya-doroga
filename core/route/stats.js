// core/route/stats.js
import { getItem, setItem } from '../storage.js';

// Готовые шаблоны топ-маршрутов (пока мок)
export const TOP_ROUTES_BY_CITY = {
  'Москва': [
    {
      id: 'small-golden',
      name: 'Малое Золотое кольцо',
      city: 'Москва',
      points: ['Москва', 'Сергиев Посад', 'Переславль-Залесский', 'Ростов', 'Ярославль', 'Кострома', 'Иваново', 'Суздаль', 'Владимир', 'Москва'],
      mode: 'safe',
      count: 142,
    },
    {
      id: 'big-golden',
      name: 'Большое Золотое кольцо',
      city: 'Москва',
      points: ['Москва', 'Тверь', 'Торжок', 'Вышний Волочёк', 'Валдай', 'Великий Новгород', 'Псков', 'Смоленск', 'Москва'],
      mode: 'safe',
      count: 87,
    },
  ],
};

// Записать выбор пользователя (локально)
export function trackRouteChoice(routeId, city) {
  const key = `routes:${city}`;
  const stats = getItem(key) ?? {};
  stats[routeId] = (stats[routeId] ?? 0) + 1;
  setItem(key, stats);
}

// Топ-3 для города
export function topRoutes(city, limit = 3) {
  const local = getItem(`routes:${city}`) ?? {};
  const base = TOP_ROUTES_BY_CITY[city] ?? [];

  // Объединяем локальные счётчики с базовыми
  const merged = base.map(r => ({
    ...r,
    count: (r.count ?? 0) + (local[r.id] ?? 0),
  }));

  // Добавляем локальные маршруты, которых нет в базе
  for (const [id, count] of Object.entries(local)) {
    if (!merged.find(r => r.id === id)) {
      merged.push({ id, name: 'Пользовательский маршрут', city, count });
    }
  }

  merged.sort((a, b) => b.count - a.count);
  return merged.slice(0, limit);
}