"use client";

import { useEffect, useState } from "react";
import {
  Droplets,
  Wind,
  Gauge,
  Sun,
  Eye,
  CloudRain,
  RefreshCw,
  Sunrise,
} from "lucide-react";
import { api } from "@/lib/api";
import type { CurrentWeather, HourlyForecast } from "@/lib/types";

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="glass glass-card glass-lift flex flex-col gap-2 p-4">
      <div className="flex items-center gap-2 text-[var(--gray-5)]">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <span className="mono text-xl font-light">{value}</span>
    </div>
  );
}

export function WeatherView({ lat, lng, place }: { lat: number; lng: number; place: string }) {
  const [current, setCurrent] = useState<CurrentWeather | null>(null);
  const [hourly, setHourly] = useState<HourlyForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  async function load() {
    setLoading(true);
    setFailed(false);
    try {
      const [c, h] = await Promise.all([api.currentWeather(lat, lng), api.hourly(lat, lng)]);
      setCurrent(c);
      setHourly(h);
    } catch {
      setFailed(true);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);

  if (!loading && failed) {
    return (
      <p className="px-4 py-16 text-center text-[var(--gray-5)]">
        Could not load the weather.{" "}
        <button onClick={load} className="underline">
          Try again
        </button>
      </p>
    );
  }

  if (loading || !current) {
    return <div className="skeleton glass-card mx-4 h-64" />;
  }

  const { current: c } = current;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      {/* current conditions hero card */}
      <div className="glass glass-card fade-up flex flex-wrap items-center justify-between gap-6 p-8">
        <div>
          <p className="text-sm text-[var(--gray-6)]">
            {place} · {current.location.timezone}
          </p>
          <div className="mono mt-2 text-6xl font-light">
            {Math.round(c.temperature)}°
          </div>
          <p className="mt-1 text-[var(--gray-6)]">
            Feels like {Math.round(c.feelsLike)}° · {c.isDay ? "Day" : "Night"}
          </p>
        </div>
        <button
          onClick={load}
          className="glass glass-button glass-lift flex items-center gap-2 px-3 py-2 text-xs text-[var(--gray-6)]"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* metrics grid */}
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <MetricCard icon={<Droplets size={16} />} label="Humidity" value={`${c.humidity}%`} />
        <MetricCard
          icon={<Wind size={16} />}
          label="Wind"
          value={`${Math.round(c.windSpeed)} km/h`}
        />
        <MetricCard
          icon={<Gauge size={16} />}
          label="Pressure"
          value={`${Math.round(c.pressure)} hPa`}
        />
        <MetricCard icon={<Sun size={16} />} label="UV Index" value={`${c.uvIndex}`} />
        <MetricCard
          icon={<CloudRain size={16} />}
          label="Cloud cover"
          value={`${c.cloudCover}%`}
        />
        <MetricCard
          icon={<Eye size={16} />}
          label="Wind gusts"
          value={`${Math.round(c.windGusts)} km/h`}
        />
        <MetricCard
          icon={<Sunrise size={16} />}
          label="Updated"
          value={new Date(current.updatedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        />
      </div>

      {/* hourly strip */}
      {hourly && (
        <div className="glass glass-card mt-5 flex gap-4 overflow-x-auto p-4">
          {hourly.hourly.map((h) => (
            <div key={h.time} className="flex min-w-[64px] flex-col items-center gap-1">
              <span className="text-xs text-[var(--gray-5)]">
                {new Date(h.time).toLocaleTimeString([], { hour: "2-digit" })}
              </span>
              <span className="mono text-sm">{Math.round(h.temperature)}°</span>
              <span className="text-[10px] text-[var(--gray-5)]">
                {h.precipitationProbability}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
