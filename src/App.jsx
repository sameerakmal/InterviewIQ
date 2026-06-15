import { useInterview } from './context/InterviewContext'
import HomeScreen from './screens/HomeScreen'
import SetupScreen from './screens/SetupScreen'
import InterviewScreen from './screens/InterviewScreen'
import AnalysisScreen from './screens/AnalysisScreen'
import DashboardScreen from './screens/DashboardScreen'

export default function App() {
  const { state } = useInterview()

  const screens = {
    home: HomeScreen,
    setup: SetupScreen,
    interview: InterviewScreen,
    analysis: AnalysisScreen,
    dashboard: DashboardScreen,
  }

  const Screen = screens[state.screen] || HomeScreen

  return (
    <div className="min-h-screen bg-[#0F172A] text-[#F1F5F9]">
      <Screen key={state.screen} />
    </div>
  )
}
