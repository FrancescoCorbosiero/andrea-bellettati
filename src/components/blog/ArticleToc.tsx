'use client';

import { useEffect, useState } from 'react';
import type { Heading } from '@/lib/content-shared';

/**
 * L'indice dell'articolo. Sul telefono sta in testa, sotto il titolo; su
 * desktop resta fermo di lato e accende la sezione che stai leggendo
 * (IntersectionObserver: nessuna lettura di layout allo scroll).
 */
export default function ArticleToc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        // La sezione attiva è l'ultimo titolo passato sopra la metà alta dello schermo.
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-90px 0px -60% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [headings]);

  return (
    <nav aria-label="Indice dell'articolo" className="slab slab-blush rounded-[22px] p-5 sm:p-6 lg:rounded-none lg:border-0 lg:bg-transparent lg:bg-none lg:p-0 lg:shadow-none">
      <p className="font-[family-name:var(--font-script)] text-[24px] leading-none text-peach-deep">In questo articolo</p>
      <ol className="mt-3 grid gap-1 text-[15px] font-[650] lg:mt-4 lg:border-l lg:border-ink/12">
        {headings.map((h, i) => {
          const on = active === h.id;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                aria-current={on ? 'location' : undefined}
                className={`-ml-px flex gap-2.5 py-1 leading-snug transition-colors hover:text-peach-deep lg:border-l-2 lg:py-1.5 lg:pl-4 ${
                  on ? 'text-ink lg:border-peach-deep' : 'lg:border-transparent lg:text-ink-mute'
                }`}
              >
                <span className="font-[family-name:var(--font-poster)] font-normal text-peach-deep">{String(i + 1).padStart(2, '0')}</span>
                {h.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
