// src/components/calendar/BazarFrame.js (CLIENT COMPONENT)
"use client";

import { useEffect } from "react";
import { track } from "@/lib/calendar/track";

// Selo (iframe, isti origin) javlja porukama:
//  "bazar-track" — otvoren dan / klik na CTA u prozoru sela → analitika (admin pregled se ne broji)
//  "bazar-open"  — otvori ME pop-up za dan (calendarInteractions, događaj "mb-open-day")
export default function BazarFrame({ entries }) {
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin) return;
      const entry = entries[e.data?.i];
      if (!entry) return;
      if (e.data.type === "bazar-track" && (e.data.kind === "day_open" || e.data.kind === "cta")) {
        track(e.data.kind, { year: entry.year, month: entry.month, day: entry.day, promoType: entry.type, title: entry.title });
      } else if (e.data.type === "bazar-open") {
        window.dispatchEvent(new CustomEvent("mb-open-day", { detail: entry }));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [entries]);

  return null;
}
