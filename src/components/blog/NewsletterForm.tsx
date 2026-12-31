'use client';

import { useEffect, useRef, useState } from 'react';
import { isEmail } from '@/lib/forms';
import { NEWSLETTER_ON, PRIVACY_HREF } from '@/lib/site';

/** Iscrizione alla newsletter, nel blog. Compare solo se il gestionale è collegato. */
export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'invalid' | 'failed'>('idle');
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  if (!NEWSLETTER_ON) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setState('invalid');
    setState('sending');
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), company, elapsedMs: Date.now() - startedAt.current }),
    }).catch(() => null);
    setState(res?.ok ? 'done' : 'failed');
  };

  const message = {
    idle: '',
    sending: '',
    done: '',
    invalid: 'Controlla l’indirizzo email.',
    failed: 'Non è andata. Riprova tra poco.',
  }[state];

  return (
    <section className="section-tight" aria-labelledby="newsletter-title">
      <div className="wrap-narrow">
        <div className="slab flex flex-col items-start gap-4 p-7 sm:p-10">
          <span className="eyebrow">La newsletter</span>
          <h2 id="newsletter-title" className="display-md">
            Ti scrivo io, <span className="script">ogni tanto.</span>
          </h2>
          {state === 'done' ? (
            <p role="status" className="text-[17px] leading-relaxed text-ink-soft">
              Controlla la posta: ti ho mandato un link per confermare. Se non lo vedi, guarda nello spam.
            </p>
          ) : (
            <>
              <p className="text-[17px] leading-relaxed text-ink-soft">Nuovi articoli, eventi e consigli su cani e gatti. Ti togli quando vuoi.</p>
              <form onSubmit={submit} noValidate className="relative flex w-full flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="absolute -left-[9999px] h-px w-px opacity-0"
                />
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  aria-label="La tua email"
                  aria-invalid={state === 'invalid' || undefined}
                  aria-describedby="newsletter-esito"
                  placeholder="nome@esempio.it"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (state !== 'sending') setState('idle');
                  }}
                  className="min-h-[50px] min-w-0 flex-1 rounded-full border border-ink/25 bg-white px-5 text-[16px] text-ink"
                />
                <button type="submit" className="btn" disabled={state === 'sending'}>
                  {state === 'sending' ? 'Un attimo…' : 'Iscrivimi'}
                </button>
              </form>
              <p id="newsletter-esito" role="status" className="text-[14px] font-[650] text-peach-deep empty:hidden">
                {message}
              </p>
              <p className="text-[13px] text-ink-mute">
                Uso la tua email solo per la newsletter.{' '}
                <a href={PRIVACY_HREF} className="underline underline-offset-2">
                  Informativa privacy
                </a>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
