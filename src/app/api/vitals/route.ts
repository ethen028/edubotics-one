import { z } from "zod";
import { getApiUser } from "@/lib/auth";
import { allowRequest } from "@/lib/rate-limit";
import { recordVital } from "@/lib/telemetry";

const readings = z.object({
  path: z.string().max(300),
  metrics: z.array(z.object({ name: z.string().max(8), value: z.number().finite().nonnegative() })).min(1).max(8),
});

/**
 * Web Vitals from staff browsers (src/components/web-vitals.tsx), shown in Admin > Health. Signed-in staff only, a
 * small body, and only the metric, its value and the menu section are kept (src/lib/telemetry.ts). Unknown metric
 * names and impossible values are dropped.
 */
export async function POST(request: Request) {
  const access = await getApiUser();
  if (access.error) return access.error;
  if (!(await allowRequest("web-vitals", access.user.id, 60, 900000))) return new Response("Too many requests", { status: 429 });
  const text = await request.text();
  if (text.length > 1000) return new Response("Request body is too large", { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response("Expected JSON", { status: 400 });
  }
  const parsed = readings.safeParse(body);
  if (!parsed.success) return new Response("Not a page speed measurement", { status: 400 });
  for (const m of parsed.data.metrics) recordVital(m.name, m.value, parsed.data.path);
  return new Response(null, { status: 204 });
}
