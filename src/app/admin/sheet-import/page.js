"use client";

// Uvoz promocija iz Google Sheeta: prvo pregled (ništa se ne menja), pa potvrda.
import { useCallback, useEffect, useState } from "react";
import AdminTableCard from "../components/AdminTableCard";
import Button from "../components/ui/Button";

const KIND = {
  create: { label: "Nova", cls: "bg-green-100 text-green-800" },
  update: { label: "Izmena", cls: "bg-amber-100 text-amber-800" },
  same: { label: "Bez promene", cls: "bg-neutral-100 text-neutral-500" },
  deactivate: { label: "Deaktivacija", cls: "bg-red-100 text-red-700" },
};

const TYPE_LABEL = { SPORT: "Sport", CASINO: "Casino", ALL: "Depozit", GOLD: "Specijal" };

export default function SheetImportPage() {
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [done, setDone] = useState("");
  const [showSame, setShowSame] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/admin/sheet-import", { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Pregled nije uspeo.");
      setPlan(d);
    } catch (e) {
      setPlan(null);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- prvo učitavanje pregleda
    load();
  }, [load]);

  async function apply() {
    if (!plan) return;
    setApplying(true);
    setError("");
    setDone("");
    try {
      const r = await fetch("/api/admin/sheet-import", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ planHash: plan.planHash }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Uvoz nije uspeo.");
      setDone(`Uvezeno: ${d.summary.create} novih, ${d.summary.update} izmenjenih, ${d.summary.deactivate} deaktiviranih.`);
      await load();
    } catch (e) {
      setError(e.message);
      await load();
    } finally {
      setApplying(false);
    }
  }

  const s = plan?.summary;
  const changes = s ? s.create + s.update + s.deactivate : 0;
  const ops = (plan?.ops || []).filter((o) => showSame || o.kind !== "same");

  return (
    <div className="flex flex-col gap-5 max-w-[1100px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Uvoz iz Google Sheeta</h1>
          <p className="text-sm text-neutral-600">
            Prvo se prikaže pregled — ništa se ne menja dok ne klikneš „Potvrdi uvoz“.
            {plan?.tab && <> Tab: <b>{plan.tab}</b>.</>}
            {plan?.db && <> Baza: <code className="rounded bg-neutral-200 px-1">{plan.db}</code></>}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={load} disabled={loading || applying}>
            {loading ? "Učitavam…" : "Osveži pregled"}
          </Button>
          <Button onClick={apply} disabled={loading || applying || !plan || changes === 0}>
            {applying ? "Uvozim…" : changes ? `Potvrdi uvoz (${changes})` : "Nema izmena"}
          </Button>
        </div>
      </div>

      {error && <div className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}
      {done && <div className="rounded-md border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">{done}</div>}

      {s && (
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-green-100 px-3 py-1 text-green-800">Nove: {s.create}</span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">Izmene: {s.update}</span>
          <span className="rounded-full bg-red-100 px-3 py-1 text-red-700">Deaktivacije: {s.deactivate}</span>
          <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-600">Bez promene: {s.same}</span>
          {s.warnings > 0 && <span className="rounded-full bg-yellow-100 px-3 py-1 text-yellow-800">Upozorenja: {s.warnings}</span>}
          {s.errors > 0 && <span className="rounded-full bg-red-600 px-3 py-1 text-white">Preskočeni redovi: {s.errors}</span>}
          <label className="ml-auto flex items-center gap-2 text-neutral-600">
            <input type="checkbox" checked={showSame} onChange={(e) => setShowSame(e.target.checked)} />
            prikaži i dane bez promene
          </label>
        </div>
      )}

      {plan?.errors?.length > 0 && (
        <AdminTableCard title="Preskočeni redovi (greška u Sheetu)">
          <ul className="divide-y divide-neutral-100 text-sm">
            {plan.errors.map((e, i) => (
              <li key={i} className="px-4 py-2"><b>Red {e.row}:</b> {e.msg}</li>
            ))}
          </ul>
        </AdminTableCard>
      )}

      {plan && (
        <AdminTableCard
          title="Pregled"
          columns={[
            { label: "Datum", width: "110px" },
            { label: "Akcija", width: "120px" },
            { label: "Slika", width: "56px" },
            { label: "Sadržaj" },
          ]}
        >
          {ops.length === 0 && <div className="px-4 py-6 text-sm text-neutral-500">Nema izmena — kalendar je već usklađen sa Sheetom.</div>}
          {ops.map((o, i) => (
            <div key={`${o.kind}-${o.key}-${o.id || i}`} className="grid items-start gap-3 border-t border-neutral-100 px-4 py-2.5 text-sm"
              style={{ gridTemplateColumns: "110px 120px 56px 1fr" }}>
              <div className="font-medium">{o.label}</div>
              <div><span className={`rounded px-2 py-0.5 text-xs font-semibold ${KIND[o.kind].cls}`}>{KIND[o.kind].label}</span></div>
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {o.data?.icon && <img src={o.data.icon} alt="" className="h-12 w-12 object-contain" />}
              </div>
              <div className="min-w-0">
                {o.kind === "deactivate" ? (
                  <div className="text-neutral-700">„{o.title}“ — <i>{o.reason}</i></div>
                ) : o.data ? (
                  <>
                    <div className="font-semibold">{o.data.title}</div>
                    <div className="truncate text-neutral-600" title={o.data.richHtml?.replace(/<[^>]+>/g, " ")}>
                      {o.data.richHtml?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()}
                    </div>
                    <div className="text-xs text-neutral-500">
                      {TYPE_LABEL[o.data.category] || o.data.category} · CTA: {o.data.button || "—"} · {o.data.link ? <a href={o.data.link} target="_blank" rel="noopener noreferrer" className="underline">{o.data.link}</a> : "bez linka"}
                    </div>
                    {o.changed && <div className="text-xs text-amber-700">Menja se: {o.changed.join(", ")}</div>}
                  </>
                ) : null}
                {o.warnings?.map((w, j) => <div key={j} className="text-xs text-yellow-700">⚠ {w}</div>)}
              </div>
            </div>
          ))}
        </AdminTableCard>
      )}
    </div>
  );
}
