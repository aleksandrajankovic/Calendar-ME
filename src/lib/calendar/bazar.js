// src/lib/calendar/bazar.js
// Tema "Praznični bazar" (advent za ME): selo sa 32 kućice, period 15.12. – 15.01.
// Vizual je samostalna stranica u public/bazar/ (BazarView je prikazuje u iframe-u);
// dani i promocije dolaze iz istog admina kao i ostale teme (nedeljni plan + specijalni dani).

import { TIME_ZONE } from "@/lib/market";

export const BAZAR_THEME = "bazar";
export const BAZAR_DAYS = 32; // 15.12. – 15.01. (raspored kućica u selu je pravljen za tačno 32 dana)

// Tema meseca: per-month override > globalna tema
function themeOf(monthBgs, globalTheme, y, m) {
  return monthBgs[`${y}-${m}`]?.theme || globalTheme || "default";
}

/**
 * Godina u kojoj bazar počinje (15.12.) ako traženi mesec prikazuje bazar, inače null.
 * Decembar i januar prikazuju isto selo: dovoljno je da je tema "bazar" podešena na jednom od njih,
 * osim ako drugi mesec ima izričito neku drugu temu.
 */
export function resolveBazarStartYear({ monthBgs = {}, globalTheme, year, month }) {
  if (month !== 11 && month !== 0) return null;
  const startYear = month === 11 ? year : year - 1;
  const own = monthBgs[`${year}-${month}`]?.theme;
  if (own) return own === BAZAR_THEME ? startYear : null;

  const otherY = month === 11 ? year + 1 : year - 1;
  const otherM = month === 11 ? 0 : 11;
  return themeOf(monthBgs, globalTheme, otherY, otherM) === BAZAR_THEME ? startYear : null;
}

// Opis iz admina (rich text) → podnaslov (prvi red/pasus) + opis (ostalo), kao običan tekst
const ENT = { "&amp;": "&", "&nbsp;": " ", "&quot;": '"', "&#39;": "'", "&apos;": "'", "&lt;": "<", "&gt;": ">" };
function splitRich(html = "") {
  const parts = String(html)
    .replace(/<img[^>]*>/gi, "")
    .split(/<\/(?:p|h[1-6]|div|li)>|<br\s*\/?>/i)
    .map((t) => t.replace(/<[^>]*>/g, "").replace(/&[#a-z0-9]+;/gi, (e) => ENT[e.toLowerCase()] ?? e).replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (parts.length < 2) return { sub: "", desc: parts[0] || "" };
  return { sub: parts[0], desc: parts.slice(1).join(" ") };
}
const firstImage = (html) => String(html || "").match(/<img[^>]*src=["']([^"']+)["']/i)?.[1] || "";

const TIP_LABEL = { SPORT: "SPORT", CASINO: "CASINO", MISSIONS: "MISIJA", GOLD: "SPECIJAL" };

/**
 * 32 dana za selo, iz daysPayload-a decembra i januara (buildCalendarData).
 * entries: dani u payload-u za modal (isti oblik kao kod ostalih tema).
 * houses: ono što selo (iframe) vidi — bez sadržaja zaključanih dana.
 */
export function buildBazarDays({ startYear, decPayload = [], janPayload = [], adminPreview = false, now = new Date() }) {
  const entries = [
    ...decPayload.filter((d) => d.day >= 15),
    ...janPayload.filter((d) => d.day <= 15),
  ];

  const houses = entries.map((d) => {
    const visible = d.hasPromo && (!d.isLocked || adminPreview);
    return {
      d: `${String(d.day).padStart(2, "0")}.${d.month === 11 ? "12" : "01"}.`,
      has: visible,
      title: visible ? d.title || "" : "",
      ...(visible ? {
        ...splitRich(d.richHtml),
        img: d.icon || firstImage(d.richHtml) || "",
        cta: d.button || "",
        link: d.link && d.link !== "#" ? d.link : "",
      } : {}),
      tip: visible ? TIP_LABEL[d.category] || "PROMOCIJA" : "",
    };
  });

  return { startYear, today: bazarTodayIndex(startYear, now), entries, houses };
}

// Indeks današnje kućice po vremenu u Podgorici: -1 pre 15.12., 0–31 u toku, 32 posle 15.01.
export function bazarTodayIndex(startYear, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const get = (t) => Number(parts.find((p) => p.type === t)?.value);
  const diff = Math.round(
    (Date.UTC(get("year"), get("month") - 1, get("day")) - Date.UTC(startYear, 11, 15)) / 86400000
  );
  return diff < 0 ? -1 : Math.min(diff, BAZAR_DAYS);
}
