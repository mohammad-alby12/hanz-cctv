import { cache } from "./cache.js";

const BASE = "https://api.windy.com/webcams/api/v3/webcams";

// Free-tier image URLs expire after 10 minutes, so cache for less than that.
const TTL_SECONDS = 5 * 60;

export async function fetchWindyCameras(opts: {
  lat?: number;
  lng?: number;
  limit: number;
}): Promise<ReturnType<typeof toCamera>[]> {
  const key = process.env.WINDY_API_KEY;
  if (!key) return [];

  const params = new URLSearchParams({
    include: "images,location,urls,categories",
    limit: String(Math.min(opts.limit, 50)), // Windy's page size maximum
    sortKey: "popularity",
    sortDirection: "desc",
  });
  if (opts.lat !== undefined && opts.lng !== undefined) {
    params.set("nearby", `${opts.lat.toFixed(2)},${opts.lng.toFixed(2)},250`);
  }

  const cacheKey = `windy:${params.toString()}`;
  const cached = await cache.get<ReturnType<typeof toCamera>[]>(cacheKey);
  if (cached) return cached;

  const res = await fetch(`${BASE}?${params.toString()}`, {
    headers: { "x-windy-api-key": key },
  });
  if (!res.ok) throw new Error(`Windy responded ${res.status}`);
  const raw: any = await res.json();

  const cameras = (raw.webcams ?? [])
    .filter((w: any) => w.images?.current?.preview && w.location)
    .map(toCamera);
  await cache.set(cacheKey, cameras, TTL_SECONDS);
  return cameras;
}

function toCamera(w: any) {
  return {
    id: `windy-${w.webcamId}`,
    name: w.title as string,
    city: w.location.city as string,
    country: w.location.country as string,
    countryCode: w.location.country_code as string,
    region: w.location.region as string | undefined,
    lat: w.location.latitude as number,
    lng: w.location.longitude as number,
    category: (w.categories?.[0]?.name ?? "Webcam") as string,
    streamType: "image" as const,
    streamUrl: w.images.current.preview as string,
    source: "Windy.com",
    sourceUrl: (w.urls?.detail ?? "https://www.windy.com/webcams") as string,
    isOnline: w.status === "active",
  };
}
