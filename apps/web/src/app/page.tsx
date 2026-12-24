"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { CameraGrid } from "@/components/CameraGrid";
import { WeatherView } from "@/components/WeatherView";
import { PlaceSearch } from "@/components/PlaceSearch";
import { api } from "@/lib/api";
import type { AppMode, Camera } from "@/lib/types";

export default function Home() {
  const [mode, setMode] = useState<AppMode>("cameras");
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loadingCameras, setLoadingCameras] = useState(true);
  const [location, setLocation] = useState<{ lat: number; lng: number; name: string } | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    api
      .listCameras()
      .then((res) => setCameras(res.cameras))
      .catch(() => setCameras([]))
      .finally(() => setLoadingCameras(false));
  }, []);

  function handleNearMe() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation({ lat: latitude, lng: longitude, name: "Your location" });
        if (mode === "cameras") {
          const res = await api.listCameras({ lat: latitude, lng: longitude });
          setCameras(res.cameras);
        }
        setLocating(false);
      },
      () => setLocating(false)
    );
  }

  return (
    <main className="relative z-10">
      <Navbar mode={mode} onModeChange={setMode} onNearMe={handleNearMe} />

      <Hero cameraCount={cameras.length} countryCount={new Set(cameras.map((c) => c.country)).size} />

      {locating && (
        <div className="relative mx-auto mb-8 h-10 w-10">
          <span className="radar-ring" />
        </div>
      )}

      {mode === "cameras" ? (
        <CameraGrid cameras={cameras} loading={loadingCameras} />
      ) : (
        <>
          <PlaceSearch onSelect={setLocation} />
          {location ? (
            <WeatherView lat={location.lat} lng={location.lng} place={location.name} />
          ) : (
            <p className="px-4 py-16 text-center text-[var(--gray-5)]">
              Type a city name to see its weather.
            </p>
          )}
        </>
      )}
    </main>
  );
}
