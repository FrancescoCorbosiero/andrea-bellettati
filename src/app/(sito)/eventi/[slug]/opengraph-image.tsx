import { notFound } from 'next/navigation';
import { getEvent, getEvents } from '@/lib/content';
import { eventLong } from '@/lib/dates';
import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Un incontro online con Andrea Bellettati';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

/** Una per evento, tutte al build: la data sì, lo stato no (cambia da solo). */
export const dynamicParams = false;
export function generateStaticParams() {
  return getEvents()
    .filter((e) => e.onSite)
    .map((e) => ({ slug: e.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const e = getEvent((await params).slug);
  if (!e) notFound();
  return ogImage({ eyebrow: e.category ?? 'Evento', title: e.title, note: e.date ? eventLong(e.date) : e.whenLabel, tone: 'forest' });
}
