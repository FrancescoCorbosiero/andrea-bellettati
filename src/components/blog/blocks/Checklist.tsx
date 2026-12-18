'use client';

import { useMemo, useRef, useState } from 'react';
import { useHydrated, useStoredString } from '@/lib/hooks';
import { celebrate } from '@/lib/motion/fx';

/**
 * Lista da spuntare (blocco ```checklist negli articoli). Le spunte restano
 * nel browser (localStorage), così si può preparare la valigia in più volte.
 * Senza JavaScript sono normali caselle da spuntare.
 */
export default function Checklist({ id, items }: { id: string; items: string[] }) {
  const [stored, store] = useStoredString(`checklist:${id}`);
  // Se la memoria del browser non c'è, le spunte valgono per questa visita.
  const [local, setLocal] = useState<boolean[] | null>(null);
  const hydrated = useHydrated();
  const msg = useRef<HTMLParagraphElement>(null);

  const checked = useMemo(() => {
    if (local) return local;
    try {
      const saved = JSON.parse(stored ?? '[]') as unknown;
      return items.map((_, i) => Array.isArray(saved) && saved[i] === true);
    } catch {
      return items.map(() => false);
    }
  }, [local, stored, items]);

  const toggle = (i: number) => {
    const next = checked.map((v, j) => (j === i ? !v : v));
    setLocal(next);
    store(JSON.stringify(next));
    if (next.every(Boolean) && msg.current) celebrate(msg.current, { count: 22 });
  };

  const n = checked.filter(Boolean).length;
  const all = n === items.length;

  return (
    <div>
      <ul className="grid gap-2.5">
        {items.map((t, i) => (
          <li key={t}>
            <label className="slab flex min-h-[52px] cursor-pointer items-center gap-3.5 rounded-[18px] px-4 py-3 text-[16.5px] font-[650] leading-snug text-ink">
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={() => toggle(i)}
                className="size-6 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-ink/25 bg-white transition-colors checked:border-white/70 checked:bg-peach checked:[background-image:var(--tick)] checked:[background-position:center] checked:[background-repeat:no-repeat] checked:[background-size:13px]"
              />
              <span className={`transition-opacity ${checked[i] ? 'text-ink-mute line-through decoration-peach-deep/60 opacity-70' : ''}`}>{t}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-ink/10" aria-hidden>
        <span
          className="block h-full origin-left rounded-full bg-gradient-to-r from-peach to-peach-deep transition-transform duration-300"
          style={{ transform: `scaleX(${n / items.length})` }}
        />
      </div>
      <p ref={msg} className="mt-2.5 min-h-[1.5em] text-[15px] font-[750] text-ink-soft" aria-live="polite">
        {hydrated && (all ? 'Tutto pronto. Buon viaggio!' : `${n} su ${items.length} pronte`)}
      </p>
    </div>
  );
}
