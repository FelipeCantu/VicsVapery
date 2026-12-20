'use client';
// next/image with Sanity's own CDN doing the resizing (no second optimization pass).
import Image, { type ImageProps } from 'next/image';

const loader: ImageProps['loader'] = ({ src, width, quality }) => {
  const u = new URL(src);
  u.searchParams.set('w', String(width));
  u.searchParams.set('q', String(quality || 75));
  u.searchParams.set('fit', 'max');
  u.searchParams.set('auto', 'format');
  return u.toString();
};

export function SanityImage(props: Omit<ImageProps, 'loader'>) {
  // eslint-disable-next-line jsx-a11y/alt-text
  return <Image {...props} loader={loader} />;
}
