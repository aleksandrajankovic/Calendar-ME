// src/app/api/admin/sheet-import/route.js
// GET  → pregled uvoza iz Google Sheeta (ništa se ne menja)
// POST → upis, samo ako planHash odgovara pregledu koji je admin video
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { revalidateTag } from "next/cache";
import { getAdminFromRequest } from "@/lib/auth";
import { buildImportPlan, applyImportPlan, sheetConfig } from "@/lib/sheetImport";

// Samo oznaka Neon endpointa (bez lozinke) — da se u BO vidi na koju bazu ide upis
function dbLabel() {
  try { return new URL(process.env.DATABASE_URL).hostname.split(".")[0].replace(/-pooler$/, ""); } catch { return "?"; }
}

export async function GET(req) {
  const session = await getAdminFromRequest(req);
  if (!session) return new Response("unauthorized", { status: 401 });
  try {
    return Response.json({ ...(await buildImportPlan()), db: dbLabel() });
  } catch (err) {
    console.error("GET /api/admin/sheet-import:", err.message);
    return Response.json({ error: err.message, configured: Boolean(sheetConfig().sheetId) }, { status: 502 });
  }
}

export async function POST(req) {
  const session = await getAdminFromRequest(req);
  if (!session) return new Response("unauthorized", { status: 401 });
  const body = await req.json().catch(() => ({}));
  try {
    const result = await applyImportPlan(typeof body.planHash === "string" ? body.planHash : "");
    if (!result.ok) return Response.json({ error: result.reason, plan: result.plan }, { status: 409 });
    revalidateTag("calendar");
    console.info(`[sheet-import] admin=${session.email || session.sub || "?"} applied=${result.applied}`, result.summary);
    return Response.json(result);
  } catch (err) {
    console.error("POST /api/admin/sheet-import:", err.message);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
