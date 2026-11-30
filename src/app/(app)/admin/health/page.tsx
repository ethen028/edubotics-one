import { requireUser } from "@/lib/auth";
import { telemetrySnapshot, VITAL_GOOD, type VitalName } from "@/lib/telemetry";

const VITAL_LABEL: Record<VitalName, string> = { TTFB: "Server response", FCP: "First paint", LCP: "Main content shown", INP: "Response to a tap", CLS: "Layout shift" };

export const metadata = { title: "Service metrics", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function HealthPage() {
  await requireUser(["ADMIN"]);
  const metrics = telemetrySnapshot();
  return <div className="max-w-5xl space-y-6"><h1 className="text-3xl font-semibold">Service metrics</h1>
    <p className="text-sm text-slate-600">Local operational counts, retained for up to 24 hours in hourly buckets. This process started {new Date(metrics.startedAt).toISOString()}. Refresh to update. No visitor IDs, raw paths, query strings or error messages are retained here.</p>
    <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">Counts reset when this process restarts. Multiple workers or serverless instances have separate memory, and proxy and app workers may not share counters. Status and duration describe only the response observed by the recording hook; a forwarded request is not proof of a successful page render. These are not unique visitors, uptime monitoring or complete request traces.</p>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Recorded request groups</caption><thead><tr><th className="p-3">Route group</th><th className="p-3">Status group</th><th className="p-3">Requests</th><th className="p-3">Average observed ms</th></tr></thead><tbody>
      {metrics.rows.map((row) => <tr key={`${row.route}:${row.status}`} className="border-t border-slate-200"><td className="p-3">{row.route}</td><td className="p-3">{row.status}</td><td className="p-3">{row.count}</td><td className="p-3">{row.durationCount ? Math.round(row.durationTotal / row.durationCount) : "—"}</td></tr>)}
    </tbody></table>{metrics.rows.length === 0 && <p className="p-3 text-sm text-slate-500">No requests recorded in this process yet.</p>}</div>
    <section><h2 className="text-xl font-semibold">How fast pages feel on staff devices</h2>
      <p className="mt-2 text-sm text-slate-600">Measured in each person&apos;s browser and grouped by menu section. Good means under Google&apos;s published limit: response {VITAL_GOOD.TTFB} ms, first paint {VITAL_GOOD.FCP} ms, main content {VITAL_GOOD.LCP} ms, response to a tap {VITAL_GOOD.INP} ms, layout shift {VITAL_GOOD.CLS}. Aim for three in four readings good.</p>
      <div className="mt-3 overflow-x-auto"><table className="table"><caption className="sr-only">Page speed by section</caption><thead><tr><th>Section</th><th>Measure</th><th>Readings</th><th>Average</th><th>Good</th></tr></thead><tbody>
        {metrics.vitals.map((v) => <tr key={`${v.section}:${v.name}`}><td>{v.section}</td><td>{VITAL_LABEL[v.name]}</td><td>{v.count}</td><td>{v.name === "CLS" ? (v.total / v.count).toFixed(2) : `${Math.round(v.total / v.count)} ms`}</td><td>{Math.round((v.good / v.count) * 100)}%</td></tr>)}
      </tbody></table></div>
      {metrics.vitals.length === 0 && <p className="mt-3 text-sm text-slate-500">No readings yet. They arrive as staff use the app.</p>}
    </section>
    <section><h2 className="text-xl font-semibold">Recent error references</h2><p className="mt-2 text-sm text-slate-600">Up to 100 safe references. Matching structured events are written to server logs; raw error contents are intentionally omitted.</p>
      <ul className="mt-3 space-y-2 text-sm">{metrics.errors.map((event) => <li key={event.id} className="break-all rounded border border-slate-200 p-3">{new Date(event.at).toISOString()} · {event.route} · {event.id}</li>)}</ul>
      {metrics.errors.length === 0 && <p className="mt-3 text-sm text-slate-500">No errors recorded in this process.</p>}
    </section>
  </div>;
}
