/**
 * A section's headline rises into place the first time it scrolls into view. A headline
 * already on screen when the page opens stays as it is. Never with reduced motion.
 * The styles are `.rv` and `.rv-in` in src/ui/navy.css.
 */
export function revealHeadlines(selector = 'main h2'): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return () => {}
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('rv-in')
        io.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  )
  for (const h of document.querySelectorAll<HTMLElement>(selector)) {
    if (h.getBoundingClientRect().top < window.innerHeight * 0.9) continue
    h.classList.add('rv')
    io.observe(h)
  }
  return () => io.disconnect()
}
