import type {
  Camera,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`API ${path} responded ${res.status}`);
  return res.json();
}

export const api = {
  listCameras: (params: Record<string, string | number | boolean> = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).map(([k, v]) => [k, String(v)])
    );
    return getJson<{ cameras: Camera[] }>(`/api/cameras?${qs.toString()}`);
  },
  currentWeather: (lat: number, lng: number) =>
    getJson<CurrentWeather>(`/api/weather/current?lat=${lat}&lng=${lng}`),
  forecast: (lat: number, lng: number, days = 7) =>
    getJson<DailyForecast>(
      `/api/weather/forecast?lat=${lat}&lng=${lng}&days=${days}`
    ),
  hourly: (lat: number, lng: number) =>
    getJson<HourlyForecast>(`/api/weather/hourly?lat=${lat}&lng=${lng}`),
  geocode: (q: string) =>
    getJson<{ results: Array<{ name: string; country: string; lat: number; lng: number }> }>(
      `/api/weather/geocode?q=${encodeURIComponent(q)}`
    ),
};
