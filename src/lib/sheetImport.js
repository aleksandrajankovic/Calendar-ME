// src/lib/sheetImport.js
// Uvoz promocija iz Google Sheeta u specijalne promocije (SpecialPromotion).
//
// - Sheet se čita preko Google service accounta sa pravom SAMO ČITANJA (spreadsheets.readonly).
//   Ključ nikad nije u repou: lokalno GOOGLE_SERVICE_ACCOUNT_FILE (putanja do JSON fajla),
//   na serveru GOOGLE_SERVICE_ACCOUNT_JSON (sadržaj JSON-a, sirov ili base64).
// - Jedan red u Sheetu = jedan dan. Sheet "poseduje" dane koji su u njemu: postojeća promocija za taj dan
//   se ažurira, a ako je nema — pravi se nova. Dani u opsegu Sheeta kojih više nema u Sheetu se
//   DEAKTIVIRAJU (nikad se ne brišu).
// - Sav tekst iz Sheeta je običan tekst (HTML se escapuje), link prolazi samo https na domenu marketa,
//   slika je samo šifra maskote koja već postoji u public/maskote/ — ništa se ne preuzima sa interneta.
// - Pregled (buildImportPlan) ne menja ništa; applyImportPlan upisuje samo ako se plan poklapa sa
//   onim koji je admin video (planHash).

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import prisma from "@/lib/db";
import { MAIN_SITE_URL } from "@/lib/market";
import { sanitizeRichHtml } from "@/lib/sanitize";

const LANG = "sr";
const MASCOT_DIR = path.join(process.cwd(), "public", "maskote");
const MASCOT_URL = (code) => `/maskote/${code}.webp`;
// Ručno izabrana maskota za konkretan datum (public/maskote/dani/DD-MM.webp) — ima prednost nad automatskim izborom
const DATED_MASCOT = ({ day, month }) => {
  const name = `${String(day).padStart(2, "0")}-${String(month + 1).padStart(2, "0")}`;
  return fs.existsSync(path.join(MASCOT_DIR, "dani", `${name}.webp`)) ? `/maskote/dani/${name}.webp` : null;
};

// Maskote po temama (šifre = public/maskote/RR-KK.webp). Kad kolona "Slika" nije popunjena, uvoz bira
// maskotu po temi promocije i trudi se da se ista maskota ne ponovi u jednom uvozu.
const POOLS = {
  football: ["06-01", "01-01", "01-03", "06-03", "01-04", "06-04", "01-05", "02-05", "07-07", "09-07", "01-02", "02-06", "02-07", "06-05", "07-05", "07-06", "09-05", "09-06"],
  basketball: ["06-08", "07-09", "09-08", "01-06", "06-07", "02-08", "09-09", "01-08", "06-06", "01-07", "02-09", "06-02", "07-08"],
  trophy: ["06-09", "01-09", "07-10", "02-10", "06-10", "01-10", "09-10"],
  deposit: ["07-01", "02-01", "09-01", "07-02", "05-09", "08-09"],
  christmas: ["09-02", "02-02", "04-09", "05-06", "08-09", "07-02", "05-09", "04-06", "03-09"],
  newyear: ["07-04", "02-04", "09-04", "02-03", "07-03", "09-03"],
  casino: ["08-03", "03-05", "08-05", "04-04", "05-04", "03-03", "03-06", "08-06", "08-02", "05-02", "04-02", "03-01", "04-01", "05-01", "08-01", "03-04", "04-03", "05-03", "08-04"],
  aviator: ["03-07", "08-07", "04-05", "05-05"],
  heli: ["03-10", "08-10", "04-10", "05-10"],
  fishing: ["04-07", "08-08", "03-08", "05-07"],
  lottery: ["04-08", "05-08"],
  zeus: ["04-01", "03-01", "05-01", "08-01"],
  book: ["03-04", "05-03", "04-03", "08-04"],
  gates: ["03-02", "05-02"],
  candy: ["04-06", "05-06", "03-09"],
  king: ["03-06", "08-06"],
  fire: ["08-03"],
};

