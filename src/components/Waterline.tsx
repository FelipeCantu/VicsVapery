/** The mosaic tile band where water meets the deck (from the flyer's tile pattern). Decorative. */
export function Waterline({ className = '' }: { className?: string }) {
  return <div className={`waterline ${className}`} aria-hidden="true" />;
}
