import type { Fact as FactT } from '@/data/site';

/** A store fact the owner still has to supply renders as a quiet "coming soon" note, never a fake value. */
export function Fact({ fact, href }: { fact: FactT; href?: string }) {
  if (fact.placeholder) {
    return (
      <span className="fact fact--soon" title={`${fact.value}: the owner will add this soon`}>
        <span className="fact__dot" aria-hidden="true" />
        {fact.value} coming soon
      </span>
    );
  }
  return href ? <a className="fact link" href={href}>{fact.value}</a> : <span className="fact">{fact.value}</span>;
}
