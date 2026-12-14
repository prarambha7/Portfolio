export default function Marquee({ items }: { items: string[] }) {
  // Two identical halves, so the -50% translate loops without a seam
  const half = [...items, ...items]
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-white/[0.02] py-6 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <ul className="sr-only">
        {items.map(item => <li key={item}>{item}</li>)}
      </ul>
      <div aria-hidden className="flex w-max animate-marquee">
        {[...half, ...half].map((item, i) => (
          <span key={i} className="flex items-center gap-8 pr-8 font-display text-2xl font-semibold uppercase tracking-wide text-soft/60 md:text-4xl">
            {item}
            <span className="text-violet">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
