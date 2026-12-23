import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { cache, TTL } from "../lib/cache.js";
import {
  fetchAirQuality,
  fetchCurrentAndForecast,
  geocode,
  reverseGeocode,
} from "../lib/openMeteo.js";

const coords = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

function locationKey(lat: number, lng: number) {
  // Round to ~1km so nearby requests share a cache entry, per the spec's
  // WeatherCache.locationKey design.
  return `${lat.toFixed(2)},${lng.toFixed(2)}`;
}

export default async function weatherRoutes(app: FastifyInstance) {
  app.get("/api/weather/current", async (req, reply) => {
    const parsed = coords.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.message });
    const { lat, lng } = parsed.data;
    const key = `weather:current:${locationKey(lat, lng)}`;

    const cached = await cache.get(key);
    if (cached) return cached;

    const raw: any = await fetchCurrentAndForecast(lat, lng, 1);
    const normalized = {
      location: { lat, lng, timezone: raw.timezone },
      current: {
        temperature: raw.current.temperature_2m,
        feelsLike: raw.current.apparent_temperature,
        humidity: raw.current.relative_humidity_2m,
        windSpeed: raw.current.wind_speed_10m,
        windDirection: raw.current.wind_direction_10m,
        windGusts: raw.current.wind_gusts_10m,
        pressure: raw.current.surface_pressure,
        cloudCover: raw.current.cloud_cover,
        uvIndex: raw.current.uv_index,
        isDay: raw.current.is_day === 1,
        weatherCode: raw.current.weather_code,
      },
      updatedAt: new Date().toISOString(),
    };
    await cache.set(key, normalized, TTL.weatherCurrent);
    return normalized;
  });

  app.get("/api/weather/forecast", async (req, reply) => {
    const parsed = coords
      .extend({ days: z.coerce.number().min(1).max(14).default(7) })
      .safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.message });
    const { lat, lng, days } = parsed.data;
    const key = `weather:forecast:${locationKey(lat, lng)}:${days}`;

    const cached = await cache.get(key);
    if (cached) return cached;

    const raw: any = await fetchCurrentAndForecast(lat, lng, days);
    const normalized = {
      daily: raw.daily.time.map((date: string, i: number) => ({
        date,
        weatherCode: raw.daily.weather_code[i],
        tempMax: raw.daily.temperature_2m_max[i],
        tempMin: raw.daily.temperature_2m_min[i],
        precipitationProbability: raw.daily.precipitation_probability_max[i],
        sunrise: raw.daily.sunrise[i],
        sunset: raw.daily.sunset[i],
      })),
    };
    await cache.set(key, normalized, TTL.weatherForecast);
    return normalized;
  });

  app.get("/api/weather/hourly", async (req, reply) => {
    const parsed = coords.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.message });
    const { lat, lng } = parsed.data;
    const raw: any = await fetchCurrentAndForecast(lat, lng, 2);
    const next24 = raw.hourly.time.slice(0, 24).map((time: string, i: number) => ({
      time,
      temperature: raw.hourly.temperature_2m[i],
      precipitationProbability: raw.hourly.precipitation_probability[i],
      weatherCode: raw.hourly.weather_code[i],
    }));
    return { hourly: next24 };
  });

  app.get("/api/weather/air-quality", async (req, reply) => {
    const parsed = coords.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.message });
    const { lat, lng } = parsed.data;
    const raw: any = await fetchAirQuality(lat, lng);
    return {
      aqi: raw.current.european_aqi,
      pm2_5: raw.current.pm2_5,
      pm10: raw.current.pm10,
      ozone: raw.current.ozone,
      no2: raw.current.nitrogen_dioxide,
    };
  });

  app.get("/api/weather/geocode", async (req, reply) => {
    const q = z.string().min(1).safeParse((req.query as any).q);
    if (!q.success) return reply.code(400).send({ error: "missing q" });
    const key = `weather:geocode:${q.data.toLowerCase()}`;

    const cached = await cache.get(key);
    if (cached) return cached;

    const raw: any = await geocode(q.data);
    const results = (raw.results ?? []).map((r: any) => ({
      name: r.name,
      region: r.admin1,
      country: r.country,
      countryCode: r.country_code,
      population: r.population,
      timezone: r.timezone,
      lat: r.latitude,
      lng: r.longitude,
    }));
    await cache.set(key, { results }, TTL.geocode);
    return { results };
  });

  app.get("/api/weather/reverse", async (req, reply) => {
    const parsed = coords.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.message });
    const { lat, lng } = parsed.data;
    const key = `weather:reverse:${locationKey(lat, lng)}`;

    const cached = await cache.get(key);
    if (cached) return cached;

    const raw: any = await reverseGeocode(lat, lng);
    const normalized = {
      name:
        raw.address?.city ?? raw.address?.town ?? raw.address?.village ?? raw.name,
      country: raw.address?.country,
      countryCode: raw.address?.country_code?.toUpperCase(),
    };
    await cache.set(key, normalized, TTL.reverseGeocode);
    return normalized;
  });
}
