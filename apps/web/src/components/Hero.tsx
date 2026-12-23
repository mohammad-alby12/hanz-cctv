export function Hero({
  cameraCount,
  countryCount,
}: {
  cameraCount: number;
  countryCount: number;
}) {
  return (
    <section className="fade-up mx-auto max-w-3xl px-4 pb-10 pt-40 text-center">
      <h1 className="mono text-4xl tracking-[0.2em] sm:text-5xl">HANZ CCTV</h1>
      <p className="mt-4 text-[var(--gray-6)]">
        Real-time global public camera network &amp; weather intelligence
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {[
          `${cameraCount.toLocaleString()} cameras online`,
          `${countryCount} countries`,
          "Weather stations active worldwide",
          `Live since ${new Date().toISOString().slice(0, 10)}`,
        ].map((label) => (
          <span key={label} className="glass glass-pill px-4 py-1.5 text-xs text-[var(--gray-6)]">
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}
