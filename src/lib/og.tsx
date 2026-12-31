import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';

/* =====================================================================
   L'anteprima social (1200×630) di blog, articoli ed eventi: quella che si
   vede quando il link gira su WhatsApp, Instagram o Facebook. Nasce al
   build, una per pagina, con il titolo e i colori del Brand System.
   Se una pagina ha una `cover`, vince la foto (vedi pageMetadata).

   I font sono in src/fonts/og: gli stessi del sito, in TTF, perché
   ImageResponse non legge i WOFF2. Non arrivano mai al browser.
   ===================================================================== */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = 'image/png';

const C = { cream: '#f1f2ea', peach: '#f4a98a', ink: '#15190f' };
/** Le due hero scure del sito: marrone per il blog, verde notte per gli eventi. */
const TONES = {
  brown: 'radial-gradient(circle at 78% 30%, #7a5a44 0%, #4a3426 58%)',
  forest: 'radial-gradient(circle at 78% 30%, #4a5a3a 0%, #1f2818 58%)',
};

const src = (...p: string[]) => readFile(path.join(process.cwd(), 'src', ...p));

const PAW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 44" fill="${C.cream}"><ellipse cx="12" cy="15" rx="4.3" ry="5.8"/><ellipse cx="21" cy="10" rx="4.3" ry="6"/><ellipse cx="30" cy="11" rx="4.3" ry="6"/><ellipse cx="38.5" cy="16" rx="4.3" ry="5.6"/><ellipse cx="25" cy="29" rx="9.5" ry="8"/></svg>`;
const PAW_URL = `data:image/svg+xml;base64,${Buffer.from(PAW).toString('base64')}`;
/** Zampine dritte, solo intorno alla foto: mai dietro al titolo. */
const PAWS = [
  [742, 36],
  [900, 22],
  [1068, 40],
  [1136, 190],
  [1136, 400],
  [742, 548],
  [910, 572],
  [1080, 556],
] as const;

/** Più il titolo è lungo, più il carattere scende: così resta staccato dal marchio. */
const titleSize = (t: string, note?: string) => {
  const n = t.length + (note ? 5 : 0); // la riga a mano occupa spazio: titolo un po' più piccolo
  return n <= 24 ? 104 : n <= 44 ? 84 : n <= 62 ? 70 : 60;
};

export async function ogImage({
  eyebrow,
  title,
  note,
  tone = 'brown',
}: {
  eyebrow: string;
  title: string;
  /** La riga scritta a mano sotto il titolo. */
  note?: string;
  tone?: keyof typeof TONES;
}): Promise<ImageResponse> {
  const [anton, bricolage, caveat, photo, logo] = await Promise.all([
    src('fonts/og/Anton-400.ttf'),
    src('fonts/og/Bricolage-700.ttf'),
    src('fonts/og/Caveat-600.ttf'),
    src('assets/home-hero.jpg'),
    src('assets/logo.jpg'),
  ]);
  const jpg = (b: Buffer) => `data:image/jpeg;base64,${b.toString('base64')}`;

  /* Qui servono <img> normali: è un disegno, non una pagina. */
  /* eslint-disable @next/next/no-img-element */
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', backgroundImage: TONES[tone], color: C.cream, fontFamily: 'Bricolage' }}>
        {PAWS.map(([left, top]) => (
          <img key={`${left}-${top}`} src={PAW_URL} width={42} height={37} alt="" style={{ position: 'absolute', left, top, opacity: 0.2 }} />
        ))}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 740, padding: '56px 0 56px 64px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <img src={jpg(logo)} width={60} height={60} alt="" style={{ borderRadius: 30, border: '2px solid rgba(255,255,255,0.9)' }} />
            <span style={{ marginLeft: 18, fontFamily: 'Anton', fontSize: 30, letterSpacing: 0.6 }}>ANDREA BELLETTATI</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ padding: '9px 20px', borderRadius: 999, background: C.peach, color: C.ink, fontSize: 24 }}>{eyebrow}</span>
            <span style={{ marginTop: 22, fontFamily: 'Anton', fontSize: titleSize(title, note), lineHeight: 1.22, textWrap: 'balance' }}>{title.toUpperCase()}</span>
            {note && <span style={{ marginTop: 14, fontFamily: 'Caveat', fontSize: 46, lineHeight: 1.1, color: C.peach }}>{note}</span>}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            right: 72,
            top: 96,
            display: 'flex',
            padding: 14,
            borderRadius: 40,
            background: 'rgba(255,255,255,0.18)',
            border: '1px solid rgba(255,255,255,0.45)',
            boxShadow: '0 30px 60px rgba(0,0,0,0.35)',
          }}
        >
          <img src={jpg(photo)} width={332} height={410} alt="" style={{ borderRadius: 28, objectFit: 'cover' }} />
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Anton', data: anton, weight: 400, style: 'normal' },
        { name: 'Bricolage', data: bricolage, weight: 700, style: 'normal' },
        { name: 'Caveat', data: caveat, weight: 600, style: 'normal' },
      ],
    },
  );
}
