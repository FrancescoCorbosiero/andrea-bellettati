'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { useHydrated } from '@/lib/hooks';
import { celebrate } from '@/lib/motion/fx';
import type { QuizCard } from '@/lib/content-shared';

/**
 * Il gioco "si può o non si può?" (blocco ```carte negli articoli): per ogni
 * cibo si sceglie "Sì" o "No", poi la carta mostra la risposta e se ci hai
 * preso. In fondo il punteggio; a gioco finito, coriandoli.
 *
 * Senza JavaScript (prima dell'idratazione) le risposte sono già scritte
 * sotto ogni carta: la pagina resta completa. Solo opacità e posizione.
 */
export default function QuizCards({ cards }: { cards: QuizCard[] }) {
  const ready = useHydrated();
  const [guess, setGuess] = useState<Record<number, boolean>>({});
  const scoreRef = useRef<HTMLParagraphElement>(null);

  const answered = Object.keys(guess).length;
  const right = Object.entries(guess).filter(([i, g]) => cards[+i]?.ok === g).length;
  const done = answered === cards.length;

  useEffect(() => {
    if (done && scoreRef.current) celebrate(scoreRef.current, { count: 26 });
  }, [done]);

  return (
    <div>
      {/* Tre colonne solo se l'ultima riga non resta con una carta sola. */}
      <ul className={`grid grid-cols-2 gap-3 sm:gap-4 ${cards.length % 3 === 1 ? '' : 'md:grid-cols-3'}`} aria-label="Le carte del gioco">
        {cards.map((c, i) => {
          const g = guess[i];
          const shown = !ready || g !== undefined;
          const hit = g === c.ok;
          return (
            <li key={c.title} className="grid">
              {/* Il fronte: il cibo e la domanda. */}
              <div
                className={`slab col-start-1 row-start-1 flex flex-col gap-1 !rounded-[22px] p-4 transition-[opacity,translate] duration-300 ease-out ${
                  ready && shown ? 'pointer-events-none -translate-y-1 opacity-0' : ''
                } ${ready ? '' : 'hidden'}`}
                aria-hidden={shown}
                inert={shown}
              >
                <p className="font-[750] leading-tight text-ink text-[17px]">{c.title}</p>
                {c.hint && <p className="text-[13.5px] leading-snug text-ink-mute">{c.hint}</p>}
                <div className="mt-auto flex gap-2 pt-3" role="group" aria-label={`${c.title}: si può dare?`}>
                  <button type="button" className="btn btn-ghost btn-sm flex-1 !px-2" onClick={() => setGuess((s) => ({ ...s, [i]: true }))}>
                    Sì
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm flex-1 !px-2" onClick={() => setGuess((s) => ({ ...s, [i]: false }))}>
                    No
                  </button>
                </div>
              </div>
              {/* Il retro: la risposta. */}
              <div
                className={`slab col-start-1 row-start-1 flex flex-col gap-1.5 !rounded-[22px] p-4 transition-[opacity,translate] duration-300 ease-out ${
                  c.ok ? 'slab-ink !bg-forest' : 'slab-ink'
                } ${shown ? '' : 'pointer-events-none translate-y-1 opacity-0'}`}
                aria-hidden={!shown}
                inert={!shown}
              >
                <p className="flex items-center gap-1.5 text-[13px] font-[700] text-cream-ink/75">
                  {c.title}
                </p>
                <p className={`flex items-center gap-1.5 text-[21px] font-[800] leading-none ${c.ok ? 'text-sage-mist' : 'text-peach'}`}>
                  {c.ok ? <Check size={20} strokeWidth={3} aria-hidden /> : <X size={20} strokeWidth={3} aria-hidden />}
                  {c.ok ? 'Sì, va bene' : 'No!'}
                </p>
                <p className="text-[14px] leading-snug text-cream-ink/90">{c.answer}</p>
                {ready && g !== undefined && (
                  <p className="mt-auto pt-2 text-[13px] font-[700] text-cream-ink/70">{hit ? 'Hai indovinato 🎉' : 'Questa era difficile'}</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {ready && (
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p ref={scoreRef} className="font-[750] text-ink" aria-live="polite">
            {done
              ? `Fatto! Ne hai indovinate ${right} su ${cards.length}.`
              : answered
                ? `Indovinate ${right} su ${answered} · ne mancano ${cards.length - answered}`
                : `Prova a indovinare: ${cards.length} carte da girare.`}
          </p>
          {answered > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGuess({})}>
              <RotateCcw size={14} aria-hidden /> Ricomincia
            </button>
          )}
        </div>
      )}
    </div>
  );
}
