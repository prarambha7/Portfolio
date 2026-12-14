export default function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-night">
      <div className="absolute -left-[10%] -top-[20%] h-[60vmax] w-[60vmax] animate-aurora rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.28),transparent_65%)]" />
      <div className="absolute -right-[20%] top-[10%] h-[55vmax] w-[55vmax] animate-aurora rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.16),transparent_65%)] [animation-delay:-6s]" />
      <div className="absolute -bottom-[30%] left-[15%] h-[55vmax] w-[55vmax] animate-aurora rounded-full bg-[radial-gradient(circle,rgba(251,113,133,0.14),transparent_65%)] [animation-delay:-11s]" />
      <div className="bg-grid absolute inset-0" />
      <div className="bg-noise absolute inset-0 opacity-[0.05]" />
    </div>
  )
}
