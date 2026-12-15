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

  // Ugrađen kroz iframe (npr. meridianbet.me/sr/promo-calendar): ako je naš iframe viši od
  // prostora koji mu sajt ostavlja, donji deo je ispod ivice ekrana. IntersectionObserver
  // (radi i cross-origin) kaže koliko se zaista vidi — selo i pop-up skupljamo na to.
  useEffect(() => {
    if (window.top === window.self || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const probe = document.createElement("div");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:fixed;inset:0;pointer-events:none;visibility:hidden";
    document.body.appendChild(probe);
    const io = new IntersectionObserver(
      ([e]) => {
        const h = window.innerHeight;
        const visBottom = e.isIntersecting ? e.intersectionRect.bottom : h;
        const cut = h - visBottom;
        // samo dno odsečeno, a ostaje dovoljno mesta za selo
        root.style.setProperty("--bz-cut", cut > 4 && visBottom > 420 ? `${Math.round(cut)}px` : "0px");
      },
      { threshold: Array.from({ length: 101 }, (_, i) => i / 100) },
    );
    io.observe(probe);
    return () => { io.disconnect(); probe.remove(); root.style.removeProperty("--bz-cut"); };
  }, []);

  return null;
}
