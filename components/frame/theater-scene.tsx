'use client'

import type { PointerEvent, Ref } from 'react'
import { Auditorium } from '@/components/frame/auditorium'
import { BookingConfirmation, type Booking } from '@/components/frame/booking-confirmation'
import {
  CONFIG,
  NC,
  NR,
  ROWS,
  describeSeat,
  findTarget,
  hasSeat,
  isTaken,
  money,
  seatCount,
  seatId,
  seatList,
  seatZ,
  type Seat,
} from '@/lib/frame-config'

type Props = {
  mv: number
  ti: number
  seat: Seat | null
  selected: Seat[]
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
  onToggle: () => void
  onBook: () => void
  onCloseConfirm: () => void
  onHome: () => void
}

const PAD = [
  { cls: 'u', d: [-1, 0], label: 'Preview the nearest open seat one row closer to the screen', icon: '▲' },
  { cls: 'l', d: [0, -1], label: 'Preview the next open seat to the left', icon: '◀' },
  { cls: 'd', d: [1, 0], label: 'Preview the nearest open seat one row further back', icon: '▼' },
  { cls: 'r', d: [0, 1], label: 'Preview the next open seat to the right', icon: '▶' },
] as const

export function TheaterScene({
  mv,
  ti,
  seat,
  selected,
  open,
  booking,
  confirmOpen,
  refs,
  onLook,
  onBack,
  onPick,
  onToggle,
  onBook,
  onCloseConfirm,
  onHome,
}: Props) {
  const film = CONFIG.films[mv]
  const time = CONFIG.times[ti]
  const id = seat ? seatId(seat.r, seat.c) : ''
  const inBooking = !!seat && hasSeat(selected, seat.r, seat.c)
  const n = selected.length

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
        First-person view from the previewed seat
      </h2>
      <div className="vp" ref={refs.vp} aria-hidden="true">
        <div className="cam" ref={refs.cam}>
          <Auditorium mv={mv} ti={ti} seat={seat} selected={selected} worldRef={refs.world} />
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
            <div className="pv-tag">{inBooking ? 'Previewing · in your booking' : 'Previewing · not selected'}</div>
            <div className="lab">
              Seat <em>{id}</em>
            </div>
            <div className="sub">
              {seat
                ? `Row ${ROWS[seat.r]} · Seat ${seat.c} · about ${Math.round(seatZ(seat.r) / 55)} m from the screen`
                : ''}
            </div>
            <p aria-live="polite">{seat ? `Seat ${id}: ${describeSeat(seat.r, seat.c)}` : ''}</p>
            <div className="picked" aria-live="polite">
              {n
                ? `Your seats: ${seatList(selected)} · ${n} × ${money(CONFIG.price)} = ${money(n * CONFIG.price)}`
                : 'No seats selected yet.'}
            </div>
          </div>
          <div className="pad" role="group" aria-label="Preview a nearby seat">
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
            aria-label="Preview any seat"
            style={{ gridTemplateColumns: `repeat(${NC},13px)` }}
          >
            {Array.from({ length: NR }, (_, r) =>
              Array.from({ length: NC }, (_, k) => {
                const c = k + 1
                const taken = isTaken(r, c, mv, ti)
                const isSelected = hasSeat(selected, r, c)
                const previewing = !!seat && seat.r === r && seat.c === c
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={previewing ? 'pv' : undefined}
                    disabled={taken}
                    aria-pressed={isSelected}
                    aria-current={previewing ? 'true' : undefined}
                    aria-label={`Seat ${seatId(r, c)}, ${taken ? 'taken' : isSelected ? 'selected' : 'available'}${previewing ? ', previewing' : ''}`}
                    onClick={() => onPick({ r, c })}
                  />
                )
              }),
            )}
          </div>
          <div className="scene-acts">
            <button className="gb" type="button" disabled={!seat} onClick={onToggle} aria-pressed={inBooking}>
              {inBooking ? `Remove ${id}` : `Add ${id}`}
            </button>
            <button className="btn" ref={refs.choose} type="button" disabled={!n} onClick={onBook}>
              {n ? `Book ${seatCount(n)} · ${money(n * CONFIG.price)} (demo)` : 'Add a seat to book (demo)'}
            </button>
          </div>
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
