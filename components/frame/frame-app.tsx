'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { FilmPicker } from '@/components/frame/film-picker'
import { SeatingPlan } from '@/components/frame/seating-plan'
import { SiteFooter, SiteHeader, Toast } from '@/components/frame/site-chrome'
import { TheaterScene } from '@/components/frame/theater-scene'
import type { Booking } from '@/components/frame/booking-confirmation'
import {
  CONFIG,
  DZ,
  NR,
  RISE,
  findTarget,
  hasSeat,
  isTaken,
  money,
  seatList,
  seatX,
  seatY,
  seatZ,
  type Seat,
} from '@/lib/frame-config'

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
}

export function FrameApp() {
  const [mv, setMv] = useState(0)
  const [ti, setTi] = useState(1)
  // `seat` is the seat being previewed; `selected` is the group booking
  const [seat, setSeat] = useState<Seat | null>(null)
  const [selected, setSelected] = useState<Seat[]>([])
  const [sceneOpen, setSceneOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [booking, setBooking] = useState<Booking | null>(null)
  const [toast, setToast] = useState({ message: '', visible: false })

  const planRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const vpRef = useRef<HTMLDivElement>(null)
  const camRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const chooseRef = useRef<HTMLButtonElement>(null)
  const tryRef = useRef<HTMLButtonElement>(null)
  const homeRef = useRef<HTMLButtonElement>(null)
  const firstFilmRef = useRef<HTMLButtonElement>(null)
  const perspective = useRef(900)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3400)
  }, [])

  // Yaw toward the screen and pitch up to it from the given eye position
  const setCam = useCallback((x: number, z: number, cy: number) => {
    const world = worldRef.current
    if (!world) return
    const d = Math.hypot(x, z)
    const th = -Math.atan2(x, z) * 0.9
    const ph = Math.atan2(310 + cy, d) * 0.8
    const k = 57.3
    world.style.transform = `translate3d(0,0,${perspective.current}px) rotateX(${ph * k}deg) rotateY(${th * k}deg) translate3d(${-x}px,${-cy}px,${-z}px)`
  }, [])

  const goCam = useCallback((s: Seat) => setCam(seatX(s.c), seatZ(s.r), seatY(s.r) - 82), [setCam])

  const seatButton = (s: Seat) =>
    planRef.current?.querySelector<HTMLButtonElement>(`.seat[data-r="${s.r}"][data-c="${s.c}"]`) ?? null

  // The reveal circle and the plan's zoom both grow out of the clicked seat
  function setOrigin(btn: HTMLElement) {
    const plan = planRef.current
    const scene = sceneRef.current
    if (!plan || !scene) return
    const b = btn.getBoundingClientRect()
    const pr = plan.getBoundingClientRect()
    const ox = b.left + b.width / 2
    const oy = b.top + b.height / 2
    plan.style.transformOrigin = `${ox - pr.left}px ${oy - pr.top}px`
    scene.style.setProperty('--ox', `${ox}px`)
    scene.style.setProperty('--oy', `${oy}px`)
  }

  function toggleOnPlan(r: number, c: number, btn: HTMLElement) {
    if (sceneOpen) return
    if (hasSeat(selected, r, c)) {
      const rest = selected.filter((s) => s.r !== r || s.c !== c)
      setSelected(rest)
      if (seat && seat.r === r && seat.c === c) setSeat(rest[rest.length - 1] ?? null)
      return
    }
    setSelected([...selected, { r, c }])
    enter(r, c, btn)
  }

  function toggleCurrent() {
    if (!seat) return
    setSelected((list) =>
      hasSeat(list, seat.r, seat.c) ? list.filter((s) => s.r !== seat.r || s.c !== seat.c) : [...list, seat],
    )
  }

  function enter(r: number, c: number, btn: HTMLElement) {
    if (sceneOpen) return
    btn.scrollIntoView({ block: 'nearest' })
    setOrigin(btn)
    const P = Math.round(Math.min(900, Math.max(340, window.innerWidth * 0.62)))
    perspective.current = P
    if (vpRef.current) vpRef.current.style.perspective = `${P}px`
    if (camRef.current) camRef.current.style.transform = `translate3d(0,0,${P}px) translate3d(0,0,${-P}px)`
    const world = worldRef.current
    if (world) {
      world.style.transition = 'none'
      // Start in the back aisle, then glide to the seat
      setCam(0, seatZ(NR - 1) + DZ * 3.5, -(150 + RISE * (NR - 1)))
      void world.offsetWidth
    }
    const next = { r, c }
    setSeat(next)
    setSceneOpen(true)
    requestAnimationFrame(() => {
      if (world) world.style.transition = 'transform 2.8s cubic-bezier(.25,.6,.15,1) .4s'
      goCam(next)
    })
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(() => backRef.current?.focus({ preventScroll: true }), reduced ? 50 : 1300)
  }

  function leave() {
    setConfirmOpen(false)
    const b = seat && seatButton(seat)
    if (b) setOrigin(b)
    setSceneOpen(false)
    returnFocus.current = b
  }

  function pick(s: Seat) {
    setSeat(s)
    if (worldRef.current) worldRef.current.style.transition = 'transform 1.5s cubic-bezier(.45,0,.2,1)'
    goCam(s)
  }

  function changeShowing(nextMv: number, nextTi: number) {
    setMv(nextMv)
    setTi(nextTi)
    const lost = selected.filter((s) => isTaken(s.r, s.c, nextMv, nextTi))
    const kept = selected.filter((s) => !isTaken(s.r, s.c, nextMv, nextTi))
    if (lost.length) {
      setSelected(kept)
      showToast(
        `${seatList(lost)} ${lost.length === 1 ? 'is' : 'are'} taken at this showing — removed from your selection.`,
      )
    }
    if (seat && isTaken(seat.r, seat.c, nextMv, nextTi)) setSeat(kept[kept.length - 1] ?? null)
  }

  function book() {
    if (!selected.length) return
    const film = CONFIG.films[mv]
    setBooking({
      film: film.title,
      when: `${CONFIG.day}, ${CONFIG.times[ti]}`,
      where: CONFIG.venue,
      seats: seatList(selected),
      count: selected.length,
      time: CONFIG.times[ti],
      price: money(CONFIG.price),
      total: money(selected.length * CONFIG.price),
    })
    setConfirmOpen(true)
  }

  function closeConfirm() {
    setConfirmOpen(false)
  }

  function goHome() {
    leave()
    setSeat(null)
    setSelected([])
    window.scrollTo({ top: 0 })
    returnFocus.current = firstFilmRef.current
  }

  function look(e: PointerEvent<HTMLDivElement>) {
    if (confirmOpen || !camRef.current) return
    const x = e.clientX / window.innerWidth - 0.5
    const y = e.clientY / window.innerHeight - 0.5
    const P = perspective.current
    camRef.current.style.transform = `translate3d(0,0,${P}px) rotateX(${-y * 8}deg) rotateY(${x * 14}deg) translate3d(0,0,${-P}px)`
  }

  function showTickets() {
    showToast(
      booking
        ? `Demo booking: ${booking.film}, ${booking.time}, ${booking.count === 1 ? 'seat' : 'seats'} ${booking.seats} · ${booking.total} — not real tickets.`
        : 'No demo tickets yet — pick a seat to try it.',
    )
  }

  // Focus can only move back into the page once it is no longer inert
  const returnFocus = useRef<HTMLElement | null>(null)
  useEffect(() => {
    document.body.classList.toggle('lock', sceneOpen)
    if (!sceneOpen && returnFocus.current) {
      returnFocus.current.focus({ preventScroll: true })
      returnFocus.current = null
    }
  }, [sceneOpen])

  // Move focus into the confirmation when it opens, and back to the booking button when it closes
  const wasConfirmOpen = useRef(false)
  useEffect(() => {
    if (confirmOpen) tryRef.current?.focus()
    else if (wasConfirmOpen.current && sceneOpen) chooseRef.current?.focus({ preventScroll: true })
    wasConfirmOpen.current = confirmOpen
  }, [confirmOpen, sceneOpen])

  // Scene keyboard controls: Esc to return, arrows to hop seats, Tab trapped in the confirmation
  const handlers = useRef({ leave, closeConfirm, pick })
  handlers.current = { leave, closeConfirm, pick }
  useEffect(() => {
    if (!sceneOpen) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        return confirmOpen ? handlers.current.closeConfirm() : handlers.current.leave()
      }
      if (confirmOpen) {
        if (e.key === 'Tab') {
          const f = [tryRef.current, homeRef.current]
          const i = f.indexOf(document.activeElement as HTMLButtonElement)
          e.preventDefault()
          f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus()
        }
        return
      }
      const d = ARROWS[e.key]
      if (d && !(e.target as HTMLElement).closest('.mini')) {
        e.preventDefault()
        const t = findTarget(seat, d[0], d[1], mv, ti)
        if (t) handlers.current.pick(t)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sceneOpen, confirmOpen, seat, mv, ti])

  return (
    <div className="frame">
      <a className="skip" href="#plan-sec">
        Skip to seating plan
      </a>
      <div inert={sceneOpen}>
        <SiteHeader onTickets={showTickets} />
        <main>
          <FilmPicker
            mv={mv}
            ti={ti}
            onFilm={(i) => changeShowing(i, ti)}
            onTime={(i) => changeShowing(mv, i)}
            firstFilmRef={firstFilmRef}
          />
          <SeatingPlan
            mv={mv}
            ti={ti}
            seat={seat}
            selected={selected}
            diving={sceneOpen}
            planRef={planRef}
            onSeat={toggleOnPlan}
            onReEnter={() => {
              const b = seat && seatButton(seat)
              if (seat && b) enter(seat.r, seat.c, b)
            }}
          />
        </main>
        <SiteFooter />
      </div>
      <TheaterScene
        mv={mv}
        ti={ti}
        seat={seat}
        selected={selected}
        open={sceneOpen}
        booking={booking}
        confirmOpen={confirmOpen}
        refs={{
          scene: sceneRef,
          vp: vpRef,
          cam: camRef,
          world: worldRef,
          back: backRef,
          choose: chooseRef,
          tryAgain: tryRef,
          home: homeRef,
        }}
        onLook={look}
        onBack={leave}
        onPick={pick}
        onToggle={toggleCurrent}
        onBook={book}
        onCloseConfirm={closeConfirm}
        onHome={goHome}
      />
      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}
