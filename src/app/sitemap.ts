import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const SLUGS = ["room-a", "room-b", "villa-1", "villa-2"];

export default function sitemap(): MetadataRoute.Sitemap {
  const u = siteUrl();
  return [
    { url: `${u}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${u}/tempah`, changeFrequency: "weekly", priority: 0.8 },
    ...SLUGS.map((s) => ({ url: `${u}/bilik/${s}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
