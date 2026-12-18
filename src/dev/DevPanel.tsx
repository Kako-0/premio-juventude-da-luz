import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { awards, getPerson } from '../config/awards'
import { activeBackend, setDevBackend, supabaseConfigured, votingRepository } from '../data'
import { LocalVotingRepository } from '../data/LocalVotingRepository'
import type { VoteTally } from '../domain/types'
import { useNow } from '../hooks/useCountdown'
import { clock } from '../lib/clock'
import { useVoting } from '../state/voting-context'
import './dev-panel.css'

/**
 * PAINEL DE TESTES — só existe em `yarn dev`.
 * Em produção este arquivo nem entra no bundle (import condicional em App.tsx).
 */

const timeFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const deadline = awards.deadline.getTime()

const TIME_PRESETS: { label: string; at: number | null }[] = [
  { label: 'Horário real', at: null },
  { label: '2 min antes do fim', at: deadline - 2 * 60_000 },
  { label: '10 s antes do fim', at: deadline - 10_000 },
  { label: 'Votação encerrada', at: deadline + 60_000 },
]

const SHORTCUTS: { label: string; to: string }[] = [
  { label: 'Início', to: '/' },
  { label: '1ª categoria', to: '/votar/1' },
  { label: 'Última categoria', to: `/votar/${awards.categories.length}` },
  { label: 'Revisão', to: '/revisao' },
  { label: 'Obrigado', to: '/obrigado' },
  { label: 'Vencedores', to: '/vencedores' },
  { label: 'Telão', to: '/vencedores?modo=telao' },
]

const localRepo = votingRepository instanceof LocalVotingRepository ? votingRepository : null

