import { getStore } from "@netlify/blobs";

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget/i;

export default async (req) => {
  if (req.method !== "GET" && req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const store = getStore({ name: "visits", consistency: "strong" });
  const counts = (await store.get("counts", { type: "json" })) || { total: 0, unique: 0 };

  const isBot = BOTS.test(req.headers.get("user-agent") || "");
  if (req.method === "POST" && !isBot) {
    let body = {};
    try { body = await req.json(); } catch {}
    counts.total += 1;
    if (body.unique === true) counts.unique += 1;
    await store.setJSON("counts", counts);
  }

  return Response.json(counts, { headers: { "cache-control": "no-store" } });
};

export const config = { path: "/api/visit" };
