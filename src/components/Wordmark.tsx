/**
 * The logo: "Saltglass" in script, "POOL & SPA" in tracked caps, with a wave underneath.
 */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`}>
      <span className="wordmark__script">Saltglass</span>{' '}
      <span className="wordmark__caps">Pool &amp; Spa</span>
      <svg className="wordmark__wave" viewBox="0 0 120 12" aria-hidden="true" focusable="false">
        <path d="M2 7c9-6 17-6 26 0s17 6 26 0 17-6 26 0 17 6 26 0 9-4 12-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}
