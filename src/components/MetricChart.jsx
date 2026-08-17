import { METRIC_LABELS } from '../format.jsx'

// Graphique à barres comparatif Simple vs Enrichi — 100% CSS, aucune dépendance.
export default function MetricChart({ simple, enriched }) {
  const metrics = Object.keys(METRIC_LABELS)

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="mb-4 flex items-center gap-2">
        <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">Comparatif des métriques</h2>
        <span className="text-xs text-zinc-400 dark:text-zinc-500">· simple vs enrichi</span>
      </div>

      <div className="mb-3 flex items-center justify-end gap-4 text-xs font-medium">
        <span className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
          <span className="h-2.5 w-2.5 rounded-sm bg-zinc-300 dark:bg-zinc-600" /> RAG simple
        </span>
        <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> RAG enrichi
        </span>
      </div>

      <div className="space-y-4">
        {metrics.map((key) => {
          const s = simple?.[key]
          const e = enriched?.[key]
          if (s === undefined && e === undefined) return null
          const max = Math.max(1, s ?? 0, e ?? 0)
          const { label, hint } = METRIC_LABELS[key]
          const sv = s === undefined ? null : s
          const ev = e === undefined ? null : e
          const better = ev !== null && sv !== null && ev > sv

          return (
            <div key={key}>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                  {label}
                  {better && (
                    <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      ↑ enrichi +{Math.round((ev - sv) * 100)}%
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500" title={hint}>
                  {hint}
                </p>
              </div>
              <div className="space-y-1.5">
                {[['Simple', sv, 'bg-zinc-300 dark:bg-zinc-600'], ['Enrichi', ev, 'bg-gradient-to-r from-emerald-500 to-teal-500']].map(
                  ([name, val, cls]) => (
                    <div key={name} className="flex items-center gap-3">
                      <span className="w-14 shrink-0 text-right text-xs font-medium text-zinc-400 dark:text-zinc-500">{name}</span>
                      <div className="h-5 flex-1 overflow-hidden rounded-md bg-zinc-100 dark:bg-white/10">
                        <div
                          className={`h-full rounded-md ${cls} transition-all duration-1000`}
                          style={{ width: val === null ? '0%' : `${Math.max(3, (val / max) * 100)}%` }}
                        />
                      </div>
                      <span className="w-12 shrink-0 font-mono text-xs font-bold tabular-nums text-zinc-600 dark:text-zinc-300">
                        {val === null ? '—' : val.toFixed(2)}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
