import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { VotingProvider } from './state/VotingProvider'
import './styles/index.css'

// HashRouter: as rotas funcionam no GitHub Pages sem configuração de servidor.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <VotingProvider>
        <App />
      </VotingProvider>
    </HashRouter>
  </StrictMode>,
)
