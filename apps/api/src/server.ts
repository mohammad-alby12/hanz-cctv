import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";

import healthRoutes from "./routes/health.js";
import weatherRoutes from "./routes/weather.js";
import cameraRoutes from "./routes/cameras.js";

const app = Fastify({
  logger: {
    transport:
      process.env.NODE_ENV === "production" ? undefined : { target: "pino-pretty" },
  },
});

await app.register(helmet);
await app.register(cors, {
  origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
});
await app.register(rateLimit, {
  max: 120,
  timeWindow: "1 minute",
});

await app.register(healthRoutes);
await app.register(weatherRoutes);
await app.register(cameraRoutes);

const port = Number(process.env.PORT ?? 4000);
app
  .listen({ port, host: "0.0.0.0" })
  .then(() => app.log.info(`hanz-cctv-api listening on ${port}`))
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
