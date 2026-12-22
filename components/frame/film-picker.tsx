import type { Ref } from 'react'
import { Star } from 'lucide-react'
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
          Choose a film, find your seat, then step into the auditorium and see the screen from your spot—before you
          book.
        </p>
        <div className="movies" role="group" aria-label="Films">
          {CONFIG.films.map((m, i) => (
            <button
              key={m.title}
              ref={i === 0 ? firstFilmRef : undefined}
              type="button"
              className="fp-card"
              aria-pressed={i === mv}
              aria-label={`${m.title}, ${m.genre}, ${m.runtime}, rated ${m.rating}`}
              onClick={() => onFilm(i)}
            >
              <span className="fp-poster" data-motif={m.motif}>
                <span className="fp-head">
                  <span>{m.genre}</span>
                  <span>FRAME</span>
                </span>
                <span className="fp-art" aria-hidden="true" />
                <span className="fp-title">{m.title}</span>
                <span className="fp-tag">{m.tagline}</span>
              </span>
              <span className="fp-meta">
                <span className="fp-name">{m.title}</span>
                <span className="fp-facts">
                  <span>{m.genre}</span>
                  <span>{m.runtime}</span>
                  <span className="fp-rating">
                    <Star aria-hidden="true" />
                    {m.rating}
                  </span>
                </span>
                <span className="fp-state">{i === mv ? 'Selected' : 'Select film'}</span>
              </span>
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