const NEW_YEAR = /nov[aeu] godin|novogodi|do[čc]ek|pono[ćc]|silvest/i;
const CHRISTMAS = /badnj|bo[žz]i[ćc]|christmas|jelk|deda mraz|santa/i;

// Redosled tema koje se probaju za datu promociju (prva tema sa slobodnom maskotom pobeđuje)
function themesFor(category, text) {
  const t = text;
  if (category === "CASINO") {
    const th = [];
    if (/aviator/i.test(t)) th.push("aviator");
    if (/heli/i.test(t)) th.push("heli");
    if (/ribolov|pecan|bass|fish/i.test(t)) th.push("fishing");
    if (/wingo|\blott?o\b|\bkeno\b|\bbingo\b/i.test(t)) th.push("lottery");
    if (/gates of christmas/i.test(t)) th.push("gates");
    if (/olymp|zeus/i.test(t)) th.push("zeus");
    if (/book|knjig/i.test(t)) th.push("book");
    if (/sweet|bonanza|candy|slatk/i.test(t)) th.push("candy");
    if (/king|kralj/i.test(t)) th.push("king");
    if (/777|hot|vatr|fruit/i.test(t)) th.push("fire");
    if (NEW_YEAR.test(t)) th.push("newyear");
    return [...th, "casino"];
  }
  if (category === "SPORT") {
    const th = [];
    if (/ko[sš]ark|evroliga|euroleague|nba|basket/i.test(t)) th.push("basketball");
    if (/finale|trofej/i.test(t)) th.push("trophy");
    return [...th, th[0] === "basketball" ? "basketball" : "football", "football"];
  }
  if (category === "GOLD") {
    if (NEW_YEAR.test(t)) return ["newyear", "christmas"];
    return ["christmas", "newyear"];
  }
  // depozit / ostalo
  if (NEW_YEAR.test(t)) return ["newyear", "deposit"];
  if (CHRISTMAS.test(t)) return ["christmas", "deposit"];
  return ["deposit", "christmas"];
}

function pickMascot(category, text, used) {
  const themes = themesFor(category, text);
  for (const th of themes) {
    const free = POOLS[th].find((c) => !used.has(c));
    if (free) return free;
  }
  return POOLS[themes[0]][0];
}

const LIMITS = { title: 120, sub: 200, desc: 1200, cta: 40 };

export function sheetConfig() {
  return {
    sheetId: process.env.PROMO_SHEET_ID || "",
    tab: process.env.PROMO_SHEET_TAB || "",
  };
}

// -------------------------
// GOOGLE (samo čitanje)
// -------------------------
function loadServiceAccount() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (raw) {
    const text = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
    return JSON.parse(text);
  }
  const file = process.env.GOOGLE_SERVICE_ACCOUNT_FILE;
  if (file) return JSON.parse(fs.readFileSync(file.replace(/^~(?=\/)/, process.env.HOME || ""), "utf8"));
  throw new Error("Google service account nije podešen (GOOGLE_SERVICE_ACCOUNT_JSON ili GOOGLE_SERVICE_ACCOUNT_FILE).");
}

