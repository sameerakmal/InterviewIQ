export function scoreToColor(score) {
  if (score >= 80) return '#10B981'
  if (score >= 60) return '#F59E0B'
  return '#EF4444'
}

export function scoreToLabel(score) {
  if (score >= 80) return 'Strong Performance'
  if (score >= 60) return 'Room to Grow'
  return 'Needs Practice'
}

export function metricToColor(score) {
  if (score >= 8) return '#10B981'
  if (score >= 6) return '#38BDF8'
  return '#F59E0B'
}

export function readinessTier(score) {
  if (score >= 85) return { color: '#10B981', label: 'Interview-ready. Apply with confidence.' }
  if (score >= 70) return { color: '#38BDF8', label: 'Nearly there. A few more practice sessions will make a difference.' }
  if (score >= 55) return { color: '#F59E0B', label: 'Good foundation. Focus on the improvement areas above.' }
  return { color: '#EF4444', label: 'Keep practising. Consistency beats perfection.' }
}
