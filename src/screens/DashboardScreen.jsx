import { useEffect, useState } from 'react'
import { useInterview } from '../context/InterviewContext'
import GaugeChart from '../components/GaugeChart'
import MetricBar from '../components/MetricBar'
import FillerChart from '../components/FillerChart'
import QuestionTable from '../components/QuestionTable'
import FeedbackCard from '../components/FeedbackCard'
import ReadinessCard from '../components/ReadinessCard'
import FacialMetricsCard from '../components/FacialMetricsCard'
import { scoreToColor } from '../utils/scoreHelpers'

function Card({ title, children, fullWidth = false }) {
  return (
    <div className={`bg-[#1E293B] border border-[#334155] rounded-2xl p-6 ${fullWidth ? 'md:col-span-2' : ''}`}>
      {title && (
        <h3 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wide mb-4">{title}</h3>
      )}
      {children}
    </div>
  )
}

export default function DashboardScreen() {
  const { state } = useInterview()
  const [visible, setVisible] = useState(false)
  const results = state.results
  const facialMetrics = state.facialMetrics

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(t)
  }, [])

  if (!results) return null

  const {
    overallScore,
    readinessScore,
    readinessLabel,
    questionScores,
    communicationMetrics,
    fillerWords,
    strongestAnswer,
    weakestAnswer,
    strengths,
    improvements,
  } = results

  const { confidence, clarity, grammar, professionalism } = communicationMetrics
  const strongQ = state.questions[strongestAnswer.index - 1] || ''
  const weakQ = state.questions[weakestAnswer.index - 1] || ''
  const strongScore = questionScores.find(q => q.index === strongestAnswer.index)?.score
  const weakScore = questionScores.find(q => q.index === weakestAnswer.index)?.score

  return (
    <div className={`min-h-screen px-6 py-10 screen-enter ${visible ? 'screen-visible' : ''}`}>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#F1F5F9]">Your Interview Report</h1>
          <p className="text-[#94A3B8] mt-1 text-sm">
            {state.setup.type} Interview · {state.questions.length} Questions
            {state.setup.role ? ` · ${state.setup.role}` : ''}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Overall Score */}
          <Card title="Overall Score">
            <GaugeChart score={overallScore} />
          </Card>

          {/* Readiness */}
          <Card title="Interview Readiness">
            <ReadinessCard score={readinessScore} label={readinessLabel} />
          </Card>

          {/* Communication Metrics */}
          <Card title="Communication Metrics">
            <MetricBar label="Confidence" score={confidence.score} note={confidence.note} />
            <MetricBar label="Clarity" score={clarity.score} note={clarity.note} />
            <MetricBar label="Grammar" score={grammar.score} note={grammar.note} />
            <MetricBar label="Professionalism" score={professionalism.score} note={professionalism.note} />
          </Card>

          {/* Filler Word Analysis */}
          <Card title="Filler Word Analysis">
            <FillerChart fillerWords={fillerWords} />
          </Card>

          {/* Strongest Answer */}
          <Card title="Strongest Answer">
            <div className="space-y-3">
              <p className="text-sm text-[#F1F5F9] font-medium">Q{strongestAnswer.index}: {strongQ}</p>
              {strongScore !== undefined && (
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-bold"
                  style={{ backgroundColor: `${scoreToColor(strongScore)}22`, color: scoreToColor(strongScore) }}
                >
                  Score: {strongScore}
                </span>
              )}
              <p className="text-sm text-[#94A3B8] leading-relaxed">{strongestAnswer.reason}</p>
            </div>
          </Card>

          {/* Weakest Answer */}
          <Card title="Weakest Answer">
            <div className="space-y-3">
              <p className="text-sm text-[#F1F5F9] font-medium">Q{weakestAnswer.index}: {weakQ}</p>
              {weakScore !== undefined && (
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-bold"
                  style={{ backgroundColor: `${scoreToColor(weakScore)}22`, color: scoreToColor(weakScore) }}
                >
                  Score: {weakScore}
                </span>
              )}
              <p className="text-sm text-[#94A3B8] leading-relaxed">{weakestAnswer.reason}</p>
            </div>
          </Card>

          {/* AI Feedback */}
          <Card title="AI Feedback" fullWidth>
            <FeedbackCard strengths={strengths} improvements={improvements} />
          </Card>

          {/* Facial & Eye Contact Analysis */}
          {facialMetrics && (
            <Card title="Body Language & Eye Contact" fullWidth>
              <p className="text-xs text-[#94A3B8] mb-4">
                Tracked via your camera during the interview. These are <strong className="text-[#F1F5F9]">indicators</strong>, not judgments — lighting, camera angle, and background all affect readings.
              </p>
              <FacialMetricsCard metrics={facialMetrics} />
            </Card>
          )}

          {/* Question-wise Scores */}
          <Card title="Question-by-Question Scores" fullWidth>
            <QuestionTable questionScores={questionScores} questions={state.questions} />
          </Card>
        </div>
      </div>
    </div>
  )
}
