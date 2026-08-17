import { useEffect, useMemo, useState } from 'react'
import { MessagesSquare, FileText, Database, Gauge } from 'lucide-react'
import QuestionPage from './pages/QuestionPage.jsx'
import ResumePage from './pages/ResumePage.jsx'
import IngestionPage from './pages/IngestionPage.jsx'
import EvaluationPage from './pages/EvaluationPage.jsx'

export const TABS = [
  { id: 'question', label: 'Question', icon: MessagesSquare, hint: "Posez une question à la base documentaire" },
  { id: 'resume', label: 'Résumé', icon: FileText, hint: 'Comparez les résumés générés par les deux moteurs' },
  { id: 'ingestion', label: 'Ingestion', icon: Database, hint: 'Ajoutez et gérez les documents' },
  { id: 'evaluation', label: 'Évaluation', icon: Gauge, hint: 'Mesurez la qualité des deux modes RAG' },
]

const THEME_KEY = 'ged-theme'

export default function App() {
  const [tab, setTab] = useState('question')
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY)
    return saved ? saved === 'dark' : true
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
  }, [dark])

  const active = useMemo(() => TABS.find((t) => t.id === tab), [tab])

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="bg-aurora min-h-screen">
        <div className="mx-auto flex max-w-[1500px]">
          {/* Sidebar */}
          <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-1 border-r border-zinc-200/80 bg-white/60 p-4 backdrop-blur-md lg:flex dark:border-white/10 dark:bg-white/[0.03]">
            <div className="mb-6 flex items-center gap-3 px-1 pt-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 shadow-lg shadow-brand-500/25">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <p className="text-[15px] font-bold leading-tight tracking-tight">GED Intelligence</p>
                <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Assistant documentaire RAG</p>
              </div>
            </div>

            <nav className="flex flex-col gap-1">
              {TABS.map(({ id, label, icon: Icon, hint }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${
                    tab === id
                      ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow-lg shadow-brand-600/25'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/5'
                  }`}
                  title={hint}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span>{label}</span>
                  {tab === id && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/80" />
                  )}
                </button>
              ))}
            </nav>

            <div className="mt-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-white/10 dark:bg-white/5">
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Backend : <span className="text-zinc-700 dark:text-zinc-200">localhost:8080</span>
              </p>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Moteurs : RAG simple · RAG enrichi
              </p>
            </div>
          </aside>

          {/* Contenu */}
          <div className="min-w-0 flex-1">
            <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-zinc-200/80 bg-zinc-100/80 px-5 py-3 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/70">
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold tracking-tight">
                  {active.label}
                </h1>
                <p className="hidden truncate text-xs text-zinc-500 sm:block dark:text-zinc-400">
                  {active.hint}
                </p>
              </div>

              {/* Nav mobile */}
              <div className="flex items-center gap-1 rounded-xl bg-zinc-200/70 p-1 lg:hidden dark:bg-white/10">
                {TABS.map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={`rounded-lg p-2 transition-colors ${
                      tab === id ? 'bg-white text-brand-600 shadow dark:bg-zinc-800 dark:text-brand-300' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                    title={TABS.find((t) => t.id === id).label}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 sm:inline-flex dark:text-emerald-400">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                  API : 8080
                </span>

                <button
                  onClick={() => setDark((d) => !d)}
                  className="rounded-xl border border-zinc-200 bg-white p-2 text-zinc-600 transition-colors hover:border-zinc-300 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
                  title={dark ? 'Passer en thème clair' : 'Passer en thème sombre'}
                >
                  {dark ? (
                    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="4" />
                      <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </div>
            </header>

            <main className="px-5 py-6 sm:px-8">
              {tab === 'question' && <QuestionPage />}
              {tab === 'resume' && <ResumePage />}
              {tab === 'ingestion' && <IngestionPage />}
              {tab === 'evaluation' && <EvaluationPage />}
            </main>

            <footer className="px-5 pb-6 pt-2 text-center text-[11px] text-zinc-400 sm:px-8 dark:text-zinc-600">
              GED Intelligence · GED Consulting · Démo RAG simple vs RAG enrichi
            </footer>
          </div>
        </div>
      </div>
    </div>
  )
}
