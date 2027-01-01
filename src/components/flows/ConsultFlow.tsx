'use client';

import type { ReactNode } from 'react';
import { List, ListInput, ListItem, Preloader, Toggle } from 'konsta/react';
import {
  Beef,
  Bone,
  ChevronLeft,
  CookingPot,
  Mail,
  Phone,
  RotateCcw,
  Salad,
  Soup,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import { ArrowIcon, PawIcon, WhatsAppIcon } from '@/components/icons';
import {
  AGES,
  CALL_TIMES,
  CONCERNS,
  DIETS,
  EMPTY_CONSULT,
  SIZES,
  consultLines,
  consultSubject,
  consultWhatsAppText,
  isEmail,
  isPhone,
  type ConsultDraft,
  type Size,
} from '@/lib/forms';
import { EMAIL_CONSULENZE, PHONE, PHONE_DISPLAY, mailtoLink, waLink } from '@/lib/site';
import {
  AndreaFace,
  ChipGroup,
  ChoiceCards,
  FieldError,
  FieldIcon,
  FieldLabel,
  GroupTitle,
  PetTag,
  NewsletterChoice,
  PrivacyNote,
  SegmentedChoice,
  Signature,
  StepBar,
  inputClass,
  listClass,
  optionalListClass,
} from './fields';
import { CatPortrait, DogPortrait } from './PetPortraits';
import { useFlow, type Errors, type Variant } from './useFlow';

type Field = 'species' | 'petName' | 'concerns' | 'name' | 'phone' | 'email';

const STEP_TITLES = ['Il tuo animale', 'La ciotola', 'I tuoi contatti', 'Riepilogo'] as const;

/* Le icone delle scelte: solo dove dicono qualcosa (il cibo, la taglia). */
const DIET_ICONS: Record<(typeof DIETS)[number], LucideIcon> = {
  Crocchette: Bone,
  Umido: Soup,
  Casalinga: CookingPot,
  'Crudo (BARF)': Beef,
  'Un po’ di tutto': Salad,
};
const SIZE_ICONS: Record<Size, ReactNode> = {
  piccola: <PawIcon size={12} className="text-sage" />,
  media: <PawIcon size={16} className="text-sage" />,
  grande: <PawIcon size={20} className="text-sage" />,
};

function validate(step: number, d: ConsultDraft): Errors<Field> {
  const e: Errors<Field> = {};
  if (step === 0) {
    if (!d.species) e.species = 'Scegli se è un cane o un gatto.';
    if (!d.petName.trim()) e.petName = 'Scrivi come si chiama: lo uso nella sua scheda.';
  }
  if (step === 1 && d.concerns.length === 0 && d.story.trim().length < 5) {
    e.concerns = 'Scegli almeno una voce, oppure raccontamelo in due righe.';
  }
  if (step === 2) {
    if (d.name.trim().length < 2) e.name = 'Scrivi nome e cognome.';
    if (!isPhone(d.phone)) e.phone = 'Mi serve un numero valido per richiamarti.';
    if (d.email.trim() && !isEmail(d.email)) e.email = 'Controlla l’indirizzo email.';
  }
  return e;
}

export type FlowParts = { header: ReactNode; body: ReactNode; footer: ReactNode };

/**
 * Il questionario della consulenza gratuita: animale → ciotola → contatti
 * → riepilogo, poi la richiesta parte per email (e, se si vuole, anche su
 * WhatsApp). Non disegna niente da solo: l'ospite (foglio dal basso sul
 * telefono, pannello sul desktop, scheda nella pagina) riceve testata,
 * corpo e barra delle azioni e li impagina.
 */
export default function ConsultFlow({
  variant,
  handoff,
  onClose,
  children,
}: {
  variant: Variant;
  handoff?: Partial<ConsultDraft>;
  onClose?: () => void;
  children: (parts: FlowParts) => ReactNode;
}) {
  const { flow: f, bodyRef, titleRef } = useFlow<ConsultDraft, Field>({
    storageKey: 'ab:consulenza',
    empty: EMPTY_CONSULT,
    handoff,
    steps: 4,
    variant,
    validate,
    toPayload: (d) => ({
      kind: 'consulenza',
      species: d.species || 'cane',
      petName: d.petName.trim(),
      age: d.age,
      size: d.species === 'cane' ? d.size : '',
      diet: d.diet,
      concerns: d.concerns,
      story: d.story.trim(),
      name: d.name.trim(),
      phone: d.phone.trim(),
      email: d.email.trim(),
      callTime: d.callTime,
      whatsappOk: d.whatsappOk,
      newsletter: d.newsletter && isEmail(d.email),
    }),
  });
  const { draft: d, step, sent } = f;
  const pet = d.petName.trim() || (d.species === 'gatto' ? 'il tuo gatto' : d.species === 'cane' ? 'il tuo cane' : 'il tuo animale');
  const waText = consultWhatsAppText(d);
  const mailto = mailtoLink(consultSubject(d), waText, EMAIL_CONSULENZE);

  /* ── testata: indietro, titolo, chiudi, avanzamento ─────────────── */
  const header = (
    <div className="px-4 pb-3 pt-1">
      <div className="flex h-11 items-center justify-between gap-2">
        {step > 0 && !sent ? (
          <button type="button" onClick={f.back} className="icon-btn !h-10 !w-10" aria-label="Passo precedente">
            <ChevronLeft size={20} aria-hidden />
          </button>
        ) : (
          <span className="w-10" />
        )}
        <div className="min-w-0 text-center">
          <p className="text-[15px] font-[750] leading-tight text-ink">Consulenza gratuita</p>
          <p className="text-[12.5px] text-ink-mute" aria-live="polite">
            {sent ? 'Richiesta inviata' : `Passo ${step + 1} di 4 · ${STEP_TITLES[step]}`}
          </p>
        </div>
        {onClose ? (
          <button type="button" onClick={onClose} className="icon-btn !h-10 !w-10" aria-label="Chiudi il questionario">
            <X size={19} aria-hidden />
          </button>
        ) : (
          <span className="w-10" />
        )}
      </div>
      <StepBar count={STEP_TITLES.length} step={step} done={!!sent} />
    </div>
  );

  /* ── corpo: un passo alla volta ─────────────────────────────────── */
  const title = (text: ReactNode, sub?: ReactNode) => (
    <div className="px-1">
      <h3 ref={titleRef} tabIndex={-1} className="text-[27px] leading-[1.05] tracking-[-0.025em] text-ink outline-none">
        {text}
      </h3>
      {sub && <p className="mt-2 text-[15px] leading-snug text-ink-mute">{sub}</p>}
    </div>
  );

  const stepPet = (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {title('Parlami del tuo animale.', 'Due tocchi e il nome: il resto lo vediamo insieme al telefono.')}
      <div>
        <GroupTitle id={f.fid('species-t')} done={!!d.species}>È un cane o un gatto?</GroupTitle>
        <ChoiceCards
          labelledBy={f.fid('species-t')}
          value={d.species}
          onChange={(v) => f.set('species', v)}
          options={[
            { value: 'cane', label: 'Cane', art: <DogPortrait className="block w-full" /> },
            { value: 'gatto', label: 'Gatto', art: <CatPortrait className="block w-full" /> },
          ]}
        />
        {f.errors.species && (
          <p role="alert" className="mt-2 px-1 text-[13.5px] text-peach-deep" data-field="species" tabIndex={-1}>
            {f.errors.species}
          </p>
        )}
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <PetTag name={d.petName} />
        <List strong inset className={listClass}>
          <ListInput
            label={<FieldLabel htmlFor={f.fid('petName')} done={!!d.petName.trim()}>Come si chiama?</FieldLabel>}
            error={f.errors.petName ? <FieldError id={`${f.fid('petName')}-error`} message={f.errors.petName} /> : undefined}
            input={
              <input
                id={f.fid('petName')}
                data-field="petName"
                value={d.petName}
                onChange={(e) => f.set('petName', e.target.value)}
                autoComplete="off"
                autoCapitalize="words"
                enterKeyHint="next"
                maxLength={40}
                placeholder={d.species === 'gatto' ? 'Es. Micio' : 'Es. Birba'}
                className={inputClass}
                onKeyDown={(e) => e.key === 'Enter' && f.next()}
                aria-required
                {...f.aria('petName')}
              />
            }
          />
        </List>
      </div>
      <div>
        <GroupTitle id={f.fid('age-t')} hint="facoltativo">
          Quanti anni ha?
        </GroupTitle>
        <SegmentedChoice labelledBy={f.fid('age-t')} options={AGES} value={d.age} onChange={(v) => f.set('age', v)} />
      </div>
      {d.species === 'cane' && (
        <div>
          <GroupTitle id={f.fid('size-t')} hint="facoltativo">
            Di che taglia?
          </GroupTitle>
          <SegmentedChoice labelledBy={f.fid('size-t')} options={SIZES} icons={SIZE_ICONS} value={d.size} onChange={(v) => f.set('size', v)} />
        </div>
      )}
    </div>
  );

  const stepBowl = (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {title(
        <>
          Cosa c’è nella ciotola di <span className="text-peach-deep">{pet}</span>?
        </>,
        'Non serve essere precisi: mi basta capire da dove partiamo.',
      )}
      <div>
        <GroupTitle id={f.fid('diet-t')} hint="anche più di una">
          Cosa mangia oggi
        </GroupTitle>
        <ChipGroup labelledBy={f.fid('diet-t')} options={DIETS} icons={DIET_ICONS} values={d.diet} onToggle={(v) => f.toggle('diet', v)} />
      </div>
      <div>
        <GroupTitle id={f.fid('concerns-t')} done={f.ready} hint="anche più di una">
          Cosa ti preoccupa
        </GroupTitle>
        <ChipGroup
          labelledBy={f.fid('concerns-t')}
          options={CONCERNS}
          values={d.concerns}
          onToggle={(v) => f.toggle('concerns', v)}
        />
        {f.errors.concerns && (
          <p role="alert" className="mt-2 px-1 text-[13.5px] text-peach-deep" data-field="concerns" tabIndex={-1}>
            {f.errors.concerns}
          </p>
        )}
      </div>
      <List strong inset className={optionalListClass(!!d.story.trim())}>
        <ListInput
          label={
            <FieldLabel htmlFor={f.fid('story')} optional>
              Raccontamelo in due righe
            </FieldLabel>
          }
          input={
            <textarea
              id={f.fid('story')}
              value={d.story}
              onChange={(e) => f.set('story', e.target.value)}
              rows={3}
              maxLength={1500}
              placeholder="Da quando succede, cosa hai già provato, cosa ti ha detto il veterinario…"
              className={`${inputClass} h-auto resize-none py-2`}
            />
          }
        />
      </List>
    </div>
  );

  const stepContact = (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {title(
        'Come ti ricontatto?',
        <span className="flex items-center gap-3">
          <AndreaFace size={52} />
          <span>Ti chiamo io, per fissare i 45 minuti quando ti è comodo.</span>
        </span>,
      )}
      <List strong inset className={listClass}>
        <ListInput
          media={<FieldIcon icon={UserRound} />}
          label={<FieldLabel htmlFor={f.fid('name')} done={d.name.trim().length >= 2}>Nome e cognome</FieldLabel>}
          error={f.errors.name ? <FieldError id={`${f.fid('name')}-error`} message={f.errors.name} /> : undefined}
          input={
            <input
              id={f.fid('name')}
              data-field="name"
              value={d.name}
              onChange={(e) => f.set('name', e.target.value)}
              autoComplete="name"
              enterKeyHint="next"
              placeholder="Es. Giulia Bianchi"
              className={inputClass}
              aria-required
              {...f.aria('name')}
            />
          }
        />
        <ListInput
          media={<FieldIcon icon={Phone} />}
          label={<FieldLabel htmlFor={f.fid('phone')} done={isPhone(d.phone)}>Telefono</FieldLabel>}
          error={f.errors.phone ? <FieldError id={`${f.fid('phone')}-error`} message={f.errors.phone} /> : undefined}
          input={
            <input
              id={f.fid('phone')}
              data-field="phone"
              type="tel"
              inputMode="tel"
              value={d.phone}
              onChange={(e) => f.set('phone', e.target.value)}
              autoComplete="tel"
              enterKeyHint="next"
              placeholder="+39 3xx xxx xxxx"
              className={inputClass}
              aria-required
              {...f.aria('phone')}
            />
          }
        />
      </List>
      <List strong inset className={optionalListClass(!!d.email.trim())}>
        <ListInput
          media={<FieldIcon icon={Mail} />}
          label={
            <FieldLabel htmlFor={f.fid('email')} optional>
              Email
            </FieldLabel>
          }
          info={f.errors.email ? undefined : 'Se la lasci, ti mando il riepilogo.'}
          error={f.errors.email ? <FieldError id={`${f.fid('email')}-error`} message={f.errors.email} /> : undefined}
          input={
            <input
              id={f.fid('email')}
              data-field="email"
              type="email"
              inputMode="email"
              value={d.email}
              onChange={(e) => f.set('email', e.target.value)}
              autoComplete="email"
              enterKeyHint="done"
              placeholder="nome@esempio.it"
              className={inputClass}
              {...f.aria('email')}
            />
          }
        />
      </List>
      <div>
        <GroupTitle id={f.fid('time-t')} hint="facoltativo">
          Quando preferisci la chiamata?
        </GroupTitle>
        <SegmentedChoice labelledBy={f.fid('time-t')} options={CALL_TIMES} value={d.callTime} onChange={(v) => f.set('callTime', v)} />
      </div>
      <List strong inset className={listClass}>
        <ListItem
          label
          media={<WhatsAppIcon size={21} className="text-[#1fa855]" />}
          title={<span className="block text-[15.5px] leading-snug">Va bene anche un messaggio WhatsApp</span>}
          after={
            <Toggle
              checked={d.whatsappOk}
              onChange={() => f.set('whatsappOk', !d.whatsappOk)}
              aria-label="Va bene anche un messaggio WhatsApp"
            />
          }
        />
      </List>
      {isEmail(d.email) && <NewsletterChoice checked={d.newsletter} onChange={(v) => f.set('newsletter', v)} />}
    </div>
  );

  const rows = consultLines(d).filter(([k]) => k !== 'Animale');
  const stepReview = (
    <div className="grid gap-5">
      {title(
        <>
          La scheda di <span className="text-peach-deep">{d.petName.trim() || 'Birba'}</span>.
        </>,
        'Controlla che sia tutto giusto, poi la mando ad Andrea.',
      )}
      <div className="slab overflow-hidden !rounded-[26px]">
        <div className="flex items-center gap-4 border-b border-ink/10 bg-peach-soft/60 px-5 py-4">
          <span className="flex h-16 w-16 shrink-0 items-end justify-center overflow-hidden rounded-full border-2 border-white bg-sage-mist shadow-[var(--shadow-glass-s)]">
            {d.species === 'gatto' ? <CatPortrait className="block w-[58px]" /> : <DogPortrait className="block w-[58px]" />}
          </span>
          <div className="min-w-0">
            <p className="text-[19px] font-[800] leading-tight tracking-[-0.02em] text-ink">{d.petName.trim() || '—'}</p>
            <p className="text-[14px] text-ink-mute">
              {[
                d.species === 'gatto' ? 'Gatto' : d.species === 'cane' ? 'Cane' : '',
                AGES.find((a) => a.value === d.age)?.label.toLowerCase(),
                d.species === 'cane' && d.size ? `taglia ${d.size}` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <button type="button" onClick={() => f.go(0)} className="ml-auto text-[14px] font-[700] text-forest underline-offset-2 hover:underline">
            Modifica
          </button>
        </div>
        <dl className="divide-y divide-ink/[0.08] px-5">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[8.5em_1fr] gap-3 py-3 text-[14.5px]">
              <dt className="text-ink-mute">{k}</dt>
              <dd className="font-[600] text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex gap-4 border-t border-ink/10 px-5 py-3 text-[14px] font-[700] text-forest">
          <button type="button" onClick={() => f.go(1)} className="underline-offset-2 hover:underline">
            Modifica la ciotola
          </button>
          <button type="button" onClick={() => f.go(2)} className="underline-offset-2 hover:underline">
            Modifica i contatti
          </button>
        </div>
      </div>
      {f.failed && (
        <div role="alert" className="slab slab-blush !rounded-[22px] p-5">
          <p className="text-[15.5px] font-[750] text-ink">Non sono riuscito a mandarla da qui.</p>
          <p className="mt-1 text-[14.5px] text-ink-soft">
            Succede se la rete fa i capricci. Mandala in un altro modo, il testo è già pronto:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a className="btn btn-sm" href={waLink(waText)} target="_blank" rel="noopener" onClick={() => f.setSent('whatsapp')}>
              <WhatsAppIcon size={15} /> WhatsApp
            </a>
            <a className="btn btn-ghost btn-sm" href={mailto}>
              <Mail size={15} aria-hidden /> Email
            </a>
            <a className="btn btn-ghost btn-sm" href={`tel:${PHONE}`}>
              <Phone size={15} aria-hidden /> {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      )}
      <p className="px-1 text-[12.5px] leading-relaxed text-ink-mute">
        {d.newsletter && isEmail(d.email)
          ? 'Uso questi dati per ricontattarti sulla consulenza. Per la newsletter ti mando un’email: confermi da lì.'
          : 'Uso questi dati solo per ricontattarti sulla consulenza: niente newsletter, niente spam.'}
      </p>
    </div>
  );

  const when = CALL_TIMES.find((c) => c.value === d.callTime)?.label.toLowerCase();
  const stepSent = (
    <div className="grid justify-items-center gap-4 py-4 text-center">
      <span data-success-check className="grid h-20 w-20 place-items-center rounded-full border border-white/80 bg-sage text-cream-ink shadow-[var(--shadow-sage-l)]">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M5 12.5 10 17 19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <h3 ref={titleRef} tabIndex={-1} className="text-[30px] leading-[1.02] tracking-[-0.03em] text-ink outline-none">
        {sent === 'whatsapp' ? 'Ci sentiamo su WhatsApp.' : `Ricevuto, ${d.name.trim().split(' ')[0] || 'grazie'}!`}
      </h3>
      <p className="max-w-[24em] text-[16px] leading-relaxed text-ink-soft">
        {sent === 'whatsapp'
          ? 'Premi invio su WhatsApp e il messaggio arriva ad Andrea. Ti risponde personalmente.'
          : `Ti richiamo io${when ? ` di ${when}` : ''} al ${d.phone.trim() || 'numero che mi hai lasciato'}, di solito entro 24–48 ore. Nel frattempo pensa a ${pet}: com'è una sua giornata tipo?`}
      </p>
      <Signature />
    </div>
  );

  const body = (
    <div ref={bodyRef} className="px-4 pb-6 pt-2">
      {/* Trappola per i bot: invisibile alle persone. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        value={f.company}
        onChange={(e) => f.setCompany(e.target.value)}
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />
      {sent ? stepSent : [stepPet, stepBowl, stepContact, stepReview][step]}
    </div>
  );

  /* ── barra delle azioni ─────────────────────────────────────────── */
  const footer = (
    <div className="border-t border-white/70 bg-cream/85 px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3 backdrop-blur-xl">
      {sent ? (
        <div className="grid gap-2">
          <a className="btn btn-lg btn-block" href={waLink(waText)} target="_blank" rel="noopener">
            <WhatsAppIcon size={17} /> {sent === 'whatsapp' ? 'Riapri WhatsApp' : 'Scrivimi subito su WhatsApp'}
          </a>
          <div className="flex justify-center gap-5 pt-1 text-[14.5px] font-[700] text-forest">
            {onClose && (
              <button type="button" onClick={onClose}>
                Torna al sito
              </button>
            )}
            <button type="button" onClick={f.restart} className="inline-flex items-center gap-1.5">
              <RotateCcw size={14} aria-hidden /> Un altro animale
            </button>
          </div>
        </div>
      ) : step < 3 ? (
        <button type="button" className={`btn btn-lg btn-block ${f.ready ? '' : 'btn-wait'}`} onClick={f.next}>
          Continua <ArrowIcon size={16} />
        </button>
      ) : (
        <div className="grid gap-2">
          <button type="button" className="btn btn-lg btn-block" onClick={f.submit} disabled={f.sending} aria-busy={f.sending}>
            {f.sending ? (
              <>
                <Preloader className="!h-5 !w-5 !text-ink" /> Invio in corso…
              </>
            ) : (
              <>
                Invia ad Andrea <ArrowIcon size={16} />
              </>
            )}
          </button>
          <a
            className="inline-flex items-center justify-center gap-2 py-1.5 text-[14.5px] font-[700] text-forest"
            href={waLink(waText)}
            target="_blank"
            rel="noopener"
            onClick={() => {
              f.sendQuietly();
              f.setSent('whatsapp');
            }}
          >
            <WhatsAppIcon size={15} /> Preferisci WhatsApp? Mandala da lì
          </a>
          <PrivacyNote />
        </div>
      )}
    </div>
  );

  return <>{children({ header, body, footer })}</>;
}
