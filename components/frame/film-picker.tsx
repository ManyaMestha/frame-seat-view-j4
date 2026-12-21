import type { CSSProperties, Ref } from 'react'
import { CONFIG } from '@/lib/frame-config'

type Props = {
  mv: number
  ti: number
  onFilm: (i: number) => void
  onTime: (i: number) => void
  firstFilmRef: Ref<HTMLButtonElement>
}

export function FilmPicker({ mv, ti, onFilm, onTime, firstFilmRef }: Props) {
  return (
    <section className="hero" id="film" aria-labelledby="heroT">
      <div className="wrap">
        <div className="eyebrow">Step 1 · Film &amp; showtime</div>
        <h1 id="heroT">
          Every seat has a <em>different</em> story.
        </h1>
        <p>
          {`Pick a film at ${CONFIG.venue}, then step into the auditorium from any seat and see the screen exactly as you would — before you book. This is a demo: nothing is charged.`}
        </p>
        <div className="movies" role="group" aria-label="Films">
          {CONFIG.films.map((m, i) => (
            <button
              key={m.title}
              ref={i === 0 ? firstFilmRef : undefined}
              type="button"
              className="mv"
              aria-pressed={i === mv}
              aria-label={`${m.title}, ${m.genre}, ${m.runtime}, rated ${m.rating}`}
              onClick={() => onFilm(i)}
            >
              <div className="poster" style={{ background: m.bg, '--deco': m.deco } as CSSProperties}>
                <b>{m.title}</b>
                <span>{m.tagline}</span>
              </div>
              <div className="meta">
                <strong>{m.title}</strong>
                {`${m.genre} · ${m.runtime} · ★ ${m.rating}`}
              </div>
            </button>
          ))}
        </div>
        <div className="times" role="group" aria-label="Showtimes">
          <span>{CONFIG.day}</span>
          {CONFIG.times.map((t, i) => (
            <button key={t} type="button" className="chip" aria-pressed={i === ti} onClick={() => onTime(i)}>
              {t}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
