'use client'

import { Fragment, type KeyboardEvent, type Ref } from 'react'
import { CONFIG, HALF, NC, NR, ROWS, isTaken, money, seatId, type Seat } from '@/lib/frame-config'

type Props = {
  mv: number
  ti: number
  seat: Seat | null
  diving: boolean
  planRef: Ref<HTMLDivElement>
  onEnter: (r: number, c: number, btn: HTMLElement) => void
  onReEnter: () => void
}

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
}

const cols = `22px repeat(${HALF},1fr) 18px repeat(${HALF},1fr)`

export function SeatingPlan({ mv, ti, seat, diving, planRef, onEnter, onReEnter }: Props) {
  const film = CONFIG.films[mv]
  const time = CONFIG.times[ti]

  // Arrow keys move focus across open seats on the plan
  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const d = ARROWS[e.key]
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.seat')
    if (!d || !b) return
    e.preventDefault()
    let r = Number(b.dataset.r)
    let c = Number(b.dataset.c)
    for (let i = 0; i < NR * NC; i++) {
      r += d[0]
      c += d[1]
      if (r < 0 || r >= NR || c < 1 || c > NC) return
      const next = e.currentTarget.querySelector<HTMLButtonElement>(`.seat[data-r="${r}"][data-c="${c}"]`)
      if (next && !next.disabled) return next.focus()
    }
  }

  return (
    <section className="plan-sec" id="plan-sec" aria-labelledby="planT" tabIndex={-1}>
      <div className="wrap">
        <div className="eyebrow">Step 2 · Pick a seat</div>
        <h2 id="planT">Choose a seat. Step inside.</h2>
        <p>
          {`${film.title} · ${CONFIG.day.split(' · ')[0]} at ${time} · ${CONFIG.venue.replace(' · ', ', ')} · Adult ${money(CONFIG.price)}`}
        </p>
        <div className="stage">
          <div className={`plan${diving ? ' dive' : ''}`} ref={planRef}>
            <div className="curve" aria-hidden="true">
              SCREEN
            </div>
            <div
              className="rows"
              role="group"
              aria-label="Seating plan. Use arrow keys to move between seats, Enter to step inside."
              onKeyDown={handleKeyDown}
            >
              {ROWS.map((L, r) => (
                <div key={L} className="row" style={{ gridTemplateColumns: cols }}>
                  <span className="rl" aria-hidden="true">
                    {L}
                  </span>
                  {Array.from({ length: NC }, (_, k) => {
                    const c = k + 1
                    const taken = isTaken(r, c, mv, ti)
                    const selected = !!seat && seat.r === r && seat.c === c
                    return (
                      <Fragment key={c}>
                        <button
                          type="button"
                          className="seat"
                          data-r={r}
                          data-c={c}
                          disabled={taken}
                          aria-pressed={selected}
                          aria-label={`Seat ${seatId(r, c)}, ${taken ? 'taken' : 'available. Step into this seat'}`}
                          onClick={(e) => onEnter(r, c, e.currentTarget)}
                        >
                          {c}
                        </button>
                        {k === HALF - 1 && <i />}
                      </Fragment>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="legend" aria-hidden="true">
          <span>
            <i style={{ background: 'var(--seat)' }} />
            Available
          </span>
          <span>
            <i style={{ background: 'var(--taken)', border: '1px solid #4a453c' }} />
            Taken
          </span>
          <span>
            <i style={{ background: 'var(--lime)' }} />
            Your seat
          </span>
        </div>
        <div className="selbar">
          <div>
            <div className="lab">
              Selected seat: <em>{seat ? seatId(seat.r, seat.c) : 'none'}</em>
            </div>
            <small aria-live="polite">
              {seat
                ? `Row ${ROWS[seat.r]}, seat ${seat.c} · ${film.title}, ${time} · ${money(CONFIG.price)} (demo)`
                : 'Tap any open seat to slip into its point of view. Try another until the frame feels just right.'}
            </small>
          </div>
          <button className="btn ghost" type="button" disabled={!seat} onClick={onReEnter}>
            View from this seat
          </button>
        </div>
        <p className="kbd">
          Keyboard: <kbd>Tab</kbd> to the plan, <kbd>←</kbd>
          <kbd>→</kbd>
          <kbd>↑</kbd>
          <kbd>↓</kbd> to move, <kbd>Enter</kbd> to step inside, <kbd>Esc</kbd> to return.
        </p>
      </div>
    </section>
  )
}
