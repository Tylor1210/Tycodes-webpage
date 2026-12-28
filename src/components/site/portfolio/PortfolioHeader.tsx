const links = [
  { href: "#work", label: "Work" },
  { href: "#background", label: "Background" },
  { href: "#contact", label: "Contact" },
];

/** Slim header for /portfolio. The main site header sells services to local businesses, which is the wrong pitch here. */
export default function PortfolioHeader() {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-white/10 bg-[#0b1117]">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5">
        <a href="/" className="flex items-center gap-2.5" aria-label="Tycodes home">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-white/10 font-mono text-[11px] font-bold text-brand-400">
            &lt;/&gt;
          </span>
          <span className="font-semibold tracking-tight">Tycodes</span>
        </a>
        <nav aria-label="Portfolio" className="flex items-center gap-5 text-sm text-slate-300 sm:gap-7">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="py-2 transition-colors hover:text-white">
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
