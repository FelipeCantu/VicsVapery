/**
 * A content photo: phones get the 900 px file (enough at any phone DPR), larger screens the 1400 px one.
 * `priority` for a photo in the first screen (it may be the LCP element).
 */
export function Photo({ src, small, alt, priority = false, className }: { src: string; small: string; alt: string; priority?: boolean; className?: string }) {
  return (
    <picture className={className}>
      <source media="(max-width: 767px)" srcSet={small} />
      <img src={src} width={1400} height={933} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />
    </picture>
  );
}
