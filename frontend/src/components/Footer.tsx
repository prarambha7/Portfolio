export default function Footer() {
  return (
    <footer className="border-t border-border py-8 px-6 md:px-10">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="font-body text-xs text-muted">
          © {new Date().getFullYear()} Prarambha Khadka — Built with MERN
        </p>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          <span className="font-mono text-xs text-muted">Available for hire</span>
        </div>
      </div>
    </footer>
  )
}