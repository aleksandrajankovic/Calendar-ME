// src/components/calendar/PromoModalShell.js
// Prazan pop-up promocije (#promo-modal) — sadržaj puni calendarInteractions.js.
// Deli ga mesečni kalendar (CalendarGrid) i Praznični bazar (BazarView).
import { rowdies } from "@/app/fonts";

export default function PromoModalShell({ openHtml = null }) {
  return (
    <div
      id="promo-modal"
      role="presentation"
      className={`fixed inset-0 z-40 ${openHtml ? "" : "hidden"} bg-black/70 px-4 ${rowdies.variable}`}
      style={{ top: "var(--bz-top, 0px)", bottom: "var(--bz-cut, 0px)" }}
    >
      <div className="w-full h-full flex items-center justify-center pointer-events-none">
      <div
        id="promo-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-title"
        className="
          relative
          w-full max-w-[480px]
          max-h-[80vh]
          bg-[#05070D]
          rounded-2xl
          shadow-xl
          transform-gpu transition-all duration-200 ease-out
          flex flex-col
          p-4 sm:p-6
          pointer-events-auto
        "
      >
        <span id="promo-title" className="sr-only">Detalji promocije</span>

        <button
          id="promo-close"
          className="
            absolute right-3 top-3
            h-8 w-8
            flex items-center justify-center
            rounded-full
            text-white/70 hover:text-white
            bg-white/5 hover:bg-white/10
          "
          aria-label="Zatvori"
        >
          ✕
        </button>

        {openHtml ? (
          <div
            id="promo-content"
            className="mt-6 overflow-y-auto pr-2"
            dangerouslySetInnerHTML={{ __html: openHtml }}
          />
        ) : (
          <div id="promo-content" className="mt-6 overflow-y-auto pr-2" />
        )}
      </div>
      </div>
    </div>
  );
}
