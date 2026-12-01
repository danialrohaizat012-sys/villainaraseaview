import { getSession } from "@/lib/auth";
import { exportCsv, resolveRange } from "@/lib/reports";

export async function GET(req: Request) {
  if (!(await getSession())) return new Response("Unauthorized", { status: 401 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const r = await resolveRange(sp);
  const csv = await exportCsv(r.from, r.to);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tempahan_${r.from}_${r.to}.csv"`,
    },
  });
}
