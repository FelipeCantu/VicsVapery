import { NICOTINE_WARNING } from '@/data/site';

/** FDA required nicotine statement. `band` sits on top of product imagery (20% of the area rule). */
export function NicotineWarning({ variant = 'box' }: { variant?: 'box' | 'band' }) {
  return (
    <p className={`nic nic--${variant}`}>
      <strong>WARNING:</strong> {NICOTINE_WARNING.replace(/^WARNING:\s*/, '')}
    </p>
  );
}
