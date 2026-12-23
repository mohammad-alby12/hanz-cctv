import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const cameras = [
  {
    name: "Shibuya Crossing",
    city: "Tokyo",
    country: "Japan",
    countryCode: "JP",
    lat: 35.6595,
    lng: 139.7004,
    category: "City / Street",
    streamType: "youtube" as const,
    streamId: "dQw4w9WgXcQ",
    streamUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    source: "YouTube Live",
    sourceUrl: "https://www.youtube.com",
  },
  {
    name: "Times Square",
    city: "New York",
    country: "United States",
    countryCode: "US",
    lat: 40.758,
    lng: -73.9855,
    category: "City / Street",
    streamType: "youtube" as const,
    streamId: "placeholder",
    streamUrl: "https://www.youtube.com/embed/placeholder",
    source: "EarthCam",
    sourceUrl: "https://www.earthcam.com",
  },
  {
    name: "Waikiki Beach",
    city: "Honolulu",
    country: "United States",
    countryCode: "US",
    lat: 21.2765,
    lng: -157.8276,
    category: "Beach / Coastal",
    streamType: "image" as const,
    streamUrl: "https://example.com/waikiki.jpg",
    source: "SkylineWebcams",
    sourceUrl: "https://www.skylinewebcams.com",
  },
];

async function main() {
  for (const camera of cameras) {
    await prisma.camera.create({ data: camera });
  }
  console.log(`Seeded ${cameras.length} cameras.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
