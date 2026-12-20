import Link from 'next/link';
import { money, productSpecs, type Product } from '@/lib/products';
import { NicotineWarning } from '../NicotineWarning';
import { SanityImage } from '../SanityImage';

export function ProductCard({ p, priority = false, sizes = '(max-width: 767px) 50vw, (max-width: 1199px) 33vw, 25vw' }: { p: Product; priority?: boolean; sizes?: string }) {
  const spec = productSpecs(p);
  const meta = [spec.puffs ? `${spec.puffs.toLocaleString('en-US')} puffs` : null, spec.pack ? `${spec.pack} pack` : null, spec.strength].filter(Boolean);
  return (
    <article className={`card${p.inStock ? '' : ' is-out'}`}>
      <Link href={`/shop/${p.slug}`} className="card__link">
        <div className="card__plate">
          <NicotineWarning variant="band" />
          <div className="card__img">
            {p.image ? (
              <SanityImage
                src={p.image.src}
                alt={`${p.title}, product photo`}
                width={p.image.width}
                height={p.image.height}
                sizes={sizes}
                placeholder={p.image.lqip ? 'blur' : 'empty'}
                blurDataURL={p.image.lqip}
                loading={priority ? 'eager' : 'lazy'}
                fetchPriority={priority ? 'high' : undefined}
              />
            ) : (
              <span className="card__noimg">Photo coming soon</span>
            )}
          </div>
          <span className="card__sheen" aria-hidden="true" />
          {!p.inStock && <span className="card__stock">Out of stock</span>}
        </div>
        <div className="card__body">
          <h3 className="card__title"><span>{p.title}</span></h3>
          <p className="card__meta">
            <span className="card__cat">{p.categoryLabel}</span>
            {meta.length > 0 && <span>{meta.join(' / ')}</span>}
          </p>
          <p className="card__price">
            {p.price != null ? money(p.price) : 'Price on request'}
            {p.flavors.length > 1 && <span className="card__flavors">{p.flavors.length} flavors</span>}
          </p>
        </div>
      </Link>
    </article>
  );
}
