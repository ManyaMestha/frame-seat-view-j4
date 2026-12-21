'use client'

import type { PointerEvent, Ref } from 'react'
import { Auditorium } from '@/components/frame/auditorium'
import { BookingConfirmation, type Booking } from '@/components/frame/booking-confirmation'
import { CONFIG, NC, NR, ROWS, describeSeat, findTarget, isTaken, seatId, seatZ, type Seat } from '@/lib/frame-config'

type Props = {
  mv: number
  ti: number
  seat: Seat | null
  open: boolean
  booking: Booking | null
  confirmOpen: boolean
  refs: {
    scene: Ref<HTMLDivElement>
    vp: Ref<HTMLDivElement>
    cam: Ref<HTMLDivElement>
    world: Ref<HTMLDivElement>
    back: Ref<HTMLButtonElement>
    choose: Ref<HTMLButtonElement>
    tryAgain: Ref<HTMLButtonElement>
    home: Ref<HTMLButtonElement>
  }
  onLook: (e: PointerEvent<HTMLDivElement>) => void
  onBack: () => void
  onPick: (s: Seat) => void
  onBook: () => void
  onCloseConfirm: () => void
  onHome: () => void
}

const PAD = [
  { cls: 'u', d: [-1, 0], label: 'Nearest open seat one row closer to the screen', icon: '▲' },
  { cls: 'l', d: [0, -1], label: 'Next open seat to the left', icon: '◀' },
  { cls: 'd', d: [1, 0], label: 'Nearest open seat one row further back', icon: '▼' },
  { cls: 'r', d: [0, 1], label: 'Next open seat to the right', icon: '▶' },
] as const

export function TheaterScene({
  mv,
  ti,
  seat,
  open,
  booking,
  confirmOpen,
  refs,
  onLook,
  onBack,
  onPick,
  onBook,
  onCloseConfirm,
  onHome,
}: Props) {
  const film = CONFIG.films[mv]
  const time = CONFIG.times[ti]

  return (
    <div
      className={`scene${open ? ' on' : ''}`}
      ref={refs.scene}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sceneLabel"
      aria-hidden={!open}
      onPointerMove={onLook}
    >
      <h2 className="sr" id="sceneLabel">
        First-person view from your seat
      </h2>
      <div className="vp" ref={refs.vp} aria-hidden="true">
        <div className="cam" ref={refs.cam}>
          <Auditorium mv={mv} ti={ti} seat={seat} worldRef={refs.world} />
        </div>
      </div>
      <div className="vig" />
      <div inert={confirmOpen}>
        <div className="hud top">
          <button className="gb" ref={refs.back} type="button" onClick={onBack}>
            ← Seating plan
          </button>
          <div className="ttl">
            <b>{film.title}</b>
            <span>{`${CONFIG.day}, ${time} · ${CONFIG.venue}`}</span>
          </div>
          <span className="tag">
            <b>DEMO</b> · Simulated view
          </span>
        </div>
        <div className="hud bot">
          <div className="si">
            <div className="lab">
              Seat <em>{seat ? seatId(seat.r, seat.c) : ''}</em>
            </div>
            <div className="sub">
              {seat
                ? `Row ${ROWS[seat.r]} · Seat ${seat.c} · about ${Math.round(seatZ(seat.r) / 55)} m from the screen`
                : ''}
            </div>
            <p aria-live="polite">{seat ? `Seat ${seatId(seat.r, seat.c)}: ${describeSeat(seat.r, seat.c)}` : ''}</p>
          </div>
          <div className="pad" role="group" aria-label="Move to a nearby seat">
            {PAD.map((b) => {
              const target = findTarget(seat, b.d[0], b.d[1], mv, ti)
              return (
                <button
                  key={b.cls}
                  className={`gb ${b.cls}`}
                  type="button"
                  aria-label={b.label}
                  disabled={!target}
                  onClick={() => target && onPick(target)}
                >
                  {b.icon}
                </button>
              )
            })}
          </div>
          <div
            className="mini"
            role="group"
            aria-label="Jump to any seat"
            style={{ gridTemplateColumns: `repeat(${NC},13px)` }}
          >
            {Array.from({ length: NR }, (_, r) =>
              Array.from({ length: NC }, (_, k) => {
                const c = k + 1
                const taken = isTaken(r, c, mv, ti)
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={taken}
                    aria-pressed={!!seat && seat.r === r && seat.c === c}
                    aria-label={`Seat ${seatId(r, c)}, ${taken ? 'taken' : 'available'}`}
                    onClick={() => onPick({ r, c })}
                  />
                )
              }),
            )}
          </div>
          <button className="btn" ref={refs.choose} type="button" onClick={onBook}>
            Book this seat (demo)
          </button>
        </div>
      </div>
      <BookingConfirmation
        open={confirmOpen}
        booking={booking}
        tryRef={refs.tryAgain}
        homeRef={refs.home}
        onTry={onCloseConfirm}
        onHome={onHome}
      />
    </div>
  )
}
