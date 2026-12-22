/* ===================== EDIT ME: films, showtimes & venue ===================== */
export type Film = {
  title: string
  genre: string
  runtime: string
  rating: string
  tagline: string
  bg: string
  deco: string
  /** Visual identity for the film-program card in the picker */
  motif: 'horizon' | 'ember' | 'orchard' | 'relay'
}

export const CONFIG = {
  venue: 'FRAME Riverside · Screen 2',
  day: 'Tonight · Monday',
  price: 14.5,
  currency: '$',
  times: ['4:15 PM', '7:30 PM', '10:00 PM'],
  // One letter per row, front to back (works well for 4–8 rows)
  rows: 'ABCDEF',
  // Even number, split by a centre aisle (works well for 8–12)
  seatsPerRow: 10,
  films: [
    {
      title: 'Afterlight',
      motif: 'horizon',
      genre: 'Sci-fi',
      runtime: '2h 08m',
      rating: '8.1',
      tagline: 'The last sunrise is a signal.',
      bg: 'linear-gradient(170deg,#0b1d3a,#2a1e6e 55%,#d9468f)',
      deco: 'radial-gradient(circle at 70% 30%,#ffe9a8 0 9%,#ffe9a844 10% 22%,transparent 23%)',
    },
    {
      title: 'Salt & Ember',
      motif: 'ember',
      genre: 'Drama',
      runtime: '1h 54m',
      rating: '7.6',
      tagline: 'Some fires never go out.',
      bg: 'linear-gradient(180deg,#f2a65a,#b5412a 70%,#3b1410)',
      deco: 'radial-gradient(ellipse at 50% 100%,#ffd27a 0 20%,transparent 55%)',
    },
    {
      title: 'The Paper Orchard',
      motif: 'orchard',
      genre: 'Fantasy',
      runtime: '1h 47m',
      rating: '7.9',
      tagline: 'Grow a story. Pick a world.',
      bg: 'linear-gradient(180deg,#1f4d3a,#0d2a22)',
      deco: 'repeating-radial-gradient(circle at 50% 30%,#ffffff14 0 2px,transparent 2px 22px)',
    },
    {
      title: 'Midnight Relay',
      motif: 'relay',
      genre: 'Thriller',
      runtime: '1h 41m',
      rating: '7.3',
      tagline: 'Pass it on before dawn.',
      bg: 'linear-gradient(180deg,#14161c,#3a0f1c)',
      deco: 'linear-gradient(115deg,transparent 40%,#c6f43255 41% 43%,transparent 44%)',
    },
  ] satisfies Film[],
}
/* ============================================================================ */

export type Seat = { r: number; c: number }

export const ROWS = CONFIG.rows.split('')
export const NR = ROWS.length
export const NC = CONFIG.seatsPerRow
export const HALF = NC / 2

/* World units ≈ px; screen at z=0, seats at +z */
export const Z0 = 420
export const DZ = 110
export const RISE = 30

export const money = (n: number) => CONFIG.currency + n.toFixed(2)
export const seatId = (r: number, c: number) => ROWS[r] + c

export const sameSeat = (a: Seat | null, b: Seat | null) => !!a && !!b && a.r === b.r && a.c === b.c
export const hasSeat = (list: Seat[], r: number, c: number) => list.some((s) => s.r === r && s.c === c)
export const sortSeats = (list: Seat[]) => [...list].sort((a, b) => a.r - b.r || a.c - b.c)
export const seatList = (list: Seat[]) => sortSeats(list).map((s) => seatId(s.r, s.c)).join(', ')
export const seatCount = (n: number) => `${n} seat${n === 1 ? '' : 's'}`

/** Deterministic "taken" seats per film + showtime */
export const isTaken = (r: number, c: number, mv: number, ti: number) =>
  ((r + 2) * 37 + c * 57 + (ti + mv * 3) * 91) % 11 < 3

export const seatX = (c: number) => (c - (NC + 1) / 2) * 76 + (c > HALF ? 18 : -18)
export const seatZ = (r: number) => Z0 + r * DZ
export const seatY = (r: number) => -RISE * r

const DESC: Record<string, string> = {
  'left-front': 'Up close on the left — huge, dramatic, and angled away from you.',
  'left-mid': 'A side-on angle from the left that gives the frame some drama.',
  'left-back': 'Far back on the left — a wide, relaxed view with a slight angle.',
  'center-front': 'Dead centre and close — the screen fills your whole field of view.',
  'center-mid': 'Centred, immersive, and just far enough back to take it all in.',
  'center-back': 'Back and centred — the whole frame, plus the whole room.',
  'right-front': 'Up close on the right — huge, dramatic, and angled away from you.',
  'right-mid': 'A side-on angle from the right that gives the frame some drama.',
  'right-back': 'Far back on the right — a wide, relaxed view with a slight angle.',
}

export function describeSeat(r: number, c: number) {
  const sideW = Math.max(2, Math.round(NC * 0.3))
  const side = c <= sideW ? 'left' : c > NC - sideW ? 'right' : 'center'
  const depth =
    r <= Math.floor((NR - 1) / 3) ? 'front' : r >= NR - Math.ceil(NR / 3) ? 'back' : 'mid'
  return DESC[`${side}-${depth}`]
}

/** Nearest open seat in a direction: sideways along the row, or the closest open seat in the next row. */
export function findTarget(seat: Seat | null, dr: number, dc: number, mv: number, ti: number): Seat | null {
  if (!seat) return null
  const { r, c } = seat
  if (dc) {
    for (let n = c + dc; n >= 1 && n <= NC; n += dc) if (!isTaken(r, n, mv, ti)) return { r, c: n }
    return null
  }
  const nr = r + dr
  if (nr < 0 || nr >= NR) return null
  for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
    const nc = c + k
    if (nc >= 1 && nc <= NC && !isTaken(nr, nc, mv, ti)) return { r: nr, c: nc }
  }
  return null
}
