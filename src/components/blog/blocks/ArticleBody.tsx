import { TriangleAlert } from 'lucide-react';
import { PawIcon } from '@/components/icons';
import type { ArticleBlock } from '@/lib/content-shared';
import Checklist from './Checklist';
import QuizCards from './QuizCards';

/**
 * Il corpo di un articolo: il testo (prose-ab) e i blocchi speciali scritti
 * nel Markdown (```carte, ```checklist, ```avviso, ```schede).
 * Server Component: solo il gioco e la lista arrivano nel browser.
 */
export default function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="flex flex-col gap-8">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'html':
            return <div key={i} className="prose-ab" dangerouslySetInnerHTML={{ __html: b.html }} />;
          case 'carte':
            return <QuizCards key={i} cards={b.cards} />;
          case 'checklist':
            return <Checklist key={i} id={b.id} items={b.items} />;
          case 'avviso':
            return (
              <aside key={i} role="note" className="slab slab-peach flex gap-3.5 !rounded-[22px] p-5 sm:p-6">
                <TriangleAlert size={24} className="mt-0.5 shrink-0 text-ink" aria-hidden />
                <div className="prose-ab prose-tight" dangerouslySetInnerHTML={{ __html: b.html }} />
              </aside>
            );
          case 'schede':
            return (
              <div key={i} className="grid gap-4 sm:grid-cols-2" data-reveal="stagger">
                {b.cards.map((c) => (
                  <section key={c.title} className="slab flex flex-col gap-2 !rounded-[22px] p-5 sm:p-6">
                    <PawIcon size={22} className="text-peach-deep" aria-hidden />
                    <h3 className="text-[20px] font-[800] leading-tight tracking-[-0.015em] text-ink">{c.title}</h3>
                    <div className="prose-ab prose-tight" dangerouslySetInnerHTML={{ __html: c.html }} />
                  </section>
                ))}
              </div>
            );
        }
      })}
    </div>
  );
}
