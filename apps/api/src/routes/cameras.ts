import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { fetchWindyCameras } from "../lib/windy.js";

const listQuery = z.object({
  category: z.string().optional(),
  country: z.string().optional(),
  onlineOnly: z.coerce.boolean().optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  limit: z.coerce.number().min(1).max(200).default(60),
});

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) *
      Math.cos((bLat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(h));
}

export default async function cameraRoutes(app: FastifyInstance) {
  app.get("/api/cameras", async (req, reply) => {
    const parsed = listQuery.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.message });
    const { category, country, onlineOnly, lat, lng, limit } = parsed.data;

    const stored = await prisma.camera.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(country ? { country } : {}),
        ...(onlineOnly ? { isOnline: true } : {}),
      },
      take: limit,
      orderBy: { addedAt: "desc" },
    });

    // A Windy outage must not hide the cameras stored in our own database.
    const windy = await fetchWindyCameras({ lat, lng, limit }).catch((err) => {
      req.log.warn(err, "Windy webcams unavailable");
      return [];
    });
    const cameras = [
      ...stored,
      ...windy.filter(
        (c) =>
          (!category || c.category === category) &&
          (!country || c.country === country) &&
          (!onlineOnly || c.isOnline)
      ),
    ].slice(0, limit);

    const withDistance =
      lat !== undefined && lng !== undefined
        ? cameras
            .map((c) => ({ ...c, distanceKm: haversineKm(lat, lng, c.lat, c.lng) }))
            .sort((a, b) => a.distanceKm - b.distanceKm)
        : cameras;

    return { cameras: withDistance };
  });

  app.post("/api/report", async (req, reply) => {
    const body = z
      .object({ cameraId: z.string(), reason: z.string().min(1) })
      .safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.message });

    const report = await prisma.report.create({ data: body.data });

    const reportCount = await prisma.report.count({
      where: { cameraId: body.data.cameraId, resolved: false },
    });
    if (reportCount >= 3) {
      await prisma.camera.update({
        where: { id: body.data.cameraId },
        data: { isOnline: false },
      });
    }
    return reply.code(201).send({ report });
  });
}
