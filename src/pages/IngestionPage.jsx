import { useCallback, useEffect, useState } from 'react'
import {
  Database,
  RefreshCw,
  PlusCircle,
  Trash2,
  FileText,
  Search,
  CheckCircle2,
  XCircle,
  Loader2,
  Building2,
  Layers,
  CalendarDays,
  GitBranch,
  User,
} from 'lucide-react'
import { addDocument, deleteAllDocuments, listDocuments, reindex } from '../api.js'
import { formatDateFr, formatVersion } from '../format.jsx'

function Toast({ kind, message }) {
  const Icon = kind === 'ok' ? CheckCircle2 : XCircle
  const color = kind === 'ok' ? 'text-emerald-500' : 'text-red-500'
  return (
    <div className="fade-in-up fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-2xl dark:border-white/10 dark:bg-zinc-900">
      <Icon className={`h-5 w-5 ${color}`} />
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">{message}</p>
    </div>
  )
}

function ConfirmModal({ open, onCancel, onConfirm, loading }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm" onClick={onCancel}>
      <div
        className="fade-in-up w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/15">
            <Trash2 className="h-5 w-5 text-red-500" />
          </span>
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Supprimer tous les documents ?
            </h3>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              La base documentaire sera entièrement vidée (documents, index et métadonnées). Cette action est
              irréversible.
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-600 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Supprimer définitivement
          </button>
        </div>
      </div>
    </div>
  )
}

function DocRow({ doc }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/20">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            {doc.titre || doc.source || `Document #${doc.id}`}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
            <FileText className="h-3 w-3 shrink-0" />
            {doc.source || 'source inconnue'}
          </p>
        </div>
        <span className="shrink-0 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
          #{doc.id}
        </span>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {doc.departement && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300">
            <Building2 className="h-3.5 w-3.5 text-zinc-400" /> {doc.departement}
          </span>
        )}
        {doc.typeDocument && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300">
            <Layers className="h-3.5 w-3.5 text-zinc-400" /> {doc.typeDocument}
          </span>
        )}
        {doc.date && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300">
            <CalendarDays className="h-3.5 w-3.5 text-zinc-400" /> {formatDateFr(doc.date)}
          </span>
        )}
        {doc.version !== undefined && doc.version !== null && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300">
            <GitBranch className="h-3.5 w-3.5 text-zinc-400" /> {formatVersion(doc.version)}
          </span>
        )}
        {doc.auteur && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600 dark:bg-white/[0.07] dark:text-zinc-300">
            <User className="h-3.5 w-3.5 text-zinc-400" /> {doc.auteur}
          </span>
        )}
      </div>
      {doc.tags && (
        <div className="mt-2 flex flex-wrap gap-1">
          {String(doc.tags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 6)
            .map((tag) => (
              <span key={tag} className="rounded-full border border-brand-200/70 bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700 dark:border-brand-500/25 dark:bg-brand-500/10 dark:text-brand-300">
                {tag}
              </span>
            ))}
        </div>
      )}
    </div>
  )
}

