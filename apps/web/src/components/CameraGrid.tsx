import type { Camera } from "@/lib/types";
import { CameraCard } from "./CameraCard";

export function CameraGrid({ cameras, loading }: { cameras: Camera[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-5 px-4 pb-16">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton glass-card aspect-video" />
        ))}
      </div>
    );
  }

  if (cameras.length === 0) {
    return (
      <div className="px-4 py-24 text-center text-[var(--gray-5)]">
        No cameras found in this area — try a different city or filter.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-5 px-4 pb-16">
      {cameras.map((camera, i) => (
        <div key={camera.id} className="fade-up" style={{ animationDelay: `${i * 60}ms` }}>
          <CameraCard camera={camera} />
        </div>
      ))}
    </div>
  );
}
