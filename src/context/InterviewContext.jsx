import { createContext, useContext, useReducer } from 'react'
import { getQuestions } from '../data/questions'

const initialState = {
  screen: 'home',
  setup: {
    type: null,
    count: 5,
    role: '',
  },
  questions: [],
  currentIndex: 0,
  answers: [],
  analysisStep: 0,
  results: null,
  facialMetrics: null,
  error: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SETUP':
      return { ...state, setup: { ...state.setup, ...action.payload } }

    case 'BEGIN_INTERVIEW': {
      const questions = getQuestions(state.setup.type, state.setup.count)
      return {
        ...state,
        questions,
        currentIndex: 0,
        answers: [],
        analysisStep: 0,
        results: null,
        error: null,
        screen: 'interview',
      }
    }

    case 'BEGIN_INTERVIEW_WITH_QUESTIONS':
      return {
        ...state,
        questions: action.payload,
        currentIndex: 0,
        answers: [],
        analysisStep: 0,
        results: null,
        error: null,
        screen: 'interview',
      }

    case 'SAVE_ANSWER': {
      const answers = [...state.answers]
      answers[state.currentIndex] = action.payload
      return { ...state, answers }
    }

    case 'NEXT_QUESTION':
      return { ...state, currentIndex: state.currentIndex + 1 }

    case 'SET_SCREEN':
      return { ...state, screen: action.payload }

    case 'SET_ANALYSIS_STEP':
      return { ...state, analysisStep: action.payload }

    case 'SET_RESULTS':
      return { ...state, results: action.payload }

    case 'SET_FACIAL_METRICS':
      return { ...state, facialMetrics: action.payload }

    case 'SET_ERROR':
      return { ...state, error: action.payload }

    case 'RESET':
      return { ...initialState, facialMetrics: null }

    default:
      return state
  }
}

const InterviewContext = createContext(null)

export function InterviewProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  return (
    <InterviewContext.Provider value={{ state, dispatch }}>
      {children}
    </InterviewContext.Provider>
  )
}

export function useInterview() {
  return useContext(InterviewContext)
}
