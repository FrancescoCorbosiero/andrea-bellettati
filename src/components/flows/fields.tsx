'use client';

import Image from 'next/image';
import { useEffect, useRef, type ReactNode } from 'react';
import { Chip, List, ListItem, Segmented, SegmentedButton, Toggle } from 'konsta/react';
import { Check, type LucideIcon } from 'lucide-react';
import ritratto from '@/assets/ritratto.jpg';
import { PawIcon } from '@/components/icons';
import { swing } from '@/lib/motion/fx';
import { NEWSLETTER_ON, PRIVACY_HREF } from '@/lib/site';

/* Pezzi condivisi dai due questionari: campi in stile Konsta (iOS), scelte
   a tocco e la medaglietta col nome dell'animale. */

/** Un input normale con l'aspetto del campo di ListInput (passato come `input`). */
export const inputClass =
  'block h-11 w-full appearance-none bg-transparent text-[16.5px] text-ink placeholder:text-ink-mute/55 focus:outline-none';

/** Le liste Konsta dentro i flussi: niente margini esterni, righe più compatte. */
export const listClass = '!my-0 !mx-0 [&_.k-list-input]:!py-0';

/* Cosa serve e cosa no si capisce guardando: i campi necessari sono pieni e
   hanno un cerchietto che diventa una spunta quando sono a posto; quelli
   facoltativi sono solo un contorno e si riempiono se li usi. "Continua" si
   accende appena c'è il necessario. */

/** Una lista facoltativa: contorno leggero finché è vuota, piena quando la si usa. */
export const optionalListClass = (filled: boolean) => `${listClass} flow-opt ${filled ? 'is-filled' : ''}`;

/** Il cerchietto dei campi necessari: vuoto da compilare, spunta quando va bene. */
function NeededMark({ done }: { done: boolean }) {
  return (
    <span
      className={`grid h-[15px] w-[15px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-300 ${
        done ? 'border-forest bg-forest' : 'border-peach-deep bg-white'
      }`}
      aria-hidden
    >
      <Check size={10} strokeWidth={4} className={`text-white transition-opacity duration-300 ${done ? 'opacity-100' : 'opacity-0'}`} />
    </span>
  );
}

/** L'etichetta di un ListInput legata al suo campo (Konsta disegna un div, che non nomina niente). */
export function FieldLabel({
  htmlFor,
  children,
  optional,
  done,
}: {
  htmlFor: string;
  children: ReactNode;
  optional?: boolean;
  /** Solo per i campi necessari: è a posto? */
  done?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="inline-flex items-center gap-1.5 text-ink">
      {done !== undefined && <NeededMark done={done} />}
      {children}
      {optional && <span className="font-normal text-ink-mute/80">· facoltativo</span>}
    </label>
  );
}

/** Il messaggio d'errore sotto un campo, collegato all'input con aria-describedby. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <span id={id} role="alert" className="text-peach-deep">
      {message}
    </span>
  ) : undefined;
}

/** L'icona davanti a un campo (`media` di Konsta): dice cosa scrivere prima ancora dell'etichetta. */
export function FieldIcon({ icon: Icon }: { icon: LucideIcon }) {
  return <Icon size={21} strokeWidth={1.8} className="text-sage" aria-hidden />;
}

/** Il viso di Andrea in un tondo (dalla foto col bassotto), dove è lui a parlare: contatti e saluto finale. */
export function AndreaFace({ size }: { size: number }) {
  const width = Math.round(size * 2.1);
  return (
    <span
      className="relative inline-block shrink-0 overflow-hidden rounded-full border-2 border-white shadow-[var(--shadow-glass-s)]"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Image src={ritratto} alt="" width={width} sizes={`${width}px`} className="absolute -left-[43%] -top-[17%] h-auto w-[210%] max-w-none" />
    </span>
  );
}

/** La firma a fine questionario: il viso e il nome, al posto di un saluto anonimo. */
export function Signature() {
  return (
    <p className="mt-1 flex items-center gap-3 text-left">
      <AndreaFace size={56} />
      <span className="leading-snug">
        <strong className="block text-[16px] font-[750] text-ink">Andrea Bellettati</strong>
        <span className="text-[14px] text-ink-mute">Comportamento e nutrizione</span>
      </span>
    </p>
  );
}

/** Titolo di un gruppo di scelte, con la nota facoltativa. */
export function GroupTitle({ id, children, hint, done }: { id: string; children: ReactNode; hint?: string; done?: boolean }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3 px-1">
      <h4 id={id} className="flex items-center gap-2 text-[15px] font-[750] tracking-[-0.01em] text-ink">
        {done !== undefined && <NeededMark done={done} />}
        {children}
      </h4>
      {hint && <span className="text-[12.5px] text-ink-mute">{hint}</span>}
    </div>
  );
}

