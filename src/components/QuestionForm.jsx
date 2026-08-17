import { useState } from 'react'
import { Send, Sparkles } from 'lucide-react'

const EXAMPLES = [
  'Plafond remboursement hébergement Finance',
  'Combien de jours de congés le service IT accorde-t-il ?',
  'Télétravail en vigueur en 2025',
  'Durée de conservation des contrats clients',
]

// Grand champ de question + bouton + suggestions. Composé, réutilisé par Question et Résumé.
export default function QuestionForm({ onSubmit, loading, placeholder, submitLabel = 'Poser la question' }) {
  const [question, setQuestion] = useState('')

  const submit = () => {
    const q = question.trim()
    if (!q || loading) return
    onSubmit(q)
  }

  return (
    <div className="space-y-4">
      <div
        className={`group relative transition-all ${
          loading ? 'opacity-90' : 'focus-within:-translate-y-0.5'
        }`}
      >
        <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-brand-500/0 via-brand-500/0 to-violet-500/0 transition-all group-focus-within:from-brand-500/30 group-focus-within:to-violet-500/30" />
        <div className="relative flex items-end gap-2 rounded-2xl border border-zinc-200 bg-white p-2.5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            rows={2}
            disabled={loading}
            placeholder={placeholder}
            className="min-h-[52px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-relaxed text-zinc-900 outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          <button
            onClick={submit}
            disabled={!question.trim() || loading}
            className={`flex h-12 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all ${
              question.trim() && !loading
                ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow-lg shadow-brand-600/25 hover:brightness-110 active:scale-[0.98]'
                : 'cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-white/10 dark:text-zinc-500'
            }`}
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">{submitLabel}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <Sparkles className="h-3.5 w-3.5 text-brand-500 dark:text-brand-400" />
          Suggestions :
        </span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => !loading && setQuestion(ex)}
            disabled={loading}
            className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 transition-all hover:border-brand-400 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:border-brand-400/60 dark:hover:text-brand-300"
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  )
}
