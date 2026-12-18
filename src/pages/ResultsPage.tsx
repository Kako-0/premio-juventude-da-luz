import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { Countdown } from '../components/Countdown'
import { Page } from '../components/Page'
import { awards } from '../config/awards'
import { useIsClosed } from '../hooks/useCountdown'

/**
 * Apresentação dos vencedores.
 * TODO (próxima etapa): telas de suspense/revelação + modo telão.
 */
export function ResultsPage() {
  const closed = useIsClosed(awards.deadline)

  return (
    <Page className="screen--center">
      <Brand size={96} />
      <header className="hero">
        <p className="eyebrow">Vencedores</p>
        <h1 className="display">{closed ? 'A apresentação vai começar' : 'Ainda é segredo!'}</h1>
        <p className="lead">
          {closed
            ? 'Prepare o coração: em instantes os vencedores serão revelados.'
            : 'O resultado fica trancado no servidor até o fim da votação.'}
        </p>
      </header>
      {!closed && <Countdown target={awards.deadline} label="Revelação em" />}
      <div className="spacer" />
      <div className="actions">
        <Link className="btn btn--ghost" to="/">
          Voltar ao início
        </Link>
      </div>
    </Page>
  )
}
