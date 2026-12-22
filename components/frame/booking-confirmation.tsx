import type { Ref } from 'react'

export type Booking = {
  film: string
  when: string
  where: string
  seats: string
  count: number
  time: string
  price: string
  total: string
}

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
        [booking.count === 1 ? 'Seat' : `Seats (${booking.count})`, booking.seats],
        ['Adult tickets', `${booking.count} × ${booking.price}`],
        ['Total', `${booking.total} (not charged)`],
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
          This is a demo confirmation. No payment was taken and no tickets were purchased. Films and venue are invented.
        </p>
        <div className="acts">
          <button className="btn ghost" ref={tryRef} type="button" onClick={onTry}>
            Keep exploring seats
          </button>
          <button className="btn" ref={homeRef} type="button" onClick={onHome}>
            Back to start
          </button>
        </div>
      </div>
    </div>
  )
}
