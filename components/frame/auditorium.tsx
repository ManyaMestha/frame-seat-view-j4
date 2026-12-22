import type { CSSProperties, ReactNode, Ref } from 'react'
import { CONFIG, DZ, NC, NR, RISE, hasSeat, isTaken, seatX, seatY, seatZ, type Seat } from '@/lib/frame-config'

function Plane({
  w,
  h,
  tf,
  className,
  style,
  children,
}: {
  w: number
  h: number
  tf: string
  className: string
  style?: CSSProperties
  children?: ReactNode
}) {
  return (
    <div
      className={`pl ${className}`}
      style={{ width: w, height: h, margin: `${-h / 2}px 0 0 ${-w / 2}px`, transform: tf, ...style }}
    >
      {children}
    </div>
  )
}

const depth = seatZ(NR - 1) + DZ + 400
const mid = depth / 2 - 60

type Props = { mv: number; ti: number; seat: Seat | null; selected: Seat[]; worldRef: Ref<HTMLDivElement> }

/** The world's transform is driven imperatively by the camera, so React never sets its style. */
export function Auditorium({ mv, ti, seat, selected, worldRef }: Props) {
  const film = CONFIG.films[mv]
  const rows = Array.from({ length: NR }, (_, r) => r)
  const cols = Array.from({ length: NC }, (_, k) => k + 1)
  // Row A (index 0) is nearest the screen, so only rows with a lower index sit between the viewer and the screen
  const audienceBefore = seat ? seat.r : 0

  return (
    <div className="world" ref={worldRef}>
      <Plane w={1600} h={depth} tf={`translate3d(0,0,${mid}px) rotateX(90deg)`} className="fl" />
      <Plane w={depth} h={700} tf={`translate3d(-800px,-350px,${mid}px) rotateY(90deg)`} className="wl" />
      <Plane w={depth} h={700} tf={`translate3d(800px,-350px,${mid}px) rotateY(-90deg)`} className="wr" />
      <Plane w={1600} h={depth} tf={`translate3d(0,-700px,${mid}px) rotateX(90deg)`} className="ce" />
      <Plane w={1600} h={700} tf="translate3d(0,-350px,-25px)" className="fw" />
      <Plane w={110} h={500} tf="translate3d(-560px,-300px,4px)" className="cu" />
      <Plane w={110} h={500} tf="translate3d(560px,-300px,4px)" className="cu" />
      <Plane
        w={1000}
        h={420}
        tf="translate3d(0,-310px,0)"
        className="scr"
        style={{ background: film.bg, '--deco': film.deco } as CSSProperties}
      >
        <b>{film.title}</b>
        <span>{film.tagline}</span>
      </Plane>
      {rows.map((r) => (
        <div key={r}>
          <Plane w={1560} h={DZ} tf={`translate3d(0,${seatY(r)}px,${seatZ(r)}px) rotateX(90deg)`} className="pf" />
          {r > 0 && (
            <Plane
              w={1560}
              h={RISE}
              tf={`translate3d(0,${seatY(r) + RISE / 2}px,${seatZ(r) - DZ / 2}px)`}
              className="ri"
            />
          )}
          {cols.map((c) => {
            const me = !!seat && seat.r === r && seat.c === c
            const mine = !me && hasSeat(selected, r, c)
            return (
              <Plane
                key={c}
                w={58}
                h={62}
                tf={`translate3d(${seatX(c)}px,${seatY(r) - 31}px,${seatZ(r) + 20}px)`}
                className={`sb${me ? ' me' : mine ? ' mine' : ''}`}
              />
            )
          })}
          {r < audienceBefore &&
            cols.map((c) =>
              isTaken(r, c, mv, ti) ? (
                <Plane
                  key={`p${c}`}
                  w={56}
                  h={90}
                  tf={`translate3d(${seatX(c)}px,${seatY(r) - 55}px,${seatZ(r) + 6}px)`}
                  className="ppl"
                />
              ) : null,
            )}
        </div>
      ))}
    </div>
  )
}
