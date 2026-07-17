// Dev-only design gallery: renders the same showcase sheet in six distinct looks.
// Click the left or right screen edge (or arrow keys, or the dots) to slide between them.

import { useEffect, useState } from 'react'
import { setQuery } from '../app/url'
import { GALLERY_SHEET } from './gallerySheet'
import { ThemeArcane } from './ThemeArcane'
import { ThemeDungeon } from './ThemeDungeon'
import { ThemeHeraldry } from './ThemeHeraldry'
import { ThemeHoard } from './ThemeHoard'
import { ThemeParchment } from './ThemeParchment'
import { ThemeTavern } from './ThemeTavern'
import './themeGallery.css'

const THEMES = [
  { name: 'Parchment and Ink', Component: ThemeParchment },
  { name: 'Dungeon Stone', Component: ThemeDungeon },
  { name: 'Dragon Hoard', Component: ThemeHoard },
  { name: 'Arcane Sigil', Component: ThemeArcane },
  { name: 'Adventurers Guild', Component: ThemeTavern },
  { name: 'Royal Heraldry', Component: ThemeHeraldry },
]

export function ThemeGallery() {
  const [index, setIndex] = useState(0)
  const go = (delta: number) => setIndex((i) => (i + delta + THEMES.length) % THEMES.length)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') go(-1)
      else if (event.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const current = THEMES[index]!
  const Theme = current.Component

  return (
    <div className="theme-gallery">
      <button
        type="button"
        className="theme-gallery__edge theme-gallery__edge--left"
        aria-label="Previous style"
        onClick={() => go(-1)}
      >
        <span aria-hidden="true">‹</span>
      </button>

      <div className="theme-gallery__stage">
        <Theme sheet={GALLERY_SHEET} />
      </div>

      <button
        type="button"
        className="theme-gallery__edge theme-gallery__edge--right"
        aria-label="Next style"
        onClick={() => go(1)}
      >
        <span aria-hidden="true">›</span>
      </button>

      <div className="theme-gallery__hud">
        <div className="theme-gallery__label">
          {index + 1} of {THEMES.length}: {current.name}
        </div>
        <div className="theme-gallery__dots">
          {THEMES.map((theme, i) => (
            <button
              key={theme.name}
              type="button"
              aria-label={`Show ${theme.name}`}
              aria-current={i === index}
              className={i === index ? 'theme-gallery__dot theme-gallery__dot--active' : 'theme-gallery__dot'}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <button
          type="button"
          className="theme-gallery__exit"
          onClick={() => setQuery({})}
        >
          Exit gallery
        </button>
      </div>
    </div>
  )
}
