import { useEffect, useRef } from 'react'
import markSvg from './vaktmatch-mark.svg?raw'

// Hold innholdet stabilt også når demodata gir en ny gjengivelse av toppfeltet.
const markMarkup = { __html: markSvg }

export default function AppBrand({ intro, compact = false }: { intro: boolean; compact?: boolean }) {
  const brand = useRef<HTMLDivElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const introStarted = useRef(false)

  useEffect(() => {
    if (!intro || introStarted.current) return
    const mark = brand.current
    const backdrop = scrim.current
    const tile = mark?.querySelector('[data-brand-tile]')
    if (!mark || !backdrop || !tile || typeof mark.animate !== 'function' || !window.matchMedia) return

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    let finish: (() => void) | undefined
    // React kan rydde opp og kjøre effekten om igjen ved oppstart i utvikling.
    const frame = requestAnimationFrame(() => {
      introStarted.current = true
      if (!motion.matches || document.activeElement !== document.body) return

      // Spill én gang selv om React Activity senere viser toppfeltet på nytt.
      // Flytt det faktiske toppfeltmerket visuelt mens plassen i layouten er reservert.
      const { left, top, width, height } = mark.getBoundingClientRect()
      const viewportWidth = document.documentElement.clientWidth
      const scale = Math.min(1.35, (viewportWidth - 24) / width)
      const x = (viewportWidth - width) / 2 - left
      const y = (window.innerHeight - height) / 2 - top
      const centered = `translate(${x}px, ${y}px) scale(${scale})`
      const tileDuration = 560
      const duration = 1300
      const hold = { offset: tileDuration / duration, easing: 'cubic-bezier(.4, 0, .2, 1)' }
      mark.classList.add('is-introducing')
      const settle = tile.animate([
        { transform: 'translate(5px, -3px) scale(.78)', opacity: .38 },
        { transform: 'translate(-.65px, .65px) scale(1.035)', opacity: 1, offset: .78 },
        { transform: 'none', opacity: 1 },
      ], { duration: tileDuration, easing: 'cubic-bezier(.2, .65, .3, 1)' })
      const glide = mark.animate([
        { transform: centered }, { transform: centered, ...hold }, { transform: 'none' },
      ], duration)
      const reveal = backdrop.animate([
        { opacity: 1 }, { opacity: 1, ...hold }, { opacity: 0 },
      ], duration)

      const listeners = new AbortController()
      const stop = () => {
        listeners.abort()
        mark.classList.remove('is-introducing')
        settle.cancel()
        glide.cancel()
        reveal.cancel()
      }

      const options = { signal: listeners.signal }
      glide.addEventListener('finish', stop, options)
      motion.addEventListener('change', stop, options)
      window.addEventListener('focusin', stop, options)
      for (const event of ['pointerdown', 'click', 'keydown', 'wheel', 'scroll', 'resize']) {
        window.addEventListener(event, stop, { ...options, capture: true, passive: true })
      }
      finish = stop
    })

    return () => {
      cancelAnimationFrame(frame)
      finish?.()
    }
  }, [intro])

  return <>
    <div className="app-brand" ref={brand}>
      <span className="app-brand-mark" aria-hidden="true" dangerouslySetInnerHTML={markMarkup} />
      <div className="app-brand-copy">
        <strong className="wordmark">VaktMatch</strong>
        {!compact && <span>Beslutningsstøtte ved fravær</span>}
      </div>
    </div>
    {intro && <div className="brand-intro-scrim" ref={scrim} aria-hidden="true" />}
  </>
}
