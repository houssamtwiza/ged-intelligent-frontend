import { useState } from 'react'
import { Gauge, Loader2, Play, ExternalLink, FileBarChart, Trophy } from 'lucide-react'
import { evaluate, chartUrl } from '../api.js'
import { extractMetrics, formatElapsed, METRIC_LABELS } from '../format.jsx'
import Loader from '../components/Loader.jsx'
import MetricChart from '../components/MetricChart.jsx'

function Delta({ simple, enriched }) {
  if (simple === undefined || enriched === undefined) return null
  if (enriched === simple) return <span className="text-zinc-400 dark:text-zinc-500">=</span>
  const better = enriched > simple
  return (
    <span className={better ? 'font-bold text-emerald-600 dark:text-emerald-400' : 'font-bold text-red-500'}>
      {better ? '↑' : '↓'}
    </span>
  )
}

export default function EvaluationPage() {
  const [loading, setLoading] = useState(false)
  const [startTime, setStartTime] = useState(null)
  const [reports, setReports] = useState(null)
  const [error, setError] = useState(null)
  const [showChart, setShowChart] = useState('none') // none | iframe-simple | iframe-metadata

  const run = async () => {
    setLoading(true)
    setError(null)
    setReports(null)
    setStartTime(Date.now())
    const t0 = Date.now()

    // Les deux moteurs en parallèle.
    const results = await Promise.allSettled([
      evaluate('simple', 5, 0.0),
      evaluate('metadata', 5, 0.0),
    ])
    setLoading(false)

    if (results[0].status === 'rejected' && results[1].status === 'rejected') {
      setError(`Les deux évaluations ont échoué. ${results[0].reason?.message || ''}`.trim())
      return
    }

    const elapsed = Math.floor((Date.now() - t0) / 1000)
    setReports({
      simple: results[0].status === 'fulfilled' ? results[0].value : null,
      enriched: results[1].status === 'fulfilled' ? results[1].value : null,
      errors: [
        results[0].status === 'rejected' ? results[0].reason?.message : null,
        results[1].status === 'rejected' ? results[1].reason?.message : null,
      ].filter(Boolean),
      elapsed,
    })
  }

  const mSimple = reports ? extractMetrics(reports.simple) : null
  const mEnriched = reports ? extractMetrics(reports.enriched) : null
  const hasAny = (mSimple || mEnriched) && (mSimple?.recall1 !== undefined || mEnriched?.recall1 !== undefined)

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* CTA */}
      <div className="fade-in-up flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 sm:flex-row sm:items-center dark:border-white/10 dark:bg-white/[0.03]">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-lg shadow-brand-500/25">
          <Gauge className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">Évaluation des deux moteurs RAG</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Lance 5 questions de référence sur chaque mode (Recall@5, Recall@1, Precision@5, Faithfulness). Le LLM
            étant lent, comptez 1 à 4 minutes.
          </p>
        </div>
        <button
          onClick={run}
          disabled={loading}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          {loading ? 'Évaluation en cours…' : 'Lancer l’évaluation (5 questions)'}
        </button>
      </div>

      {loading && (
        <Loader
          label="Évaluation des moteurs en cours…"
          startTime={startTime}
        />
      )}

      {error && (
        <div className="fade-in-up rounded-2xl border border-red-500/30 bg-red-500/5 p-5 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {reports && !loading && (
        <div className="fade-in-up space-y-5">
          {reports.errors.length > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
              Un des deux modes n’a pas pu être évalué : {reports.errors.join(' · ')}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <Trophy className="h-4 w-4" /> Évaluation terminée
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Durée totale : <span className="font-mono font-semibold tabular-nums">{formatElapsed(reports.elapsed)}</span>
            </span>
            {reports.simple && (
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Simple : {reports.simple.questions_run ?? '—'} questions
              </span>
            )}
            {reports.enriched && (
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Enrichi : {reports.enriched.questions_run ?? '—'} questions
              </span>
            )}
          </div>

          {/* Tableau comparatif */}
          {hasAny ? (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-white/[0.03]">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-white/10">
                    <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                      Métrique
                    </th>
                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                      RAG simple
                    </th>
                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                      RAG enrichi
                    </th>
                    <th className="px-5 py-3.5 text-center text-xs font-bold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                      Δ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(METRIC_LABELS).map((key) => {
                    const { label, hint } = METRIC_LABELS[key]
                    const s = mSimple?.[key]
                    const e = mEnriched?.[key]
                    if (s === undefined && e === undefined) return null
                    const better = s !== undefined && e !== undefined && e > s
                    return (
                      <tr key={key} className={`border-b border-zinc-100 last:border-0 dark:border-white/5 ${better ? 'bg-emerald-500/[0.04]' : ''}`}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-zinc-800 dark:text-zinc-100">{label}</p>
                          <p className="text-xs text-zinc-400 dark:text-zinc-500">{hint}</p>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className="font-mono text-lg font-bold tabular-nums text-zinc-600 dark:text-zinc-300">
                            {s === undefined ? '—' : s.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`font-mono text-lg font-bold tabular-nums ${better ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-700 dark:text-zinc-200'}`}>
                            {e === undefined ? '—' : e.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center text-lg">
                          <Delta simple={s} enriched={e} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-zinc-200 p-5 text-center text-sm text-zinc-400 dark:border-white/10 dark:text-zinc-500">
              Aucune métrique exploitable dans les rapports retournés.
            </p>
          )}

          {/* Graphique bonus */}
          {(mSimple || mEnriched) && <MetricChart simple={mSimple} enriched={mEnriched} />}

          {/* Rapport HTML du backend */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
            <h2 className="mb-3 text-sm font-bold text-zinc-800 dark:text-zinc-100">
              Rapport visuel généré par le backend
            </h2>
            <div className="flex flex-wrap gap-2">
              <a
                href={chartUrl('simple')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
              >
                <FileBarChart className="h-4 w-4" /> Rapport RAG simple
                <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
              </a>
              <a
                href={chartUrl('metadata')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 px-4 py-2 text-sm font-semibold text-emerald-600 transition-colors hover:bg-emerald-500/10 dark:text-emerald-400"
              >
                <FileBarChart className="h-4 w-4" /> Rapport RAG enrichi
                <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
              </a>
              <button
                onClick={() => setShowChart((c) => (c === 'iframe-metadata' ? 'none' : 'iframe-metadata'))}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
              >
                {showChart === 'iframe-metadata' ? 'Masquer l’aperçu' : 'Aperçu intégré'}
              </button>
            </div>

            {showChart === 'iframe-metadata' && (
              <iframe
                src={chartUrl('metadata')}
                title="Rapport d'évaluation — RAG enrichi"
                className="mt-4 h-[520px] w-full rounded-xl border border-zinc-200 bg-white dark:border-white/10"
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
