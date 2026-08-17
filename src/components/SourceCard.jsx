import { FileText, Percent, Layers, Building2, Tag, CalendarDays, GitBranch } from 'lucide-react'
import { formatScore, formatVersion, formatDateFr } from '../format.jsx'

const SCORE_COLORS = [
  'from-red-500 to-orange-500',
  'from-amber-500 to-yellow-500',
  'from-emerald-500 to-teal-500',
  'from-brand-500 to-violet-500',
]

function scoreColor(score) {
  if (score >= 0.8) return SCORE_COLORS[3]
  if (score >= 0.65) return SCORE_COLORS[2]
  if (score >= 0.45) return SCORE_COLORS[1]
  return SCORE_COLORS[0]
}

function MetaItem({ icon: Icon, label, value }) {
  if (value === null || value === undefined || value === '' || value === '—') return null
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300">
      <Icon className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
      <span className="text-zinc-400 dark:text-zinc-500">{label}</span>
      {value}
    </span>
  )
}

// Carte source : fichier, score avec barre, titre, métadonnées et tags.
export default function SourceCard({ source, rank }) {
  const score = source.score ?? 0
  const pct = Math.round(score * 100)
  const color = scoreColor(score)

  return (
    <div className="fade-in-up rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-brand-300 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-500/40">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {source.titre ? (
            <p className="truncate text-sm font-semibold text-zinc-800 dark:text-zinc-100">{source.titre}</p>
          ) : (
            <p className="truncate text-sm font-semibold text-zinc-800 dark:text-zinc-100">{source.fileName || 'Document'}</p>
          )}
          <p className="mt-0.5 flex items-center gap-1 truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
            <FileText className="h-3 w-3 shrink-0" />
            {source.fileName || `document #${source.documentId ?? '?'}`}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <span className={`inline-flex items-center gap-1 rounded-lg bg-gradient-to-r px-2 py-1 text-xs font-bold text-white ${color}`}>
            <Percent className="h-3 w-3" />
            {formatScore(score)}
          </span>
        </div>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/10">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-700`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {rank !== undefined && (
          <span className="inline-flex items-center rounded-lg bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-500 dark:bg-white/[0.07] dark:text-zinc-400">
            #{rank + 1}
          </span>
        )}
        <MetaItem icon={Building2} label="Dép." value={source.departement} />
        <MetaItem icon={Layers} label="Type" value={source.typeDocument} />
        <MetaItem icon={CalendarDays} label="Date" value={formatDateFr(source.date)} />
        <MetaItem icon={GitBranch} label="Version" value={formatVersion(source.version)} />
      </div>

      {source.tags && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {String(source.tags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 5)
            .map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full border border-brand-200/70 bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700 dark:border-brand-500/25 dark:bg-brand-500/10 dark:text-brand-300"
              >
                <Tag className="h-2.5 w-2.5" />
                {tag}
              </span>
            ))}
        </div>
      )}
    </div>
  )
}
