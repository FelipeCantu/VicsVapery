/** Inner-page heading block on the deck: a short label, the H1 and an intro. */
export function PageHead({ label, title, intro, children }: { label?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <header className="page-head">
      {label ? <p className="page-head__label" data-reveal="up" data-intro>{label}</p> : null}
      <h1 className="h1 page-head__title" data-split="lines" data-intro>{title}</h1>
      {intro ? <p className="page-head__intro lede" data-reveal="up" data-intro data-delay="0.15">{intro}</p> : null}
      {children}
    </header>
  );
}
