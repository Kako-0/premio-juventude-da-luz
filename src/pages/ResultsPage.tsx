import { Link, useSearchParams } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { Countdown } from '../components/Countdown'
import { Page } from '../components/Page'
import { WinnerPresentation, type PresentationMode } from '../components/WinnerPresentation'
import { awards } from '../config/awards'
import { useIsClosed } from '../hooks/useCountdown'
import { useResults } from '../hooks/useResults'

/**
 * Vencedores. Antes do prazo mostra a contagem; depois busca a apuração
 * (o servidor só libera após o prazo) e roda a apresentação.
 * `/vencedores?modo=telao` = versão para projetar, controlada pelo teclado.
 */
export function ResultsPage() {
  const closed = useIsClosed(awards.deadline)
  const results = useResults(closed)
  const [params] = useSearchParams()
  const mode: PresentationMode = params.get('modo') === 'telao' ? 'telao' : 'auto'
  const className = `screen--center${mode === 'telao' ? ' screen--telao' : ''}`

  if (results.status === 'ready') {
    return (
      <Page className={className}>
        <WinnerPresentation key={mode} results={results.results} mode={mode} />
      </Page>
    )
  }

  return (
    <Page className={className}>
      <Brand size={mode === 'telao' ? 160 : 96} />
      <header className="hero">
        <p className="eyebrow">Vencedores</p>
        <h1 className="display">
          {!closed ? 'Ainda é segredo!' : results.status === 'error' ? 'Ops!' : 'Apurando os votos…'}
        </h1>
        <p className="lead">
          {!closed
            ? 'O resultado fica trancado no servidor até o fim da votação.'
            : results.status === 'error'
              ? results.message
              : 'Prepare o coração: em instantes os vencedores serão revelados.'}
        </p>
      </header>

      {!closed && <Countdown target={awards.deadline} label="Revelação em" />}
      {closed && results.status !== 'error' && <span className="loader" role="status" aria-label="Carregando" />}

      <div className="spacer" />
      <div className="actions">
        {results.status === 'error' && (
          <button type="button" className="btn btn--primary btn--lg" onClick={results.reload}>
            Tentar de novo
          </button>
        )}
        {mode === 'auto' && (
          <Link className="btn btn--ghost" to="/">
            Voltar ao início
          </Link>
        )}
      </div>
    </Page>
  )
}
