// core/risk/riskModel.js
// risk(edge, time) → 0..1  (0 = безопасно, 1 = очень опасно)

const clamp = (x) => Math.max(0, Math.min(1, x));

export const RISK_WEIGHTS = {
  accidents: 0.30,   // исторические ДТП
  roadQuality: 0.20, // грунтовка / плохое покрытие
  weather: 0.25,     // осадки, температура
  traffic: 0.15,     // пробки
  season: 0.10,      // зимники, север
};

export function seasonRisk(edge, time = new Date()) {
  const month = time.getMonth(); // 0..11
  const winter = month <= 1 || month >= 10; // ноябрь–февраль
  if (!winter) return 0;

  const north = (edge.lat ?? 0) > 60;
  if (north && edge.unpaved) return 0.9;
  if (north && !edge.federal) return 0.5;
  if ((edge.precipMm ?? 0) > 5 && !edge.federal) return 0.7;
  return 0.1;
}

export function riskScore(edge, time = new Date()) {
  if (!edge) return 1; // нет данных → считаем максимально опасным

  const f = {
    accidents: clamp(edge.accidentRate ?? 0),
    roadQuality: clamp((edge.unpaved ? 0.7 : 0) + (edge.poorCondition ? 0.3 : 0)),
    weather: clamp(edge.weatherRisk ?? 0),
    traffic: clamp(edge.trafficScore ?? 0),
    season: clamp(seasonRisk(edge, time)),
  };

  let r = 0;
  for (const k in RISK_WEIGHTS) r += RISK_WEIGHTS[k] * f[k];
  return clamp(r);
}