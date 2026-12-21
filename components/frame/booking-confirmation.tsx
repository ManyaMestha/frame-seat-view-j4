import type { Ref } from 'react'

export type Booking = { film: string; when: string; where: string; seat: string; time: string; price: string }

type Props = {
  open: boolean
  booking: Booking | null
  tryRef: Ref<HTMLButtonElement>
  homeRef: Ref<HTMLButtonElement>
  onTry: () => void
  onHome: () => void
}

export function BookingConfirmation({ open, booking, tryRef, homeRef, onTry, onHome }: Props) {
  const rows: [string, string][] = booking
    ? [
        ['Film', booking.film],
        ['When', booking.when],
        ['Where', booking.where],
        ['Seat', booking.seat],
        ['Adult ticket', `${booking.price} (not charged)`],
      ]
    : []

  return (
    <div
      className={`cf${open ? ' on' : ''}`}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="cfT"
      aria-describedby="cfNote"
      aria-hidden={!open}
    >
      <div className="tk">
        <div className="stamp">DEMO · NOT A REAL TICKET</div>
        <h3 id="cfT">{"You're in. (Demo only.)"}</h3>
        <dl>
          {rows.map(([k, v]) => (
            <div key={k} style={{ display: 'contents' }}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="bar" aria-hidden="true" />
        <p id="cfNote">
          This is a demo confirmation. No payment was taken and no ticket was purchased. Films and venue are invented.
        </p>
        <div className="acts">
          <button className="btn ghost" ref={tryRef} type="button" onClick={onTry}>
            Try another seat
          </button>
          <button className="btn" ref={homeRef} type="button" onClick={onHome}>
            Back to start
          </button>
        </div>
      </div>
    </div>
  )
}
