import { AnimatePresence, MotionConfig } from 'motion/react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Background } from './components/Background'
import { HomePage } from './pages/HomePage'
import { ResultsPage } from './pages/ResultsPage'
import { ReviewPage } from './pages/ReviewPage'
import { ThanksPage } from './pages/ThanksPage'
import { VotePage } from './pages/VotePage'

export default function App() {
  const location = useLocation()

  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/votar/:step" element={<VotePage />} />
          <Route path="/revisao" element={<ReviewPage />} />
          <Route path="/obrigado" element={<ThanksPage />} />
          <Route path="/vencedores" element={<ResultsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </MotionConfig>
  )
}
