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
  // prostora koji mu sajt ostavlja, deo je van ekrana (dole, ili gore kad se stranica skroluje).
  // IntersectionObserver (radi i cross-origin) kaže šta se zaista vidi — selo i pop-up stavljamo
  // u taj deo. Dve polovine (gornja/donja) da bi se primetio i skrol pri istoj vidljivoj površini.
  useEffect(() => {
    if (window.top === window.self || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const mk = (css) => {
      const el = document.createElement("div");
      el.setAttribute("aria-hidden", "true");
      el.style.cssText = `position:fixed;left:0;right:0;height:50%;pointer-events:none;visibility:hidden;${css}`;
      document.body.appendChild(el);
      return el;
    };
    const topHalf = mk("top:0");
    const botHalf = mk("bottom:0");
    const vis = { top: 0, bottom: window.innerHeight };
    let timer = 0;
    const apply = () => {
      const h = window.innerHeight;
      const cutTop = Math.max(0, vis.top);
      const cutBottom = Math.max(0, h - vis.bottom);
      const ok = h - cutTop - cutBottom > 420 && cutTop + cutBottom > 4;
      root.style.setProperty("--bz-top", ok ? `${Math.round(cutTop)}px` : "0px");
      root.style.setProperty("--bz-cut", ok ? `${Math.round(cutBottom)}px` : "0px");
    };
    const io = new IntersectionObserver(
      (entries) => {
        const h = window.innerHeight;
        for (const e of entries) {
          if (e.target === topHalf) vis.top = e.isIntersecting ? e.intersectionRect.top : h / 2;
          else vis.bottom = e.isIntersecting ? e.intersectionRect.bottom : h / 2;
        }
        clearTimeout(timer);
        timer = setTimeout(apply, 120);
      },
      { threshold: Array.from({ length: 101 }, (_, i) => i / 100) },
    );
    io.observe(topHalf);
    io.observe(botHalf);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      topHalf.remove();
      botHalf.remove();
      root.style.removeProperty("--bz-top");
      root.style.removeProperty("--bz-cut");
    };
  }, []);

  return null;
}