/**
 * Segmenti iOS per una scelta singola (età, taglia, orario): un tocco
 * sceglie, un secondo tocco sulla stessa voce la toglie.
 */
export function SegmentedChoice<T extends string>({
  labelledBy,
  options,
  value,
  onChange,
  icons,
  deselect = true,
}: {
  labelledBy: string;
  options: readonly { value: T; label: string; hint?: string }[];
  value: T | '';
  onChange: (v: T | '') => void;
  /** Un'icona per voce, davanti al testo. */
  icons?: Record<T, ReactNode>;
  deselect?: boolean;
}) {
  const current = options.find((o) => o.value === value);
  return (
    <div>
      <Segmented strong rounded className={deselect ? `flow-opt ${value ? 'is-filled' : ''}` : undefined} role="radiogroup" aria-labelledby={labelledBy}>
        {options.map((o) => (
          <SegmentedButton
            key={o.value}
            active={value === o.value}
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(value === o.value && deselect ? '' : o.value)}
            className="!h-10 gap-1.5"
          >
            {icons?.[o.value]}
            {o.label}
          </SegmentedButton>
        ))}
      </Segmented>
      {options.some((o) => o.hint) && (
        <p className="mt-1.5 min-h-[1.2em] px-1 text-[12.5px] text-ink-mute" aria-live="polite">
          {current?.hint ?? ' '}
        </p>
      )}
    </div>
  );
}

/** Chip a scelta multipla (o singola con `single`): si accendono al tocco. */
export function ChipGroup({
  labelledBy,
  options,
  values,
  onToggle,
  icons,
  single = false,
}: {
  labelledBy: string;
  options: readonly string[];
  values: string[];
  onToggle: (v: string) => void;
  /** Un'icona per voce: quando la voce è scelta lascia il posto alla spunta, così la chip non cambia larghezza. */
  icons?: Record<string, LucideIcon>;
  single?: boolean;
}) {
  return (
    <div role="group" aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = values.includes(o);
        const Icon = on ? Check : icons?.[o];
        return (
          <Chip
            key={o}
            component="button"
            outline={!on}
            role={single ? 'radio' : undefined}
            aria-checked={single ? on : undefined}
            aria-pressed={single ? undefined : on}
            onClick={() => onToggle(o)}
            className={`!m-0 !h-10 gap-1.5 !px-3 !text-[14.5px] !font-[650] transition-[background-color,box-shadow,color] duration-200 ${
              on
                ? '!bg-peach !text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.8),0_6px_14px_-8px_rgb(208_103_63/0.7)]'
                : '!border-ink/15 !bg-white/70 !text-ink'
            }`}
          >
            {Icon && <Icon size={17} strokeWidth={on ? 2.6 : 1.8} className={on ? undefined : 'text-sage'} aria-hidden />}
            {o}
          </Chip>
        );
      })}
    </div>
  );
}

/**
 * Scelta a schede grandi (cane o gatto): due lastre con il
 * ritratto dell'animale affacciato alla finestrella. La scelta si accende
 * di pesca e l'animale si alza un poco.
 */
