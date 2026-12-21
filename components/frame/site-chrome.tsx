import { CONFIG } from '@/lib/frame-config'

export function SiteHeader({ onTickets }: { onTickets: () => void }) {
  return (
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href="#film">
          <span className="logo" aria-hidden="true">
            F
          </span>
          FRAME
        </a>
        <span className="demo">DEMO</span>
        <nav className="site-nav" aria-label="Main">
          <a className="opt" href="#film">
            Now showing
          </a>
          <a className="opt" href="#plan-sec">
            Seating plan
          </a>
          <button className="tix" type="button" onClick={onTickets}>
            <span className="long">Your </span>demo tickets
          </button>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="brand">
        <span className="logo" aria-hidden="true">
          F
        </span>
        FRAME
      </div>
      <span>
        {`A design prototype with invented films and a sample venue (${CONFIG.venue}). Booking is a demo — no payment is taken and no real tickets are sold.`}
      </span>
    </footer>
  )
}

export function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div className={`toast${visible ? ' on' : ''}`} role="status" aria-live="polite">
      {message}
    </div>
  )
}
