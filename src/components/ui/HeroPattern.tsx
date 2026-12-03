/**
 * La trama di zampine e crocchette dietro a una hero (stile in globals.css,
 * `.pattern`). Il genitore deve essere `relative isolate`: la trama sta sotto
 * ai contenuti ma sopra al suo sfondo.
 *
 * - `tone`: "dark" per i fondi scuri (zampine crema), "light" per i chiari
 *   (zampine salvia).
 * - `fade`: "side" è un alone dal bordo destro che arriva fino ai bordi alto
 *   e basso (hero con la foto a destra, o il vuoto a destra); "halo" sta a
 *   metà altezza e si spegne prima dei bordi (testate chiare senza sfondo,
 *   dove un taglio netto si vedrebbe).
 *
 * Server Component: nessuno stato. Lo strato deriva piano con lo scroll
 * grazie a `data-speed` (il motore c'è già) ed è fermo con "riduci movimento".
 */
export default function HeroPattern({ tone = 'dark', fade = 'side' }: { tone?: 'dark' | 'light'; fade?: 'side' | 'halo' }) {
  return (
    <div aria-hidden className={`pattern${fade === 'halo' ? ' pattern-halo' : ''}${tone === 'light' ? ' pattern-light' : ''}`}>
      <div className="pattern-tile" data-speed="0.1" />
    </div>
  );
}
