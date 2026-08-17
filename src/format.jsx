// ─────────────────────────────────────────────────────────────
// Helpers de formatage et rendu — tout en français
// ─────────────────────────────────────────────────────────────

export const isEnriched = (mode) => mode === 'metadata' || mode === 'enriched'

export function formatScore(score) {
  if (score === null || score === undefined || Number.isNaN(score)) return '—'
  return `${Math.round(score * 100)}%`
}

export function formatVersion(v) {
  return v === null || v === undefined ? '—' : `v${v}`
}

export function formatDateFr(date) {
  if (!date) return '—'
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return String(date)
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatElapsed(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// Humanise une valeur de filtre pour la trace (ex. "departement=Finance").
export function humanizeFilterEntry([key, value]) {
  const labels = {
    departement: 'département',
    typeDocument: 'type de document',
    tag: 'tag',
    year: 'année',
    latestOnly: 'dernière version',
  }
  const label = labels[key] || key
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'boolean') return `${label}=${value ? 'oui' : 'non'}`
  return `${label}=${value}`
}

// Convertit une trace en liste d'entrées affichables.
export function traceEntries(trace) {
  if (!trace || !trace.filter) return []
  return Object.entries(trace.filter)
    .map(([k, v]) => humanizeFilterEntry([k, v]))
    .filter(Boolean)
}

// ── Extraction des métriques d'évaluation (parsing défensif) ──
// Le rapport peut exposer les métriques sous plusieurs formes.
// On normalise vers { recall1, recall5, precision5, faithfulness }.
export function extractMetrics(report) {
  const raw = report?.summary || report?.metrics || report || {}
  const get = (raw, keys) => {
    for (const k of keys) {
      if (raw[k] !== undefined && raw[k] !== null) return raw[k]
    }
    return undefined
  }
  return {
    recall1: get(raw, ['recall1', 'recall_at_1', 'recallAt1']),
    recall5: get(raw, ['recall5', 'recall_at_5', 'recallAt5']),
    precision5: get(raw, ['precision5', 'precision_at_5', 'precisionAt5']),
    faithfulness: get(raw, ['faithfulness', 'faithfulnessScore', 'faithful']),
  }
}

export const METRIC_LABELS = {
  recall5: { label: 'Recall@5', hint: 'Le bon document est-il dans les 5 sources retournées ?' },
  recall1: { label: 'Recall@1', hint: 'Le bon document arrive-t-il en 1ʳᵉ position ?' },
  precision5: { label: 'Precision@5', hint: 'Part de sources pertinentes parmi les 5 retournées.' },
  faithfulness: { label: 'Faithfulness', hint: 'La réponse respecte-t-elle les faits des sources ?' },
}

// ── Mini-renderer Markdown (aucune dépendance) ───────────────
// Gère : **gras**, *italique*, `code`, listes -, 1., >, titres ##.
export function renderMarkdown(text) {
  if (!text) return []
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)

  return blocks.map((block, i) => {
    const lines = block.split('\n')
    // Titre
    const heading = /^(#{1,3})\s+(.+)$/.exec(block)
    if (heading) {
      return (
        <p key={i} className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mt-2">
          {inline(heading[2])}
        </p>
      )
    }
    // Liste à puces
    if (lines.every((l) => /^[-*•]\s+/.test(l.trim()))) {
      return (
        <ul key={i} className="space-y-1.5 pl-1 my-1.5">
          {lines.map((l, j) => (
            <li key={j} className="flex gap-2.5">
              <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500 dark:bg-brand-400" />
              <span>{inline(l.trim().replace(/^[-*•]\s+/, ''))}</span>
            </li>
          ))}
        </ul>
      )
    }
    // Liste numérotée
    if (lines.every((l) => /^\d+[.)]\s+/.test(l.trim()))) {
      return (
        <ol key={i} className="space-y-1.5 pl-1 my-1.5">
          {lines.map((l, j) => (
            <li key={j} className="flex gap-2.5">
              <span className="mt-[3px] text-sm font-semibold text-brand-600 dark:text-brand-400 tabular-nums">
                {l.trim().match(/^(\d+)[.)]/)[1]}.
              </span>
              <span>{inline(l.trim().replace(/^\d+[.)]\s+/, ''))}</span>
            </li>
          ))}
        </ol>
      )
    }
    // Citation
    if (lines.every((l) => /^>\s?/.test(l.trim()))) {
      return (
        <blockquote key={i} className="my-1.5 border-l-2 border-brand-400 pl-3 text-zinc-600 dark:text-zinc-300 italic">
          {lines.map((l, j) => (
            <p key={j}>{inline(l.trim().replace(/^>\s?/, ''))}</p>
          ))}
        </blockquote>
      )
    }
    // Paragraphe
    return (
      <p key={i} className="my-1.5">
        {inline(block)}
      </p>
    )
  })
}

function inline(line) {
  const parts = []
  const pattern = new RegExp(
    `(\\*\\*(.+?)\\*\\*|\\*(.+?)\\*|\\\`(.+?)\\\`|___(.+?)___)`,
    'g',
  )
  let last = 0
  let m
  let key = 0
  while ((m = pattern.exec(line)) !== null) {
    if (m.index > last) parts.push(line.slice(last, m.index))
    if (m[1].startsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-zinc-900 dark:text-zinc-50">
          {m[2]}
        </strong>,
      )
    } else if (m[1].startsWith('`')) {
      parts.push(
        <code key={key++} className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-700 dark:bg-white/10 dark:text-brand-300">
          {m[4]}
        </code>,
      )
    } else if (m[1].startsWith('___')) {
      parts.push(<em key={key++}>{m[5]}</em>)
    } else {
      parts.push(<em key={key++}>{m[3]}</em>)
    }
    last = m.index + m[0].length
  }
  if (last < line.length) parts.push(line.slice(last))
  return parts
}
