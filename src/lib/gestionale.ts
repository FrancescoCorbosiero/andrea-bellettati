import type { RequestPayload } from './forms';

/**
 * Il gestionale di Andrea (repository ab-dashboard, sullo stesso server):
 *   GESTIONALE_URL    indirizzo interno, es. http://gestionale:3000
 *   GESTIONALE_TOKEN  la chiave condivisa (là si chiama SITE_API_TOKEN)
 * Senza, il sito funziona come prima: solo email.
 */
const config = () => {
  const url = process.env.GESTIONALE_URL?.trim().replace(/\/$/, '');
  const token = process.env.GESTIONALE_TOKEN?.trim();
  return url && token ? { url, token } : null;
};

async function call(path: string, body: unknown): Promise<number> {
  const cfg = config();
  if (!cfg) return 0;
  try {
    const res = await fetch(cfg.url + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.token}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
      cache: 'no-store',
    });
    return res.status;
  } catch {
    return -1;
  }
}

/**
 * Copia di una richiesta, dopo che l'email ad Andrea è già partita. Il codice
 * unico fa sì che un nuovo tentativo non la registri due volte.
 */
export async function copyToGestionale({ newsletter, ...request }: RequestPayload): Promise<void> {
  if (!config()) return;
  const id = crypto.randomUUID();
  for (const wait of [0, 2_000, 15_000]) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    const status = await call('/api/v1/richieste', { id, newsletter, request });
    if (status === 200 || status === 201) return;
    if (status >= 400 && status < 500) {
      console.error(`[gestionale] richiesta rifiutata: ${status}`);
      return;
    }
  }
  console.error("[gestionale] non risponde: la richiesta resta nell'email e si può importare da lì");
}

/** Chiede l'iscrizione: il gestionale manda l'email con il link di conferma. */
export const askNewsletter = async (email: string, name: string) => (await call('/api/v1/iscrizioni', { email, name })) === 202;
