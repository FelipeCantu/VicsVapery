import type { Fact as FactT } from '@/data/site';

/** A fact the owner still has to confirm renders as a quiet "coming soon" note, never a made-up value. */
export function Fact({ fact, href, bare = false }: { fact: FactT; href?: string; bare?: boolean }) {
  if (fact.placeholder) {
    return (
      <span className="fact fact--soon">
        <span className="fact__dot" aria-hidden="true" />
        {bare ? 'Coming soon' : `${fact.label}: coming soon`}
      </span>
    );
  }
  return href ? <a className="fact link" href={href}>{fact.value}</a> : <span className="fact">{fact.value}</span>;
}
