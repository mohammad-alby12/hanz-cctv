import { MapPin } from "lucide-react";
import type { Camera } from "@/lib/types";

export function CameraCard({ camera }: { camera: Camera }) {
  return (
    <a
      href={camera.sourceUrl}
      target="_blank"
      rel="noreferrer"
      className="glass glass-card glass-lift group relative block overflow-hidden"
    >
      <div className="relative aspect-video bg-[var(--gray-1)]">
        {camera.streamType === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={camera.streamUrl}
            alt={camera.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-[var(--gray-5)]">
            {camera.streamType.toUpperCase()} stream
          </div>
        )}

        <div className="glass glass-pill absolute left-3 top-3 flex items-center gap-1.5 px-2.5 py-1 text-[11px]">
          <span className="live-dot" />
          {camera.streamType === "image" ? "SNAPSHOT" : "LIVE"}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 opacity-0 transition-opacity duration-250 group-hover:opacity-100">
          <p className="text-sm font-medium">{camera.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--gray-6)]">
            <MapPin size={12} />
            {camera.city}, {camera.country}
            {camera.distanceKm !== undefined && (
              <span className="ml-1">· {camera.distanceKm.toFixed(1)} km away</span>
            )}
          </p>
          <span className="glass glass-pill mt-2 inline-block px-2 py-0.5 text-[10px] text-[var(--gray-6)]">
            {camera.category}
          </span>
          <span className="ml-2 text-[10px] text-[var(--gray-5)]">{camera.source}</span>
        </div>
      </div>
    </a>
  );
}
