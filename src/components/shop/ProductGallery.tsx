'use client';
// Product photo on a fog plate. Pointer: a loupe that follows the cursor (a clear circle on glass).
// Sanity holds one photo per product today; more images would slot in as thumbnails here.
import { useRef } from 'react';
import { NicotineWarning } from '../NicotineWarning';
import { SanityImage } from '../SanityImage';

export function ProductGallery({ title, image }: { title: string; image: { src: string; width: number; height: number; lqip?: string } | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--lx', `${((e.clientX - r.left) / r.width) * 100}%`);
    ref.current.style.setProperty('--ly', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <div className="gallery">
      <div ref={ref} className="gallery__plate" onPointerMove={move}>
        <NicotineWarning variant="band" />
        {image ? (
          <>
            <SanityImage
              className="gallery__img"
              src={image.src}
              alt={`${title}, product photo`}
              width={image.width}
              height={image.height}
              sizes="(max-width: 899px) 100vw, 46vw"
              placeholder={image.lqip ? 'blur' : 'empty'}
              blurDataURL={image.lqip}
              loading="eager"
              fetchPriority="high"
            />
            <div className="gallery__loupe" aria-hidden="true">
              <SanityImage src={image.src} alt="" width={image.width} height={image.height} sizes="(max-width: 899px) 100vw, 92vw" />
            </div>
          </>
        ) : (
          <span className="card__noimg">Photo coming soon</span>
        )}
      </div>
    </div>
  );
}