let tokenCache = { token: null, exp: 0 };
async function getAccessToken() {
  if (tokenCache.token && Date.now() < tokenCache.exp - 60_000) return tokenCache.token;
  const key = loadServiceAccount();
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const unsigned = b64({ alg: "RS256", typ: "JWT" }) + "." + b64({
    iss: key.client_email,
    scope: "https://www.googleapis.com/auth/spreadsheets.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  });
  const jwt = unsigned + "." + crypto.sign("RSA-SHA256", Buffer.from(unsigned), key.private_key).toString("base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!data.access_token) throw new Error(`Google prijava nije uspela (${data.error || res.status}).`);
  tokenCache = { token: data.access_token, exp: Date.now() + (data.expires_in || 3600) * 1000 };
  return tokenCache.token;
}

export async function fetchSheetRows({ sheetId, tab }) {
  if (!sheetId || !tab) throw new Error("Sheet nije podešen (PROMO_SHEET_ID / PROMO_SHEET_TAB).");
  const token = await getAccessToken();
  const range = encodeURIComponent(`'${tab.replace(/'/g, "''")}'!A1:Z200`);
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${range}`, {
    headers: { authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 403 || res.status === 404) {
    throw new Error("Kalendar nema pristup Sheetu — proveri da je podeljen sa service account adresom (Viewer) i da tab postoji.");
  }
  if (!res.ok) throw new Error(`Čitanje Sheeta nije uspelo (${res.status}).`);
  const data = await res.json();
  return data.values || [];
}

// -------------------------
// PARSIRANJE REDOVA
// -------------------------
const norm = (s) => String(s || "").toLowerCase().replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();

const COLUMNS = {
  date: ["datum"],
  promo: ["promocija"],
  title: ["naslov"],
  sub: ["podnaslov"],
  desc: ["opis"],
  cta: ["cta", "dugme"],
  type: ["tip"],
  link: ["link"],
  image: ["slika"],
};

function columnIndex(header) {
  const h = header.map(norm);
  const out = {};
  for (const [key, names] of Object.entries(COLUMNS)) {
    out[key] = h.findIndex((x) => names.includes(x));
  }
  return out;
}

const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const clean = (s) => String(s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/\s+/g, " ").trim();

function parseDate(s) {
  const m = clean(s).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\.?$/);
  if (!m) return null;
  const day = +m[1], month = +m[2] - 1, year = +m[3];
  const d = new Date(Date.UTC(year, month, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month || d.getUTCDate() !== day) return null;
  return { year, month, day };
}

const allowedHost = (() => {
  try { return new URL(MAIN_SITE_URL).hostname.replace(/^www\./, ""); } catch { return ""; }
})();

function parseLink(raw) {
  const v = clean(raw);
  if (!v) return { link: "", warning: "nema linka — dugme neće voditi nigde" };
  let u;
  try { u = new URL(v); } catch { return { link: "", warning: `link nije ispravan („${v.slice(0, 60)}“) — preskočen` }; }
  const host = u.hostname.toLowerCase();
  if (u.protocol !== "https:") return { link: "", warning: "link mora počinjati sa https:// — preskočen" };
  if (!allowedHost || !(host === allowedHost || host.endsWith("." + allowedHost))) {
    return { link: "", warning: `link nije na ${allowedHost} — preskočen` };
  }
  return { link: u.toString() };
}

function parseCategory(type, promo) {
  const t = norm(type);
  const special = /specijal/i.test(promo || "") || t === "specijal" || t === "special";
  if (special) return { category: "GOLD" };
  if (t === "sport") return { category: "SPORT" };
  if (t === "casino" || t === "kazino") return { category: "CASINO" };
  if (t === "deposit" || t === "depozit") return { category: "ALL" };
  if (!t) return { category: "ALL", warning: "Tip nije popunjen" };
  return { category: "ALL", warning: `nepoznat Tip „${clean(type)}“` };
}

function mascotExists(code) {
  return /^\d{2}-\d{2}$/.test(code) && fs.existsSync(path.join(MASCOT_DIR, `${code}.webp`));
}

/** Redovi Sheeta → { items, errors } (items su spremni za upis; errors su preskočeni redovi). */
export function parseSheetRows(values) {
  const errors = [];
  if (!values.length) return { items: [], errors: [{ row: 1, msg: "Sheet je prazan." }], columns: {} };
  const col = columnIndex(values[0]);
  const missing = ["date", "title"].filter((k) => col[k] < 0);
  if (missing.length) {
    return { items: [], errors: [{ row: 1, msg: `Nedostaju kolone: ${missing.map((k) => COLUMNS[k][0]).join(", ")}` }], columns: col };
  }
  const cell = (r, k) => (col[k] >= 0 ? r[col[k]] ?? "" : "");

  const items = [];
  const seen = new Set();
  // Maskote izabrane u Sheetu se ne dele automatski drugim danima
  const usedMascots = new Set(
    values.slice(1).map((r) => clean(col.image >= 0 ? r[col.image] : "")).filter(mascotExists)
  );
  values.slice(1).forEach((r, i) => {
    const rowNo = i + 2;
    if (!r.some((c) => clean(c))) return; // prazan red
    const date = parseDate(cell(r, "date"));
    if (!date) return errors.push({ row: rowNo, msg: `neispravan datum „${clean(cell(r, "date"))}“ (očekuje se 15.12.2026)` });
    const key = `${date.year}-${date.month}-${date.day}`;
    if (seen.has(key)) return errors.push({ row: rowNo, msg: `datum ${clean(cell(r, "date"))} se ponavlja — preskočen` });

    const title = clean(cell(r, "title"));
    const sub = clean(cell(r, "sub"));
    const desc = clean(cell(r, "desc"));
    const cta = clean(cell(r, "cta"));
    if (!title) return errors.push({ row: rowNo, msg: "nema naslova" });
    for (const [k, v] of Object.entries({ title, sub, desc, cta })) {
      if (v.length > LIMITS[k]) return errors.push({ row: rowNo, msg: `predugačko polje (${k}: ${v.length} > ${LIMITS[k]})` });
    }
    seen.add(key);

    const warnings = [];
    const { link, warning: lw } = parseLink(cell(r, "link"));
    if (lw) warnings.push(lw);
    const { category, warning: cw } = parseCategory(cell(r, "type"), cell(r, "promo"));
    if (cw) warnings.push(cw);

    const imgCode = clean(cell(r, "image"));
    let icon;
    if (imgCode && mascotExists(imgCode)) icon = MASCOT_URL(imgCode);
    else {
      if (imgCode) warnings.push(`nepoznata slika „${imgCode}“ — stavljena podrazumevana`);
      const dated = DATED_MASCOT(date);
      if (dated) icon = dated;
      else {
        const code = pickMascot(category, `${cell(r, "promo")} ${title} ${sub} ${desc}`, usedMascots);
        usedMascots.add(code);
        icon = MASCOT_URL(code);
      }
    }

    const richHtml = sanitizeRichHtml(
      [sub && `<p><strong>${escapeHtml(sub)}</strong></p>`, desc && `<p>${escapeHtml(desc)}</p>`].filter(Boolean).join("")
    );

    items.push({
      row: rowNo,
      key,
      ...date,
      label: clean(cell(r, "date")),
      data: { title, button: cta, link, richHtml, icon, category, active: true },
      imageFromSheet: Boolean(imgCode && mascotExists(imgCode)),
      warnings,
    });
  });
  return { items, errors, columns: col };
}

// -------------------------
// PLAN (diff) I UPIS
// -------------------------
const FIELDS = ["title", "button", "link", "richHtml", "icon", "category", "active"];
const FIELD_LABEL = { title: "naslov", button: "CTA", link: "link", richHtml: "podnaslov/opis", icon: "slika", category: "tip", active: "aktivna" };

function currentValues(row) {
  const t = row.translations?.[LANG] || {};
  return {
    title: t.title ?? row.title ?? "",
    button: t.button ?? row.button ?? "",
    link: t.link ?? row.link ?? "",
    richHtml: t.richHtml ?? row.richHtml ?? null,
    icon: row.icon || "",
    category: row.category || "ALL",
    active: !!row.active,
  };
}

const dateNum = (y, m, d) => y * 10000 + m * 100 + d;

/** Pregled: šta bi uvoz uradio. Ne menja ništa. */
export async function buildImportPlan() {
  const cfg = sheetConfig();
  const values = await fetchSheetRows(cfg);
  const { items, errors } = parseSheetRows(values);

  const ops = [];
  let range = null;
  if (items.length) {
    const nums = items.map((i) => dateNum(i.year, i.month, i.day));
    range = { from: Math.min(...nums), to: Math.max(...nums) };
    const years = [...new Set(items.map((i) => i.year))];
    const existing = await prisma.specialPromotion.findMany({
      where: { year: { in: years } },
      orderBy: { id: "asc" },
    });
    const byDay = new Map();
    for (const r of existing) {
      const k = `${r.year}-${r.month}-${r.day}`;
      if (!byDay.has(k)) byDay.set(k, []);
      byDay.get(k).push(r);
    }

    for (const it of items) {
      const rows = byDay.get(it.key) || [];
      const [main, ...dupes] = rows;
      if (!main) {
        ops.push({ kind: "create", key: it.key, label: it.label, row: it.row, data: it.data, warnings: it.warnings });
      } else {
        const cur = currentValues(main);
        // Ručno stavljena slika (ne maskota) ostaje, osim ako Sheet izričito traži maskotu
        const data = { ...it.data };
        if (!it.imageFromSheet && cur.icon && !cur.icon.startsWith("/maskote/")) data.icon = cur.icon;
        const changed = FIELDS.filter((f) => (cur[f] ?? "") !== (data[f] ?? ""));
        ops.push(changed.length
          ? { kind: "update", id: main.id, key: it.key, label: it.label, row: it.row, data, changed: changed.map((f) => FIELD_LABEL[f]), warnings: it.warnings }
          : { kind: "same", id: main.id, key: it.key, label: it.label, row: it.row, warnings: it.warnings });
      }
      for (const d of dupes) {
        if (d.active) ops.push({ kind: "deactivate", id: d.id, key: it.key, label: it.label, reason: "dupla promocija za isti dan", title: currentValues(d).title });
      }
    }

    // Aktivne promocije u opsegu Sheeta za dane kojih nema u Sheetu → deaktivacija (ne brisanje)
    const inSheet = new Set(items.map((i) => i.key));
    for (const r of existing) {
      const n = dateNum(r.year, r.month, r.day);
      if (r.active && n >= range.from && n <= range.to && !inSheet.has(`${r.year}-${r.month}-${r.day}`)) {
        ops.push({ kind: "deactivate", id: r.id, key: `${r.year}-${r.month}-${r.day}`, label: `${r.day}.${r.month + 1}.${r.year}`, reason: "dan nije u Sheetu", title: currentValues(r).title });
      }
    }
  }

  const planHash = crypto.createHash("sha256").update(JSON.stringify(ops.map(({ warnings, ...o }) => o))).digest("hex").slice(0, 16);
  const summary = {
    create: ops.filter((o) => o.kind === "create").length,
    update: ops.filter((o) => o.kind === "update").length,
    same: ops.filter((o) => o.kind === "same").length,
    deactivate: ops.filter((o) => o.kind === "deactivate").length,
    errors: errors.length,
    warnings: ops.reduce((n, o) => n + (o.warnings?.length || 0), 0),
  };
  return { tab: cfg.tab, ops, errors, summary, planHash };
}

/** Upis — samo ako je plan isti kao onaj koji je admin video. */
export async function applyImportPlan(expectedHash) {
  const plan = await buildImportPlan();
  if (!expectedHash || plan.planHash !== expectedHash) {
    return { ok: false, reason: "Sheet ili baza su se promenili od pregleda — osveži pregled pa potvrdi ponovo.", plan };
  }

  const toDb = (d) => ({
    title: d.title,
    button: d.button,
    link: d.link,
    richHtml: d.richHtml,
    rich: null,
    icon: d.icon,
    category: d.category,
    active: d.active,
    translations: { [LANG]: { title: d.title, button: d.button, link: d.link, richHtml: d.richHtml, rich: null } },
  });

  const tx = [];
  for (const o of plan.ops) {
    if (o.kind === "create") {
      const [y, m, d] = o.key.split("-").map(Number);
      tx.push(prisma.specialPromotion.create({
        data: { year: y, month: m, day: d, ...toDb(o.data), buttonColor: "green", scratch: false, slot: false, flipCard: false },
      }));
    } else if (o.kind === "update") {
      tx.push(prisma.specialPromotion.update({ where: { id: o.id }, data: toDb(o.data) }));
    } else if (o.kind === "deactivate") {
      tx.push(prisma.specialPromotion.update({ where: { id: o.id }, data: { active: false } }));
    }
  }
  if (tx.length) await prisma.$transaction(tx);
  return { ok: true, applied: tx.length, summary: plan.summary };
}
