import fs from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import matter from 'gray-matter';
import { z } from 'zod';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';

/* =====================================================================
   Contenuti in Markdown: Andrea aggiunge articoli ed eventi senza toccare
   codice. src/content/articoli/*.md e src/content/eventi/*.md; il nome del
   file è lo slug della pagina. Lo schema è quello del sito Astro.
   Gira solo sul server (legge il disco al build).
   ===================================================================== */

const ROOT = path.join(process.cwd(), 'src/content');

const articleSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  excerpt: z.string(),
  category: z.string(),
  cover: z.string().optional(),
  coverAlt: z.string().optional(),
  placeholderLabel: z.string().optional(),
  featured: z.boolean().default(false),
  /** published = pagina sul sito; coming-soon = card "In arrivo". */
  status: z.enum(['published', 'coming-soon']).default('published'),
  /** Se presente, i link puntano qui (es. Instagram) invece che alla pagina. */
  externalUrl: z.url().optional(),
  /** true = fuori dal sito (niente pagina, elenchi, sitemap, RSS). Il file resta. */
  hidden: z.boolean().default(false),
  /** Slug dell'evento collegato: se è in programma, l'articolo lo mette in evidenza in alto. */
  event: z.string().optional(),
});

const eventSchema = z.object({
  title: z.string(),
  excerpt: z.string(),
  subtitle: z.string().optional(),
  date: z.coerce.date().optional(),
  /** Etichetta quando non c'è una data ("Su richiesta", "In arrivo"). */
  whenLabel: z.string().optional(),
  category: z.string().optional(),
  cover: z.string().optional(),
  coverAlt: z.string().optional(),
  placeholderLabel: z.string().optional(),
  featured: z.boolean().default(false),
  status: z.enum(['upcoming', 'on-request', 'coming-soon', 'past']).default('upcoming'),
  statusLabel: z.string().optional(),
  free: z.boolean().default(true),
  duration: z.string().optional(),
  locationLabel: z.string().optional(),
  collab: z.string().optional(),
  tags: z.array(z.string()).default([]),
  /** Testo WhatsApp precompilato per "Riserva il tuo posto". */
  reserveWaText: z.string().optional(),
  /** Modulo d'iscrizione (es. Google Moduli): se c'è, sostituisce WhatsApp. */
  reserveUrl: z.url().optional(),
  externalUrl: z.url().optional(),
  internalUrl: z.string().optional(),
});

export type ArticleData = z.infer<typeof articleSchema>;
export type EventData = z.infer<typeof eventSchema>;

export type { Article, ArticleBlock, EventEntry, Heading, QuizCard } from './content-shared';
export { CATEGORY_TONE } from './content-shared';
import type { Article, ArticleBlock, EventEntry, Heading, QuizCard } from './content-shared';

function readDir<T>(dir: string, schema: z.ZodType<T>): (T & { slug: string; body: string })[] {
  const full = path.join(ROOT, dir);
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(full, file), 'utf8');
      const { data, content } = matter(raw);
      const parsed = schema.safeParse(data);
      if (!parsed.success) {
        throw new Error(`Frontmatter non valido in src/content/${dir}/${file}: ${parsed.error.message}`);
      }
      return { ...parsed.data, slug: file.replace(/\.md$/, ''), body: content };
    });
}

export const getArticles = cache((): Article[] =>
  readDir('articoli', articleSchema)
    .filter((a) => !a.hidden)
    .map((a) => {
      const words = a.body.trim().split(/\s+/).length;
      return {
        ...a,
        words,
        minutes: Math.max(1, Math.round(words / 200)),
        onSite: a.status === 'published' && !a.externalUrl,
      };
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime()),
);

export const getArticle = (slug: string) => getArticles().find((a) => a.slug === slug && a.onSite);

/** Eventi: prima quelli in programma (per data), poi gli altri. */
export const getEvents = cache((): EventEntry[] =>
  readDir('eventi', eventSchema)
    .map((e) => ({ ...e, onSite: !e.externalUrl && !e.internalUrl }))
    // Un evento "in programma" con la data già passata diventa "già svolto" da solo.
    .map((e) =>
      e.status === 'upcoming' && e.date && e.date.getTime() < Date.now() ? { ...e, status: 'past' as const, statusLabel: 'Già svolto' } : e,
    )
    .sort((a, b) => {
      const rank = (e: EventEntry) => ({ upcoming: 0, 'coming-soon': 1, 'on-request': 2, past: 3 })[e.status];
      return rank(a) - rank(b) || (a.date?.getTime() ?? Infinity) - (b.date?.getTime() ?? Infinity);
    }),
);

export const getEvent = (slug: string) => getEvents().find((e) => e.slug === slug && e.onSite);

/** Il prossimo incontro: il primo in programma con data futura, altrimenti "in arrivo" o "su richiesta". */
export function nextEvent(now = Date.now()): EventEntry | undefined {
  const all = getEvents();
  return (
    all.find((e) => e.status === 'upcoming' && e.date && e.date.getTime() >= now) ??
    all.find((e) => e.status === 'coming-soon') ??
    all.find((e) => e.status === 'on-request')
  );
}

/** Un evento in programma con la data ancora da venire (quello da spingere). */
export function isOpenEvent(e: EventEntry | undefined, now = Date.now()): e is EventEntry & { date: Date } {
  return !!e && e.status === 'upcoming' && !!e.date && e.date.getTime() >= now;
}

/** Il prossimo incontro solo se è davvero in programma: per il banner e le pagine del blog. */
export function openEvent(now = Date.now()): (EventEntry & { date: Date }) | undefined {
  const e = nextEvent(now);
  return isOpenEvent(e, now) ? e : undefined;
}

/** Dove porta un evento: la sua pagina, un link esterno o interno. */
export function eventHref(e: EventEntry): { href: string; external: boolean } {
  if (e.externalUrl) return { href: e.externalUrl, external: true };
  if (e.internalUrl) return { href: e.internalUrl, external: false };
  return { href: `/eventi/${e.slug}`, external: false };
}

/* ── Markdown → HTML, con l'indice dei titoli di secondo livello ────── */

type HastNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[]; value?: string };

