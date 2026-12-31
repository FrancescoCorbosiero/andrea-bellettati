import Link from 'next/link';
import { ArrowIcon, PawIcon } from '@/components/icons';
import { CATEGORY_TONE, type Article } from '@/lib/content-shared';

const TONE_CLASS = {
  peach: 'bg-peach text-ink',
  sage: 'bg-sage text-cream-ink',
  mist: 'bg-sage-mist text-olive',
  ink: 'bg-olive-dark text-peach',
} as const;

/**
 * Card di un articolo. Senza foto è un blocco colorato con la categoria:
 * ogni categoria ha il suo colore, nel blog si riconoscono a colpo d'occhio.
 */
export default function ArticleCard({ article, headingLevel = 'h3' }: { article: Article; headingLevel?: 'h2' | 'h3' }) {
  const tone = TONE_CLASS[CATEGORY_TONE[article.category] ?? 'mist'];
  const comingSoon = article.status === 'coming-soon';
  const href = article.externalUrl ?? (comingSoon ? null : `/articoli/${article.slug}`);
  const H = headingLevel;

  const inner = (
    <>
      {article.cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- cover libera dal frontmatter (percorso in /public)
        <img src={article.cover} alt={article.coverAlt ?? ''} loading="lazy" className="w-[104px] shrink-0 border-r border-ink/10 object-cover sm:aspect-[16/10] sm:w-full sm:border-b sm:border-r-0" />
      ) : (
        <div aria-hidden className={`relative flex w-[104px] shrink-0 items-end overflow-hidden border-r border-ink/10 p-5 sm:aspect-[16/10] sm:w-auto sm:border-b sm:border-r-0 ${tone}`}>
          <span className="relative z-10 hidden font-[family-name:var(--font-poster)] text-[clamp(30px,3.2vw,40px)] uppercase leading-[0.9] sm:block">{article.category}</span>
          <PawIcon size={130} className="absolute -right-3 -top-4 hidden opacity-25 sm:block" />
          <PawIcon size={46} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-35 sm:hidden" />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-4 sm:gap-2.5 sm:p-5 sm:pb-6">
        <p className="text-[12.5px] font-[700] text-ink-mute sm:text-[13px]">
          {article.category} · {comingSoon ? <span className="text-peach-deep">In arrivo</span> : `${article.minutes} min`}
        </p>
        <H className="font-[family-name:var(--font-sans)] text-[18px] font-[800] normal-case leading-[1.12] tracking-[-0.02em] sm:text-[22px] sm:leading-[1.08]">{article.title}</H>
        <p className="line-clamp-2 text-[14.5px] leading-snug text-ink-soft sm:line-clamp-none sm:text-[15.5px] sm:leading-relaxed">{article.excerpt}</p>
        {href && (
          <span className="text-link mt-auto hidden w-fit !text-[15px] sm:inline-flex">
            {article.externalUrl ? 'Apri su Instagram' : 'Approfondisci'} <ArrowIcon size={14} />
          </span>
        )}
      </div>
    </>
  );

  // Sul telefono la card è una riga (tessera a sinistra, testo a destra): più articoli a schermo.
  const cls = 'art slab slab-lift flex h-full flex-row overflow-hidden !rounded-[22px] sm:flex-col sm:!rounded-[24px]';
  if (!href) return <div className={`${cls} opacity-80`}>{inner}</div>;
  return article.externalUrl ? (
    <a href={href} target="_blank" rel="noopener" className={cls} data-tilt>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls} data-tilt>
      {inner}
    </Link>
  );
}