export function ChoiceCards<T extends string>({
  labelledBy,
  options,
  value,
  onChange,
}: {
  labelledBy: string;
  options: readonly { value: T; label: string; art: ReactNode }[];
  value: T | '';
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-required aria-labelledby={labelledBy} className="grid grid-cols-2 gap-3">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`group relative flex flex-col gap-2.5 rounded-[24px] border p-2 pb-3 text-center text-[17px] font-[750] transition-[transform,background-color,box-shadow] duration-300 ease-[var(--ease-soft)] active:scale-[0.97] ${
              on
                ? 'border-white/80 bg-peach text-ink shadow-[var(--shadow-peach-l)]'
                : 'border-white/90 bg-white/75 text-ink shadow-[var(--shadow-glass-s)] hover:bg-white'
            }`}
          >
            <span
              className={`flex h-24 items-end justify-center overflow-hidden rounded-[17px] transition-colors duration-300 ${
                on ? 'bg-cream/80' : 'bg-sage-mist'
              }`}
            >
              <span
                className={`block w-[104px] transition-[translate] duration-500 ease-[var(--ease-spring)] motion-reduce:transition-none ${
                  on ? 'translate-y-0' : 'translate-y-2.5'
                }`}
              >
                {o.art}
              </span>
            </span>
            {o.label}
            {on && (
              <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-ink text-peach">
                <Check size={14} strokeWidth={3} aria-hidden />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Il corpo del nome sulla medaglietta: più è lungo, più si stringe, come sulle incisioni vere. */
const tagSize = (name: string) => {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length));
  if (name.length <= 5) return 22;
  if (longest <= 6 && name.length <= 12) return 19;
  if (longest <= 8) return 15.5;
  return longest <= 10 ? 12.5 : 11;
};

/**
 * La medaglietta: il nome dell'animale inciso mentre lo scrivi. Un disco
 * pesca con l'anellino in alto, come quelle vere al collare; finché il
 * nome non c'è, porta incisa la zampina.
 */
export function PetTag({ name }: { name: string }) {
  const shown = name.trim();
  const tag = useRef<HTMLDivElement>(null);
  const typed = useRef(false);
  // Mentre scrivi il nome la medaglietta oscilla, come appesa al collare.
  useEffect(() => {
    if (!typed.current) {
      typed.current = true;
      return;
    }
    swing(tag.current);
  }, [name]);
  return (
    <div ref={tag} className="relative flex w-[100px] shrink-0 flex-col items-center pt-3.5" aria-hidden>
      <span className="absolute top-0 h-6 w-6 rounded-full border-[3px] border-ink-mute/45" />
      <div
        className="relative grid h-[100px] w-[100px] place-items-center rounded-full border border-white/80 text-center"
        style={{
          backgroundColor: 'var(--color-peach)',
          backgroundImage:
            'radial-gradient(120% 85% at 25% 15%, rgb(255 255 255 / 0.5), rgb(255 255 255 / 0) 55%), linear-gradient(315deg, rgb(208 103 63 / 0.3), rgb(208 103 63 / 0) 50%)',
          boxShadow:
            'inset 0 1px 0 rgb(255 255 255 / 0.9), inset 0 -8px 18px -10px rgb(208 103 63 / 0.7), 0 14px 26px -14px rgb(208 103 63 / 0.75)',
        }}
      >
        {/* il bordo inciso e il foro dell'anellino */}
        <span className="absolute inset-[5px] rounded-full border border-peach-deep/35 shadow-[0_1px_0_rgb(255_255_255/0.45)]" />
        <span className="absolute top-[10px] h-2.5 w-2.5 rounded-full bg-cream shadow-[inset_0_1px_2px_rgb(21_25_15/0.35)]" />
        {shown ? (
          <span
            className="line-clamp-3 max-w-[84px] px-0.5 pt-2.5 font-[800] leading-[1.02] tracking-[-0.02em] text-ink [overflow-wrap:anywhere] [text-shadow:0_1px_0_rgb(255_255_255/0.45)]"
            style={{ fontSize: tagSize(shown) }}
          >
            {shown}
          </span>
        ) : (
          <PawIcon size={38} className="mt-2.5 text-peach-deep/75 drop-shadow-[0_1px_0_rgb(255_255_255/0.5)]" />
        )}
      </div>
    </div>
  );
}

/**
 * La barra dei passi: un segmento per passo e una zampina che salta da un
 * passo all'altro. Solo CSS: la posizione scorre con una transizione e il
 * salto riparte a ogni passo (la chiave cambia).
 */
export function StepBar({ count, step, done }: { count: number; step: number; done: boolean }) {
  const at = done ? count - 1 : step;
  return (
    <div className="relative mt-6" aria-hidden>
      <span
        className="pointer-events-none absolute -top-[21px] h-[14px] w-4 -translate-x-1/2 text-peach-deep transition-[left] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
        style={{ left: `${(((at + 0.5) / count) * 100).toFixed(2)}%` }}
      >
        <span key={at} className="paw-hop block">
          <PawIcon size={16} />
        </span>
      </span>
      <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
        {Array.from({ length: count }, (_, i) => (
          <li
            key={i}
            className={`h-1.5 rounded-full transition-colors duration-500 ${
              done || i <= step ? 'bg-peach shadow-[0_2px_6px_-2px_rgb(208_103_63/0.7)]' : 'bg-ink/10'
            }`}
          />
        ))}
      </ol>
    </div>
  );
}

/** Accanto all'invio: a chi arrivano i dati e il link all'informativa (si apre a parte, la bozza resta). */
/** La newsletter è una scelta in più: spenta di partenza, e poi si conferma dall'email. */
export function NewsletterChoice({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  if (!NEWSLETTER_ON) return null;
  return (
    <List strong inset className={listClass}>
      <ListItem
        label
        title={<span className="block text-[15.5px] leading-snug">Mandami anche la newsletter</span>}
        after={<Toggle checked={checked} onChange={() => onChange(!checked)} aria-label="Mandami anche la newsletter" />}
      />
    </List>
  );
}

export function PrivacyNote() {
  return (
    <p className="px-2 text-center text-[12.5px] leading-snug text-ink-mute">
      Inviando, i tuoi dati arrivano solo a me, per risponderti.{' '}
      <a href={PRIVACY_HREF} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-ink">
        Informativa privacy
      </a>
    </p>
  );
}
