// ─────────────────────────────────────────────────────────────
// Couche API — GED Intelligence
// Toutes les requêtes passent par /rag/* (proxy Vite → :8080),
// ce qui contourne le CORS navigateur.
// Timeout généreux : le LLM local (phi-3.1-mini) est lent
// (60 à 120 s par réponse).
// ─────────────────────────────────────────────────────────────

const TIMEOUT_MS = 200000 // 200 s > 120 s requis

function buildQuery(params) {
  if (!params) return ''
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
  return parts.length ? `?${parts.join('&')}` : ''
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function api(method, path, { params, body } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(path + buildQuery(params), {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
    if (!res.ok) {
      let detail = ''
      try {
        const j = await res.json()
        detail = j?.message || j?.error || j?.detail || ''
      } catch {
        /* pas de corps JSON exploitable */
      }
      throw new ApiError(
        detail
          ? `Erreur ${res.status} — ${detail}`
          : `Le serveur a répondu avec le statut ${res.status}.`,
        res.status,
      )
    }
    return await res.json()
  } catch (err) {
    if (err.name === 'AbortError' || err instanceof DOMException) {
      throw new ApiError(
        "Le serveur met trop de temps à répondre (le LLM est lent). Réessayez ou patientez quelques secondes.",
        0,
      )
    }
    if (err instanceof TypeError) {
      throw new ApiError(
        'Impossible de joindre le backend. Vérifiez qu’il est démarré sur http://localhost:8080 (proxy /rag).',
        0,
      )
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}

// ── Question ─────────────────────────────────────────────────
export const askCompare = (question, minScore) =>
  api('GET', '/rag/ask/compare', { params: { question, minScore } })

export const ask = (question, mode, minScore) =>
  api('GET', '/rag/ask', { params: { question, mode, minScore } })

// ── Résumé ───────────────────────────────────────────────────
export const summarizeCompare = (question) =>
  api('GET', '/rag/summarize/compare', { params: { question } })

export const summarize = (question, mode) =>
  api('GET', '/rag/summarize', { params: { question, mode } })

// ── Ingestion ────────────────────────────────────────────────
export const listDocuments = () => api('GET', '/rag/documents')

export const addDocument = (content) => api('POST', '/rag/document', { body: { content } })

export const reindex = () => api('GET', '/rag/index')

export const deleteAllDocuments = () => api('DELETE', '/rag/documents')

// ── Évaluation ───────────────────────────────────────────────
export const evaluate = (mode, max = 5, minScore = 0.0) =>
  api('GET', '/rag/evaluate', { params: { mode, max, minScore } })

export const chartUrl = (mode) => `/rag/evaluate/chart?mode=${encodeURIComponent(mode)}`
