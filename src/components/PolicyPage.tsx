import Link from 'next/link';

/** Policy text is a DRAFT for the owner and their counsel to review. The badge says so on the page. */
export function PolicyPage({ title, lede, updated = 'December 2026', children }: { title: string; lede: string; updated?: string; children: React.ReactNode }) {
  return (
    <article className="page page--prose">
      <header className="page__head">
        <p className="draft" role="note"><span className="draft__dot" aria-hidden="true" />Draft policy, pending review by the owner</p>
        <h1 className="h1">{title}</h1>
        <p className="page__lede">{lede}</p>
      </header>
      <div className="prose prose--policy">
        {children}
        <p className="prose__updated">Last updated {updated}. Questions? <Link className="link" href="/contact">Contact the shop</Link>.</p>
      </div>
    </article>
  );
}