export default function DevPanel() {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [tallies, setTallies] = useState<VoteTally[] | null>(null)
  const [, forceRender] = useState(0)
  const now = useNow()
  const navigate = useNavigate()
  const { choose, hasVoted } = useVoting()

  const simulated = clock.isSimulated()
  const flash = (text: string) => {
    setMessage(text)
    forceRender((n) => n + 1)
  }

  function travel(at: number | null) {
    clock.travelTo(at)
    flash(at === null ? 'Voltou ao horário real.' : 'Relógio simulado ativado.')
    navigate('/')
  }

  async function forgetMe() {
    await votingRepository.resetVoter()
    localStorage.removeItem('jel:voted')
    sessionStorage.removeItem('jel:ballot')
    location.reload()
  }

  function randomBallot() {
    for (const c of awards.categories) {
      choose(c.id, c.nomineeIds[Math.floor(Math.random() * c.nomineeIds.length)])
    }
    navigate('/revisao')
  }

  function seed(count: number) {
    localRepo?.seedFakeBallots(awards.categories, count)
    flash(`${count} votos falsos criados. Total: ${localRepo?.ballotCount()}.`)
    if (tallies) setTallies(localRepo?.peekResults() ?? null)
  }

  function clearLocal() {
    localRepo?.clearAll()
    localStorage.removeItem('jel:voted')
    location.reload()
  }

  const badge = [activeBackend === 'local' ? 'LOCAL' : 'SUPABASE', simulated ? 'TEMPO SIMULADO' : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <>
      <button
        type="button"
        className={`devp-fab${activeBackend === 'supabase' ? ' is-live' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        Testes · {badge}
      </button>

      {open && (
        <aside className="devp" aria-label="Painel de testes">
          <header className="devp__head">
            <strong>Painel de testes</strong>
            <button type="button" className="devp__close" onClick={() => setOpen(false)} aria-label="Fechar">
              ×
            </button>
          </header>

          {message && <p className="devp__msg">{message}</p>}

          {/* ---------- Banco ---------- */}
          <section className="devp__section">
            <h2>Banco de dados</h2>
            <div className="devp__row">
              <button
                type="button"
                className={activeBackend === 'local' ? 'is-on' : ''}
                onClick={() => setDevBackend('local')}
              >
                Local (teste)
              </button>
              <button
                type="button"
                className={activeBackend === 'supabase' ? 'is-on is-danger' : ''}
                onClick={() => setDevBackend('supabase')}
                disabled={!supabaseConfigured}
              >
                Supabase (real)
              </button>
            </div>
            <p className="devp__note">
              {activeBackend === 'local'
                ? 'Votos ficam só neste navegador. Nada vai para o banco real.'
                : 'ATENÇÃO: votos vão para o banco REAL e entram na contagem. Antes de divulgar o site, limpe com "truncate public.votes;" no SQL Editor.'}
            </p>
          </section>

          {/* ---------- Tempo ---------- */}
          <section className="devp__section">
            <h2>Viajar no tempo</h2>
            <p className="devp__note">
              Agora no site: <strong>{timeFormat.format(now)}</strong>
              {simulated && ' (simulado)'}
            </p>
            <div className="devp__grid">
              {TIME_PRESETS.map((p) => (
                <button key={p.label} type="button" onClick={() => travel(p.at)}>
                  {p.label}
                </button>
              ))}
            </div>
            {activeBackend === 'supabase' && (
              <p className="devp__note">
                No Supabase o servidor usa o horário real: com tempo simulado ele ainda recusa ou aceita
                votos pelo relógio de verdade.
              </p>
            )}
          </section>

          {/* ---------- Meu voto ---------- */}
          <section className="devp__section">
            <h2>Meu voto</h2>
            <p className="devp__note">Situação: {hasVoted ? 'já votou' : 'ainda não votou'}</p>
            <div className="devp__grid">
              <button type="button" onClick={randomBallot}>
                Preencher cédula aleatória
              </button>
              <button type="button" onClick={forgetMe}>
                Esquecer meu voto
              </button>
            </div>
          </section>

          {/* ---------- Votos falsos ---------- */}
          <section className="devp__section">
            <h2>Votos falsos</h2>
            {localRepo ? (
              <>
                <p className="devp__note">Cédulas no banco local: {localRepo.ballotCount()}</p>
                <div className="devp__grid">
                  <button type="button" onClick={() => seed(10)}>
                    + 10 votos
                  </button>
                  <button type="button" onClick={() => seed(40)}>
                    + 40 votos
                  </button>
                  <button type="button" onClick={() => setTallies(tallies ? null : localRepo.peekResults())}>
                    {tallies ? 'Esconder apuração' : 'Ver apuração'}
                  </button>
                  <button type="button" className="is-danger" onClick={clearLocal}>
                    Zerar banco local
                  </button>
                </div>
              </>
            ) : (
              <p className="devp__note">
                Desativado no Supabase para não poluir a votação real. Troque para “Local”.
              </p>
            )}
            {tallies && <Tallies tallies={tallies} />}
          </section>

          {/* ---------- Atalhos ---------- */}
          <section className="devp__section">
            <h2>Ir para a tela</h2>
            <div className="devp__grid">
              {SHORTCUTS.map((s) => (
                <button key={s.to} type="button" onClick={() => navigate(s.to)}>
                  {s.label}
                </button>
              ))}
            </div>
            <p className="devp__note">
              Algumas telas redirecionam de propósito (ex.: votação depois de já ter votado).
            </p>
          </section>
        </aside>
      )}
    </>
  )
}

/** Apuração por categoria, com destaque para vencedor e empates. */
function Tallies({ tallies }: { tallies: VoteTally[] }) {
  return (
    <ol className="devp__tallies">
      {awards.categories.map((c) => {
        const rows = c.nomineeIds
          .map((id) => ({
            id,
            votes: tallies.find((t) => t.categoryId === c.id && t.nomineeId === id)?.votes ?? 0,
          }))
          .sort((a, b) => b.votes - a.votes)
        const top = rows[0]?.votes ?? 0
        const tie = top > 0 && rows.filter((r) => r.votes === top).length > 1
        return (
          <li key={c.id}>
            <strong>{c.title}</strong>
            {tie && <span className="devp__tie"> empate!</span>}
            <span>
              {rows.map((r, i) => (
                <span key={r.id} className={r.votes === top && top > 0 ? 'is-top' : ''}>
                  {i > 0 && ' · '}
                  {getPerson(r.id).name} {r.votes}
                </span>
              ))}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
