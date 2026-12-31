import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleCard from '@/components/blog/ArticleCard';
import ArticleToc from '@/components/blog/ArticleToc';
import NewsletterForm from '@/components/blog/NewsletterForm';
import ArticleBody from '@/components/blog/blocks/ArticleBody';
import HeroPattern from '@/components/ui/HeroPattern';
import EventPromo from '@/components/events/EventPromo';
import { ReadingProgress, ShareRow } from '@/components/blog/ArticleTools';
import { ArrowIcon, WhatsAppIcon } from '@/components/icons';
import JsonLd from '@/components/seo/JsonLd';
import { getArticle, getArticles, openEvent, renderArticle } from '@/lib/content';
import { longDate } from '@/lib/dates';
import { breadcrumbLd, pageMetadata } from '@/lib/seo';
import { CONSULENZA_HREF, SITE_URL, absoluteUrl, waLink } from '@/lib/site';

export const dynamicParams = false;
/** Il riquadro del prossimo evento cambia con le date: rigenerata ogni 12 ore. */
export const revalidate = 43200;

export function generateStaticParams() {
  return getArticles()
    .filter((a) => a.onSite)
    .map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: PageProps<'/articoli/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  const a = getArticle(slug);
  if (!a) return {};
  return pageMetadata({ title: a.title, description: a.excerpt, path: `/articoli/${a.slug}`, image: a.cover, imageAlt: a.coverAlt, type: 'article' });
}

export default async function ArticoloPage(props: PageProps<'/articoli/[slug]'>) {
  const { slug } = await props.params;
  const a = getArticle(slug);
  if (!a) notFound();
  const { blocks, headings } = await renderArticle(a.body, a.slug);
  const url = absoluteUrl(`/articoli/${a.slug}`);
  // Il prossimo evento: in fondo a ogni articolo; anche in testa se l'articolo è collegato proprio a lui.
  const event = openEvent();
  const promo = event?.onSite ? event : undefined;

  const others = getArticles().filter((x) => x.slug !== a.slug && x.onSite);
  const related = [...others.filter((x) => x.category === a.category), ...others.filter((x) => x.category !== a.category)].slice(0, 3);

  const articleLd = {
    '@type': 'Article',
    headline: a.title,
    description: a.excerpt,
    datePublished: a.date.toISOString(),
    inLanguage: 'it',
    wordCount: a.words,
    timeRequired: `PT${a.minutes}M`,
    articleSection: a.category,
    ...(a.cover ? { image: absoluteUrl(a.cover) } : {}),
    author: { '@id': `${SITE_URL}/#andrea` },
    mainEntityOfPage: url,
  };

  return (
    <>
      <ReadingProgress />
      <article className="relative isolate pb-[clamp(56px,7vw,96px)] pt-8 lg:pt-12">
        {/* La trama solo dietro alla testata, non lungo tutto l'articolo. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(620px,90vh)]">
          <HeroPattern tone="light" fade="halo" />
        </div>
        <div className="wrap grid grid-cols-[minmax(0,44rem)] justify-center lg:grid-cols-[minmax(0,44rem)_minmax(0,17rem)] lg:gap-x-[clamp(48px,6vw,88px)]">
          <header className="flex max-w-[44rem] flex-col items-start gap-5 lg:col-start-1">
            <Link href="/articoli" className="text-link !border-transparent !text-[15px] text-ink-mute hover:!border-peach">
              <ArrowIcon size={14} className="rotate-180" /> Torna al blog
            </Link>
            <p className="flex flex-wrap items-center gap-2 text-[14px] font-[650] text-ink-mute">
              <span className="pill pill-peach">{a.category}</span>
              {a.minutes} min di lettura · <time dateTime={a.date.toISOString().slice(0, 10)}>{longDate(a.date)}</time>
            </p>
            <h1 className="font-[family-name:var(--font-sans)] text-[clamp(34px,5vw,58px)] font-[800] normal-case leading-[1.03] tracking-[-0.035em]">{a.title}</h1>
            <p className="lead">{a.excerpt}</p>
            {a.cover && (
              // eslint-disable-next-line @next/next/no-img-element -- cover libera dal frontmatter (percorso in /public)
              <img src={a.cover} alt={a.coverAlt ?? ''} className="slab mt-2 aspect-[16/9] w-full rounded-[22px] object-cover" />
            )}
            {promo && a.event === promo.slug && (
              <div className="mt-2 w-full">
                <EventPromo event={promo} compact />
              </div>
            )}
          </header>

          {headings.length >= 3 && (
            <aside className="mt-8 max-w-[44rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-[clamp(120px,12vw,170px)]">
              <div className="lg:sticky lg:top-28">
                <ArticleToc headings={headings} />
              </div>
            </aside>
          )}

          <div className="mt-10 max-w-[44rem] lg:col-start-1">
            <ArticleBody blocks={blocks} />
            <div className="mt-12 border-t border-ink/12 pt-6">
              <ShareRow title={a.title} url={url} />
            </div>
          </div>
        </div>
        {promo && (
          <div className="wrap mt-[clamp(48px,6vw,72px)]" data-reveal>
            <EventPromo event={promo} />
          </div>
        )}
      </article>

      <NewsletterForm />

      {related.length > 0 && (
        <section className="section-tight border-t border-ink/10 bg-sand" aria-labelledby="related-title">
          <div className="wrap">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col items-start gap-4">
                <span className="eyebrow">Continua a leggere</span>
                <h2 id="related-title" className="display-md" data-split>
                  Potrebbero <span className="script">interessarti.</span>
                </h2>
              </div>
              <Link className="btn btn-ghost" href="/articoli">
                Tutti gli articoli <ArrowIcon size={15} />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-reveal="stagger">
              {related.map((r) => (
                <ArticleCard key={r.slug} article={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="on-dark section-tight" style={{ background: 'radial-gradient(60% 70% at 85% 0%, rgb(255 255 255 / 0.14), rgb(255 255 255 / 0) 70%), var(--color-sage)' }}>
        <div className="wrap flex flex-col items-start gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3">
            <h2 className="display-md" data-split>
              Hai una domanda
              <br />
              sul tuo animale?
            </h2>
            <p className="text-[17px] text-cream-ink/85">Il primo confronto è gratuito e senza impegno.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn btn-lg" href={CONSULENZA_HREF}>
              Consulenza gratuita <ArrowIcon size={16} />
            </Link>
            <a className="btn btn-ghost btn-lg" href={waLink(`Ciao Andrea! Ho letto "${a.title}" e avrei una domanda sul mio animale.`)} target="_blank" rel="noopener">
              <WhatsAppIcon size={16} /> Scrivimi su WhatsApp
            </a>
          </div>
        </div>
      </section>
      <JsonLd
        data={[
          articleLd,
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/articoli' },
            { name: a.title, path: `/articoli/${a.slug}` },
          ]),
        ]}
      />
    </>
  );
}
