import { notFound } from 'next/navigation';
import { getArticle, getArticles } from '@/lib/content';
import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';

export const alt = 'Un articolo del blog di Andrea Bellettati';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

/** Una per articolo, tutte al build. */
export const dynamicParams = false;
export function generateStaticParams() {
  return getArticles()
    .filter((a) => a.onSite)
    .map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  return ogImage({ eyebrow: a.category, title: a.title });
}
