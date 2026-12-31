/* I due ritratti del questionario, disegnati nei colori del brand: un
   bassotto (come quello di Andrea) e un gatto tigrato. Sono SVG in linea,
   poco più di un'icona: niente immagini da scaricare. Decorativi. */

const INK = 'var(--color-ink)';

/** Gli occhi, con il riflesso: uguali per tutti e due. */
function Eyes({ y, dx, r }: { y: number; dx: number; r: number }) {
  return (
    <>
      {[60 - dx, 60 + dx].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill={INK} />
          <circle cx={x + r * 0.32} cy={y - r * 0.36} r={r * 0.32} fill="#fff" />
        </g>
      ))}
    </>
  );
}

export function DogPortrait({ className }: { className?: string }) {
  const coat = 'var(--color-bark)';
  const tan = '#d99468';
  return (
    <svg viewBox="0 0 120 104" className={className} aria-hidden>
      {/* petto e collare */}
      <path d="M31 104c0-17 11-28 29-28s29 11 29 28Z" fill={coat} />
      <path d="M48 104c1-9 5-13 12-13s11 4 12 13Z" fill={tan} />
      <path d="M39 83c12 8 30 8 42 0l2 6c-13 9-33 9-46 0Z" fill="var(--color-peach)" />
      <circle cx="60" cy="96" r="5" fill="#f3d9a0" stroke="#b98d43" strokeWidth="1" />
      {/* testa */}
      <path d="M60 12c-20 0-31 13-31 31 0 23 12 41 31 41s31-18 31-41c0-18-11-31-31-31Z" fill={coat} />
      {/* muso focato */}
      <path d="M60 44c-5 0-7 4-11 7-6 4-10 8-10 15 0 11 9 19 21 19s21-8 21-19c0-7-4-11-10-15-4-3-6-7-11-7Z" fill={tan} />
      <ellipse cx="46.5" cy="31" rx="4.2" ry="3" fill={tan} />
      <ellipse cx="73.5" cy="31" rx="4.2" ry="3" fill={tan} />
      <Eyes y={42} dx={14} r={4.6} />
      {/* tartufo e bocca */}
      <path d="M60 53c5 0 8.5 2 8.5 5.2 0 3.6-5 7-8.5 7s-8.5-3.4-8.5-7C51.5 55 55 53 60 53Z" fill={INK} />
      <ellipse cx="57.5" cy="56.2" rx="2.6" ry="1.3" fill="#fff" opacity=".45" />
      <path d="M60 65v5m0 0c-2 4-8 4.5-11 1.5M60 70c2 4 8 4.5 11 1.5" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      {/* orecchie */}
      <path d="M37 17c-10-3-19 5-22 19-3 13-3 27 4 33 7 5 15-1 17-12 2-10 0-17 3-25 2-6 3-13-2-15Z" fill="var(--color-bark-deep)" />
      <path d="M83 17c10-3 19 5 22 19 3 13 3 27-4 33-7 5-15-1-17-12-2-10 0-17-3-25-2-6-3-13 2-15Z" fill="var(--color-bark-deep)" />
    </svg>
  );
}

export function CatPortrait({ className }: { className?: string }) {
  const coat = '#e9a878';
  const stripe = '#bd6a3f';
  const light = '#fff4ea';
  return (
    <svg viewBox="0 0 120 104" className={className} aria-hidden>
      {/* petto e collare */}
      <path d="M33 104c0-17 10-28 27-28s27 11 27 28Z" fill={coat} />
      <path d="M47 104c1-10 5-15 13-15s12 5 13 15Z" fill={light} />
      <path d="M40 82c12 8 28 8 40 0l2 6c-13 9-31 9-44 0Z" fill="var(--color-forest)" />
      <circle cx="60" cy="95" r="5" fill="#f3d9a0" stroke="#b98d43" strokeWidth="1" />
      {/* orecchie */}
      <path d="M25 47C22 31 24 14 29 9c2-2 5-1 8 1l20 15ZM95 47c3-16 1-33-4-38-2-2-5-1-8 1L63 25Z" fill={coat} />
      <path d="M31 33c-2-8-1-14 1-16l13 9ZM89 33c2-8 1-14-1-16l-13 9Z" fill="var(--color-peach-soft)" />
      {/* testa */}
      <path d="M60 19c-22 0-36 13-36 32 0 20 15 33 36 33s36-13 36-33c0-19-14-32-36-32Z" fill={coat} />
      {/* tigrature */}
      <path
        d="M60 21v12M50.5 22.5l2 8.5M69.5 22.5l-2 8.5M28 48l7.5 1.7M27.5 57h7M92 48l-7.5 1.7M92.5 57h-7"
        stroke={stripe}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* muso */}
      <path d="M60 55c-10 0-18 6-18 14 0 9 8 14 18 14s18-5 18-14c0-8-8-14-18-14Z" fill={light} />
      <Eyes y={49} dx={16} r={5} />
      <path d="M55.5 59.5c0-1.6 9-1.6 9 0 0 2-3 4.5-4.5 4.5s-4.5-2.5-4.5-4.5Z" fill="var(--color-peach-deep)" />
      <path d="M60 64v3m0 0c-1.5 4-7 4.5-9.5 1.5M60 67c1.5 4 7 4.5 9.5 1.5" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M38 66 22 63M38 71l-15 2M82 66l16-3M82 71l15 2" stroke={INK} strokeOpacity=".35" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
