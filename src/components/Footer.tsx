/** Official home pages, in Hebrew. */
const PARTNERS = [
  { name: 'Ariel University', mark: '/logos/ariel-mark.webp', url: 'https://www.ariel.ac.il/' },
  { name: 'Israel Antiquities Authority', mark: '/logos/iaa-mark.webp', url: 'https://www.iaa.org.il/' },
]

export function Footer() {
  return (
    <footer className="wrap pt-6 pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      {/* The right margin keeps the links clear of the floating menu button. */}
      <ul className="mr-16 flex flex-wrap items-center gap-x-8 gap-y-2">
        {PARTNERS.map(({ name, mark, url }) => (
          <li key={name}>
            <a
              href={url}
              target="_blank"
              rel="noopener"
              className="group flex min-h-12 items-center gap-3 text-[1.0625rem] leading-tight font-medium transition hover:text-mark active:scale-[0.97]"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-md bg-[#f5f4f1] p-1.5 transition-transform group-hover:-translate-y-0.5">
                <img src={mark} alt="" className="max-h-full max-w-full" />
              </span>
              <span>
                {name}
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-5 mr-16 text-base text-muted">Predictions are estimates from machine-learning models and may be wrong.</p>
    </footer>
  )
}