export default function IngestionPage() {
  const [docs, setDocs] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [content, setContent] = useState('')
  const [filter, setFilter] = useState('')
  const [toast, setToast] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const notify = (kind, message) => {
    setToast({ kind, message })
    setTimeout(() => setToast(null), 4000)
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const list = await listDocuments()
      setDocs(Array.isArray(list) ? list : [])
      setTotal(list?.length ?? list?.total ?? 0)
    } catch (err) {
      notify('err', err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleAdd = async () => {
    const text = content.trim()
    if (!text || busy) return
    setBusy(true)
    try {
      const res = await addDocument(text)
      notify('ok', `Document #${res.id} ajouté à la base.`)
      setContent('')
      await load()
    } catch (err) {
      notify('err', err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleReindex = async () => {
    setBusy(true)
    try {
      const res = await reindex()
      notify('ok', `Knowledge base réindexée : ${res.indexed} document${res.indexed > 1 ? 's' : ''} indexé${res.indexed > 1 ? 's' : ''}.`)
      if (res.indexed) setTotal(res.indexed)
      await load()
    } catch (err) {
      notify('err', err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteAll = async () => {
    setBusy(true)
    try {
      const res = await deleteAllDocuments()
      notify('ok', res.deleted ? 'Tous les documents ont été supprimés.' : 'Aucun document à supprimer.')
      setConfirmOpen(false)
      await load()
    } catch (err) {
      notify('err', err.message)
      setConfirmOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const q = filter.trim().toLowerCase()
  const filtered = q
    ? docs.filter((d) =>
        [d.source, d.titre, d.departement, d.typeDocument, d.auteur, d.tags]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q)),
      )
    : docs

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {toast && <Toast kind={toast.kind} message={toast.message} />}

      {/* Statistique + réindexation */}
      <div className="fade-in-up grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-lg shadow-brand-500/25">
              <Database className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-black tabular-nums text-zinc-900 dark:text-zinc-100">{total}</p>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">documents indexés</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:col-span-2 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">Knowledge base</p>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              Réindexe tous les documents dans le moteur vectoriel après ingestion.
            </p>
          </div>
          <button
            onClick={handleReindex}
            disabled={busy}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Réindexer la knowledge base
          </button>
        </div>
      </div>

      {/* Ajout d'un document */}
      <div className="fade-in-up rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="mb-3 flex items-center gap-2">
          <PlusCircle className="h-4 w-4 text-brand-500 dark:text-brand-400" />
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">Ajouter un document</h2>
          <span className="text-xs text-zinc-400 dark:text-zinc-500">· texte libre (Markdown)</span>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            disabled={busy}
            placeholder="Collez ici le contenu du document… (ex. « # Politique de télétravail v3 — 3 jours/semaine … »)"
            className="min-h-[76px] flex-1 resize-y rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm leading-relaxed text-zinc-800 outline-none transition-colors placeholder:text-zinc-400 focus:border-brand-400 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-brand-400/60 dark:focus:bg-white/[0.06]"
          />
          <button
            onClick={handleAdd}
            disabled={!content.trim() || busy}
            className={`inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all ${
              content.trim() && !busy
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/25 hover:brightness-110 active:scale-[0.98]'
                : 'cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-white/10 dark:text-zinc-500'
            }`}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
            Ajouter
          </button>
        </div>
      </div>

      {/* Liste des documents */}
      <div className="fade-in-up rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
            Documents ({filtered.length}/{docs.length})
          </h2>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filtrer (source, département, type, tag…)"
              className="w-64 rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-800 outline-none transition-colors placeholder:text-zinc-400 focus:border-brand-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-brand-400/60"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-zinc-400 dark:text-zinc-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Chargement des documents…
          </div>
        ) : filtered.length ? (
          <div className="grid gap-2.5">
            {filtered.map((d) => (
              <DocRow key={d.id ?? d.source} doc={d} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-200 py-8 text-center text-sm text-zinc-400 dark:border-white/10 dark:text-zinc-500">
            {docs.length ? 'Aucun document ne correspond au filtre.' : 'Aucun document indexé pour le moment.'}
          </div>
        )}
      </div>

      {/* Zone de danger */}
      <div className="fade-in-up rounded-2xl border border-red-500/30 bg-red-500/[0.04] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-red-600 dark:text-red-400">
              <Trash2 className="h-4 w-4" /> Zone de danger
            </p>
            <p className="mt-0.5 text-xs text-red-500/80 dark:text-red-400/70">
              Supprime définitivement tous les documents et l’index associé.
            </p>
          </div>
          <button
            onClick={() => setConfirmOpen(true)}
            disabled={busy || docs.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400"
          >
            <Trash2 className="h-4 w-4" /> Supprimer tous les documents
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDeleteAll}
        loading={busy}
      />
    </div>
  )
}