const textOf = (n: HastNode): string => (n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(textOf).join(''));

export async function renderMarkdown(md: string): Promise<{ html: string; headings: Heading[] }> {
  const headings: Heading[] = [];
  const collect = () => (tree: HastNode) => {
    for (const node of tree.children ?? []) {
      if (node.type === 'element' && node.tagName === 'h2') {
        headings.push({ id: String(node.properties?.id ?? ''), text: textOf(node) });
      }
    }
  };
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(collect)
    .use(rehypeStringify)
    .process(md);
  return { html: String(file), headings };
}

/* ── Articoli con i blocchi speciali ──────────────────────────────────
   Dentro il Markdown, un recinto con il nome del blocco:

   ```carte                      gioco "si può o non si può" (una carta per riga)
   no | Panettone | con uvetta | Contiene uvetta, tossica anche in poche quantità.
   sì | Carota cruda | a bastoncini | Al naturale va bene.
   ```

   ```checklist                  lista da spuntare, ricordata dal browser
   - Ciotole per acqua e cibo
   ```

   ```avviso                     riquadro in evidenza (Markdown dentro)
   **Ha mangiato qualcosa della lista rossa?** Chiama subito il veterinario.
   ```

   ```schede                     griglia di schede: ogni "### Titolo" ne apre una
   ### Un angolo tutto suo
   Una stanza tranquilla…
   ```

   Il resto è Markdown normale. Andrea scrive, il sito impagina. */

const FENCE = /^```(carte|checklist|avviso|schede)[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm;

const parseCards = (body: string, where: string): QuizCard[] =>
  body
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [verdict, title, hint, answer] = line.split('|').map((x) => x.trim());
      const v = verdict?.toLowerCase();
      if (!title || !answer || !(v === 'sì' || v === 'si' || v === 'no')) {
        throw new Error(`Carta non valida in ${where}: "${line}" (serve: sì|no | nome | sotto il nome | risposta)`);
      }
      return { ok: v !== 'no', title, hint: hint ?? '', answer };
    });

export async function renderArticle(md: string, slug: string): Promise<{ blocks: ArticleBlock[]; headings: Heading[] }> {
  const blocks: ArticleBlock[] = [];
  const headings: Heading[] = [];
  const seen = new Set<string>();
  const addHtml = async (chunk: string) => {
    if (!chunk.trim()) return;
    const r = await renderMarkdown(chunk);
    for (const h of r.headings) {
      if (seen.has(h.id)) continue;
      seen.add(h.id);
      headings.push(h);
    }
    blocks.push({ kind: 'html', html: r.html });
  };
  let last = 0;
  let lists = 0;
  for (const m of md.matchAll(FENCE)) {
    await addHtml(md.slice(last, m.index));
    last = m.index + m[0].length;
    const kind = m[1];
    const body = m[2] ?? '';
    if (kind === 'carte') blocks.push({ kind, cards: parseCards(body, `articoli/${slug}.md`) });
    else if (kind === 'checklist')
      blocks.push({
        kind,
        id: `${slug}-${lists++}`,
        items: body
          .split('\n')
          .map((l) => l.replace(/^\s*[-*]\s*/, '').trim())
          .filter(Boolean),
      });
    else if (kind === 'avviso') blocks.push({ kind, html: (await renderMarkdown(body)).html });
    else {
      const cards = await Promise.all(
        body
          .split(/^###\s+/m)
          .filter((c) => c.trim())
          .map(async (c) => {
            const [title, ...rest] = c.split('\n');
            return { title: (title ?? '').trim(), html: (await renderMarkdown(rest.join('\n'))).html };
          }),
      );
      blocks.push({ kind: 'schede', cards });
    }
  }
  await addHtml(md.slice(last));
  return { blocks, headings };
}

/** Le categorie del blog, nell'ordine in cui compaiono. */
export function categories(articles: Article[]): string[] {
  return [...new Set(articles.map((a) => a.category))];
}
