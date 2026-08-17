import { useRef, useState } from 'react'
import CompareView from '../components/CompareView.jsx'
import { summarizeCompare } from '../api.js'

export default function ResumePage() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [startTime, setStartTime] = useState(null)

  const handleSubmit = async (question) => {
    setResult(null)
    setError(null)
    setLoading(true)
    setStartTime(Date.now())
    try {
      const data = await summarizeCompare(question)
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <CompareView
      onSubmit={handleSubmit}
      result={result}
      loading={loading}
      error={error}
      startTime={startTime}
      placeholder={'Ex. : « Politique de télétravail en vigueur » — comparez les résumés générés par les deux moteurs'}
      submitLabel="Générer les résumés"
      compareBadge="Résumé comparé des deux moteurs"
    />
  )
}
