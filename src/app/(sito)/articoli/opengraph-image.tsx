import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Il blog di Andrea Bellettati: senza slogan, con metodo';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ eyebrow: 'Il blog', title: 'Senza slogan.', note: 'Con metodo.' });
}
