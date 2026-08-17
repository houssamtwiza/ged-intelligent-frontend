import { CheckCircle2, AlertTriangle, ShieldCheck, Filter, MessageSquareText } from 'lucide-react'
import { renderMarkdown, traceEntries, formatScore } from '../format.jsx'
import SourceCard from './SourceCard.jsx'

const EMPTY = {
  mode: 'simple',
  answer: null,
  sources: [],
  trace: null,
  summary: null,
}

function TraceBadge({ trace }) {
  if (!trace) return null
  const entries = traceEntries(trace)

  if (trace.filterApplied) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            ✓ Filtre appliqué
          </p>
          {trace.confidence !== undefined && trace.confidence !== null && (
            <span className="ml-auto rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              confiance {formatScore(trace.confidence)}
            </span>
          )}
        </div>
        {entries.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {entries.map((e) => (
              <span
                key={e}
                className="rounded-md bg-white/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
              >
                {e}
              </span>
            ))}
          </div>
        )}
        {trace.strategy && (
          <p className="mt-2 text-[11px] text-emerald-700/70 dark:text-emerald-300/70">
            Stratégie : {trace.strategy} · recherche vectorielle filtrée par métadonnées
          </p>
        )}
      </div>
    )
  }

  if (trace.fallback) {
    return (
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
            Fallback — filtre non appliqué
          </p>
          {trace.confidence !== undefined && trace.confidence !== null && (
            <span className="ml-auto rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              confiance {formatScore(trace.confidence)}
            </span>
          )}
        </div>
        {entries.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {entries.map((e) => (
              <span key={e} className="rounded-md bg-white/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                {e}
              </span>
            ))}
          </div>
        )}
        <p className="mt-2 text-[11px] text-amber-700/70 dark:text-amber-300/70">
          Confiance insuffisante : recherche globale effectuée en secours.
        </p>
      </div>
    )
  }

  if (trace.strategy && trace.strategy.includes('global')) {
    return (
      <div className="rounded-xl border border-zinc-300/60 bg-zinc-100/80 p-3 dark:border-white/10 dark:bg-white/[0.04]">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-400 text-white">
            <Filter className="h-3.5 w-3.5" />
          </span>
          <p className="text-sm font-bold text-zinc-600 dark:text-zinc-300">Recherche globale (non filtrée)</p>
        </div>
        {entries.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {entries.map((e) => (
              <span key={e} className="rounded-md bg-white/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
                {e}
              </span>
            ))}
          </div>
        )}
      </div>
    )
  }

  return null
}

// Panneau d'une réponse (RAG simple ou enrichi).
export default function AnswerPanel({ mode, label, data = EMPTY, showTrace = false }) {
  const d = data || EMPTY
  const enriched = mode === 'metadata' || mode === 'enriched'
  const hasSummary = !!d.summary
  const answer = d.answer || d.summary?.answer || d.summary

  return (
    <section
      className={`fade-in-up flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm dark:bg-zinc-900 ${
        enriched
          ? 'border-emerald-500/40 ring-1 ring-emerald-500/20'
          : 'border-zinc-200 dark:border-white/10'
      }`}
    >
      {/* En-tête */}
      <header
        className={`flex items-center gap-2 px-4 py-3 ${
          enriched
            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
            : 'bg-gradient-to-r from-zinc-500 to-zinc-600 text-white'
        }`}
      >
        <MessageSquareText className="h-4 w-4 shrink-0" />
        <p className="text-sm font-bold uppercase tracking-wide">{label}</p>
        {enriched && (
          <span className="ml-auto rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
            intelligent
          </span>
        )}
      </header>

      <div className="flex flex-col gap-4 p-4 sm:p-5">
        {showTrace && d.trace && <TraceBadge trace={d.trace} />}

        {hasSummary && d.summary && (
          <div
            className={`rounded-xl border p-4 ${
              enriched
                ? 'border-emerald-500/30 bg-emerald-500/5'
                : 'border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04]'
            }`}
          >
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Résumé
            </p>
            <div className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
              {renderMarkdown(typeof d.summary === 'string' ? d.summary : d.summary.summary || d.summary.answer)}
            </div>
          </div>
        )}

        <div className="min-h-[120px]">
          {answer ? (
            <div className="text-[15px] leading-relaxed text-zinc-800 dark:text-zinc-200">
              {renderMarkdown(typeof answer === 'string' ? answer : answer.answer)}
            </div>
          ) : (
            <p className="text-sm italic text-zinc-400 dark:text-zinc-500">Aucune réponse.</p>
          )}
        </div>

        {/* Sources */}
        <div>
          <p className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            <span>Sources ({d.sources?.length ?? 0})</span>
            <span className="font-medium normal-case tracking-normal text-zinc-400 dark:text-zinc-500">
              triées par similarité
            </span>
          </p>
          {d.sources?.length ? (
            <div className="grid gap-2.5">
              {[...d.sources]
                .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
                .map((s, i) => (
                  <SourceCard key={s.documentId ?? i} source={s} rank={i} />
                ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-sm text-zinc-400 dark:border-white/10 dark:text-zinc-500">
              Aucune source retournée.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
