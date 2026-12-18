/** Fundo de "palco": luzes coloridas flutuando e holofotes. Só CSS. */
export function Background() {
  return (
    <div className="stage" aria-hidden="true">
      <span className="stage__orb stage__orb--1" />
      <span className="stage__orb stage__orb--2" />
      <span className="stage__orb stage__orb--3" />
      <span className="stage__beam stage__beam--left" />
      <span className="stage__beam stage__beam--right" />
      <span className="stage__dots" />
    </div>
  )
}
