'use client'

import { Fragment, type KeyboardEvent, type Ref } from 'react'
import {
  CONFIG,
  HALF,
  NC,
  NR,
  ROWS,
  hasSeat,
  isTaken,
  money,
  seatCount,
  seatId,
  seatList,
  type Seat,
} from '@/lib/frame-config'

type Props = {
  mv: number
  ti: number
  seat: Seat | null
  selected: Seat[]
  diving: boolean
  planRef: Ref<HTMLDivElement>
  onSeat: (r: number, c: number, btn: HTMLElement) => void
  onReEnter: () => void
}

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
}

const cols = `22px repeat(${HALF},1fr) 18px repeat(${HALF},1fr)`

export function SeatingPlan({ mv, ti, seat, selected, diving, planRef, onSeat, onReEnter }: Props) {
  const film = CONFIG.films[mv]
  const time = CONFIG.times[ti]
  const n = selected.length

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
              aria-label="Seating plan. Use arrow keys to move between seats. Enter adds a seat and steps inside; Enter on a selected seat removes it."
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
                    const isSelected = hasSeat(selected, r, c)
                    const previewing = !!seat && seat.r === r && seat.c === c
                    return (
                      <Fragment key={c}>
                        <button
                          type="button"
                          className={`seat${previewing ? ' pv' : ''}`}
                          data-r={r}
                          data-c={c}
                          disabled={taken}
                          aria-pressed={isSelected}
                          aria-label={`Seat ${seatId(r, c)}, ${
                            taken
                              ? 'taken'
                              : isSelected
                                ? 'selected. Activate to remove it'
                                : 'available. Add it and step into this seat'
                          }${previewing ? ', last previewed' : ''}`}
                          onClick={(e) => onSeat(r, c, e.currentTarget)}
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
            Your seats
          </span>
          <span>
            <i className="pv-key" />
            Last previewed
          </span>
        </div>
        <div className="selbar">
          <div>
            <div className="lab">
              {n === 1 ? 'Selected seat' : 'Selected seats'}: <em>{n ? seatList(selected) : 'none'}</em>
            </div>
            <small aria-live="polite">
              {n
                ? `${seatCount(n)} · ${film.title}, ${time} · ${n} × ${money(CONFIG.price)} = ${money(n * CONFIG.price)} (demo)`
                : 'Tap any open seat to slip into its point of view. Try another until the frame feels just right.'}
            </small>
          </div>
          <button className="btn ghost" type="button" disabled={!seat} onClick={onReEnter}>
            {seat ? `View from ${seatId(seat.r, seat.c)}` : 'View from this seat'}
          </button>
        </div>
        <p className="kbd">
          Keyboard: <kbd>Tab</kbd> to the plan, <kbd>←</kbd>
          <kbd>→</kbd>
          <kbd>↑</kbd>
          <kbd>↓</kbd> to move, <kbd>Enter</kbd> to add a seat and step inside (again to remove it), <kbd>Esc</kbd> to
          return.
        </p>
      </div>
    </section>
  )
}
