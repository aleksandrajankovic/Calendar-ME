// src/components/calendar/BazarView.js
// Tema "Praznični bazar": selo (public/bazar/, u iframe-u) preko celog ekrana + uobičajeni
// ME pop-up promocije (grebalica, slot, flip) koji otvara klik na današnju ili prošlu kućicu.
import Link from "next/link";
import BazarFrame from "@/components/calendar/BazarFrame";
import CalendarEnhancer from "@/components/calendar/CalendarEnhancer";
import PromoModalShell from "@/components/calendar/PromoModalShell";
import AdminLogoutButton from "@/components/calendar/AdminLogoutButton";
import "@/lib/calendar/slot/slotReveal.css";

export default function BazarView({ bazar, isAdmin, lang, confetti, openDay = null }) {
  const { startYear, today, entries, houses, logo = null, hideCountdown = false } = bazar;

  return (
    <main className="fixed inset-0 bg-[#0B1733]" style={{ top: "var(--bz-top, 0px)", bottom: "var(--bz-cut, 0px)" }}>
      <h1 className="sr-only">Praznični bazar – Meridianbet kalendar promocija</h1>

      {/* Podaci za selo — iframe ih čita sinhrono iz roditelja (isti origin) pre prvog crtanja */}
      <script
        id="bazar-data"
        type="application/json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ y: startYear, today, admin: !!isAdmin, logo, hideCd: hideCountdown, days: houses }).replace(/</g, "\\u003c"),
        }}
      />
      <iframe
        src="/bazar/index.html"
        title="Praznični bazar"
        allow="autoplay"
        className="absolute inset-0 w-full h-full border-0 block"
      />
      <BazarFrame entries={entries.map(({ year, month, day, type, title, isLocked }) => ({ year, month, day, type, title: isLocked && !isAdmin ? "" : title }))} />

      {isAdmin && (
        <div className="fixed left-2 bottom-2 z-30 inline-flex items-center gap-2 rounded bg-amber-500/90 text-black px-3 py-1 text-xs font-semibold">
          <span>Admin preview — sve kućice su otključane</span>
          <Link href="/admin" className="underline">Dashboard</Link>
          <AdminLogoutButton />
        </div>
      )}

      <section id="calendar-root" className={isAdmin ? "admin-preview" : ""}>
        <PromoModalShell />
        <script
          id="calendar-data"
          type="application/json"
          dangerouslySetInnerHTML={{
            // "<" → <: tekst iz admina sa "</script>" ne sme da zatvori tag (XSS)
            __html: JSON.stringify({
              days: entries,
              adminPreview: isAdmin,
              year: startYear,
              month: 11,
              lang,
              theme: "bazar",
              confetti,
            }).replace(/</g, "\\u003c"),
          }}
        />
        <CalendarEnhancer adminPreview={isAdmin} lang={lang} openDay={openDay} />
      </section>
    </main>
  );
}
