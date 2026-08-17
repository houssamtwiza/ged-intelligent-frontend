import { useRef, useState } from 'react'
import CompareView from '../components/CompareView.jsx'
import { askCompare } from '../api.js'

export default function QuestionPage() {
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
      const data = await askCompare(question)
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
      placeholder={'Ex. : « Plafond remboursement hébergement Finance » — appuyez sur Entrée pour poser la question'}
      submitLabel="Poser la question"
    />
  )
}
