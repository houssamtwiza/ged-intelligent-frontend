import { useEffect, useState } from 'react'
import { BrainCircuit } from 'lucide-react'
import { formatElapsed } from '../format.jsx'

// Loader "Le modèle réfléchit…" avec temps écoulé en direct.
export default function Loader({ label = 'Le modèle réfléchit…', startTime }) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const seconds = Math.floor((now - (startTime || Date.now())) / 1000)

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-white/70 px-6 py-12 text-center backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03]">
      <div className="relative">
        <div className="pulse-glow absolute inset-0 rounded-full bg-brand-500/40 blur-xl" />
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 shadow-lg shadow-brand-500/30">
          <BrainCircuit className="h-7 w-7 text-white" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="loader-dot h-2 w-2 rounded-full bg-brand-500" />
        <span className="loader-dot h-2 w-2 rounded-full bg-brand-500" />
        <span className="loader-dot h-2 w-2 rounded-full bg-brand-500" />
      </div>
      <div>
        <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">{label}</p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Le LLM local peut prendre 60 à 120 s · temps écoulé{' '}
          <span className="font-mono font-semibold text-brand-600 dark:text-brand-400 tabular-nums">
            {formatElapsed(seconds)}
          </span>
        </p>
      </div>
    </div>
  )
}
