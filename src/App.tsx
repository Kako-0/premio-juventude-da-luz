import { AnimatePresence, MotionConfig } from 'motion/react'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Background } from './components/Background'
import { HomePage } from './pages/HomePage'
import { ResultsPage } from './pages/ResultsPage'
import { ReviewPage } from './pages/ReviewPage'
import { ThanksPage } from './pages/ThanksPage'
import { VotePage } from './pages/VotePage'

// Painel de testes: só em `yarn dev`. Em produção o import é removido do bundle.
const DevPanel = import.meta.env.DEV ? lazy(() => import('./dev/DevPanel')) : null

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
      {DevPanel && (
        <Suspense fallback={null}>
          <DevPanel />
        </Suspense>
      )}
    </MotionConfig>
  )
}
