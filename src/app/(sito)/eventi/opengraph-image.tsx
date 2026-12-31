import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Eventi e webinar di Andrea Bellettati';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({ eyebrow: 'Eventi e webinar', title: 'Impariamo insieme,', note: 'live.', tone: 'forest' });
}
