const BASE = "https://api.open-meteo.com/v1";
const GEOCODE_BASE = "https://geocoding-api.open-meteo.com/v1";
const AQ_BASE = "https://air-quality-api.open-meteo.com/v1";
const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";

async function getJson(url: string) {
  const res = await fetch(url, {
    headers: { "User-Agent": "hanz-cctv/0.1 (weather proxy)" },
  });
  if (!res.ok) {
    throw new Error(`Upstream ${url} responded ${res.status}`);
  }
  return res.json();
}

export function fetchCurrentAndForecast(lat: number, lng: number, days = 7) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure,is_day,cloud_cover,uv_index",
    hourly: "temperature_2m,precipitation_probability,weather_code",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
    timezone: "auto",
    forecast_days: String(days),
  });
  return getJson(`${BASE}/forecast?${params.toString()}`);
}

export function fetchAirQuality(lat: number, lng: number) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    current: "european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide",
  });
  return getJson(`${AQ_BASE}/air-quality?${params.toString()}`);
}

export function geocode(query: string) {
  const params = new URLSearchParams({ name: query, count: "8", language: "en" });
  return getJson(`${GEOCODE_BASE}/search?${params.toString()}`);
}

export function reverseGeocode(lat: number, lng: number) {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: "jsonv2",
  });
  return getJson(`${NOMINATIM_BASE}/reverse?${params.toString()}`);
}
