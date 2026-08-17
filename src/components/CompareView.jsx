import { useRef, useState } from 'react'
import { Search, RefreshCw, Columns2, Zap } from 'lucide-react'
import QuestionForm from './QuestionForm.jsx'
import Loader from './Loader.jsx'
import AnswerPanel from './AnswerPanel.jsx'

// Vue comparée réutilisée par les pages Question et Résumé.
// Un seul appel "compare" lance les deux moteurs en parallèle côté backend.
export default function CompareView({
  onSubmit,
  result,
  loading,
  error,
  startTime,
  placeholder,
  submitLabel,
  compareBadge,
}) {
  const [view, setView] = useState('compare') // compare | simple | enriched
  const lastQuestion = useRef('')

  const handleSubmit = (q) => {
    lastQuestion.current = q
    onSubmit(q)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <QuestionForm onSubmit={handleSubmit} loading={loading} placeholder={placeholder} submitLabel={submitLabel} />

      {loading && <Loader startTime={startTime} />}

      {error && !loading && (
        <div className="fade-in-up flex flex-col items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/5 p-6 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/15">
            <Search className="h-5 w-5 text-red-500" />
          </span>
          <p className="text-sm font-semibold text-red-600 dark:text-red-400">
            La requête n’a pas abouti.
          </p>
          <p className="max-w-xl text-xs text-red-600/80 dark:text-red-400/80">{error}</p>
          <button
            onClick={() => lastQuestion.current && handleSubmit(lastQuestion.current)}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-500"
          >
            <RefreshCw className="h-4 w-4" /> Réessayer
          </button>
        </div>
      )}

      {result && !loading && (
        <div className="fade-in-up space-y-4">
          {/* En-tête de résultat + sélecteur de vue */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white/70 p-3 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03]">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                {result.question ? 'Question' : 'Analyse terminée'}
              </p>
              <p className="truncate text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                {result.question || compareBadge}
              </p>
            </div>

            <div className="flex rounded-xl bg-zinc-100 p-1 dark:bg-white/10">
              <button
                onClick={() => setView('compare')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  view === 'compare'
                    ? 'bg-white text-brand-600 shadow dark:bg-zinc-800 dark:text-brand-300'
                    : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" /> Côte à côte
              </button>
              <button
                onClick={() => setView('simple')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  view === 'simple'
                    ? 'bg-white text-zinc-700 shadow dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                RAG simple
              </button>
              <button
                onClick={() => setView('enriched')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  view === 'enriched'
                    ? 'bg-white text-emerald-600 shadow dark:bg-zinc-800 dark:text-emerald-400'
                    : 'text-zinc-500 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-300'
                }`}
              >
                <Zap className="h-3.5 w-3.5" /> RAG enrichi
              </button>
            </div>
          </div>

          {/* Bandeau comparatif pédagogique (visible en mode côte à côte) */}
          {view === 'compare' && (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 px-4 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
                <Zap className="h-4.5 w-4.5" />
              </span>
              <p className="text-sm leading-snug text-zinc-700 dark:text-zinc-200">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">Le RAG enrichi</span>{' '}
                filtre la recherche vectorielle par métadonnées (département, type, tag, version) détectées dans la
                question — regardez la trace du filtre et la pertinence des sources.
              </p>
            </div>
          )}

          {/* Panneaux */}
          {view === 'compare' ? (
            <div className="grid gap-5 lg:grid-cols-2">
              <AnswerPanel mode="simple" label="RAG simple" data={result.simple} showTrace />
              <AnswerPanel mode="metadata" label="RAG enrichi" data={result.enriched} showTrace />
            </div>
          ) : view === 'simple' ? (
            <div className="mx-auto max-w-2xl">
              <AnswerPanel mode="simple" label="RAG simple" data={result.simple} showTrace />
            </div>
          ) : (
            <div className="mx-auto max-w-2xl">
              <AnswerPanel mode="metadata" label="RAG enrichi" data={result.enriched} showTrace />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
