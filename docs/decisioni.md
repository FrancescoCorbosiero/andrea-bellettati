# Decisioni

Le scelte che non si capiscono dal codice, con il perché. Una per paragrafo,
le più recenti in fondo.

## Un repository per sito e web app futura

La versione 2 (sito + parti da app in Konsta) e la futura web app (area clienti,
pannello di Andrea) vivono **nello stesso progetto**. Il ponte è il questionario:
oggi manda un'email, domani apre la scheda del cliente. Con due repository
questionario, design system e contenuti andrebbero scritti due volte e il
cliente passerebbe da un sito all'altro. Le aree future saranno `/area-clienti`
e `/gestione` (vedi [`web-app.md`](web-app.md)).

## Next.js 16 + React 19

Konsta UI esiste per React, Vue e Svelte: non per i template lato server. Next è
lo stesso stack del progetto
[`transfer-luxury-driver`](https://github.com/FrancescoCorbosiero/transfer-luxury-driver)
(stessi schemi: flusso a passi, foglio dal basso, invio SES), regge pagine
statiche veloci (Server Components, quasi niente JavaScript sulle pagine di
contenuto) e domani autenticazione, database e notifiche senza cambiare stack.

## Konsta solo dove serve l'app

Le pagine editoriali sono Tailwind + il Brand System: Konsta da solo sembra
"Impostazioni di iOS". Konsta entra dove l'interazione conta: i due
questionari (liste di campi, segmenti, chip, interruttori), la barra in basso
su telefono (Tabbar + ToolbarPane, lo stile vetro di iOS 26), il menu a foglio,
la ricerca del blog. Font e verde del brand arrivano a Konsta da
`--font-ios` e `--color-brand-primary`.

## Il vetro al posto dell'ombra a timbro

Il cliente non amava il bordo spesso con l'ombra piena "cartoon". La versione
tutta piatta (v5 "editoriale" del sito Astro) era stata scartata perché
appiattiva il sito: il vetro tiene gli stessi volumi con un materiale diverso.
Konsta 5 parla la stessa lingua (vetro di iOS 26), quindi parti da sito e parti
da app si somigliano.

## Questionario: email prima, WhatsApp come scelta

Nel sito Astro il questionario apriva WhatsApp con il testo pronto e mandava
l'email come rete di sicurezza. Qui il bottone principale è "Invia ad Andrea"
(nessun cambio di app, funziona anche da desktop); WhatsApp resta a un tocco,
sia prima ("Mandala da WhatsApp", che invia comunque anche l'email) sia dopo
l'invio ("Scrivimi subito su WhatsApp"). Il contatto non si perde in nessun caso.

## Niente prenotazione dello slot (CallModal)

Il sito Astro aveva un modale-segnaposto per scegliere uno slot (cal.com mai
collegato). Il questionario ora chiede "quando preferisci la chiamata"
(mattina, pomeriggio, sera) e Andrea richiama: un passaggio in meno. Se servirà
un vero calendario, entrerà nella web app.

## Eventi che scadono da soli

Un evento `upcoming` con la data passata diventa "già svolto" senza toccare il
Markdown, e non mostra più "Riserva il tuo posto". Le pagine con date (home,
eventi) si rigenerano ogni 12 ore (`revalidate`), così il "prossimo incontro"
resta vero anche senza un nuovo deploy.

Gli eventi già svolti **non si tolgono**: restano in `/eventi`, nella sezione
"Eventi passati" (dal più recente), con la data nella piastrella e la pagina
raggiungibile. Così chi arriva sul sito vede che gli incontri si fanno davvero e
può rileggere di cosa si è parlato. Cosa cambia a evento finito: niente
"Riserva il tuo posto" né calendario, niente offerta nei dati strutturati
(`Offer`), e il testo della pagina va riscritto al passato.

## Fogli e cronologia

Aprire il questionario o il menu aggiunge un passo alla cronologia: il gesto
"indietro" del telefono chiude il foglio invece di lasciare la pagina. Andando a
un'altra pagina dal menu, il passo viene sostituito, mai "tornato indietro"
(un "indietro" mentre parte la navigazione la annullerebbe).

## Contenuti in Markdown, per ora

Articoli ed eventi restano file Markdown con lo schema del sito Astro: Andrea li
può aggiungere senza codice e il passaggio dalla versione Astro è stato una
copia. Nel pannello della web app diventeranno modificabili da browser.

## Le animazioni: lo stesso motore GSAP del sito Astro

Nella prima stesura della versione 2 le animazioni erano state semplificate
(comparse in CSS e pochi effetti scritti a mano). Era una scelta, non un limite
di Next, e toglieva proprio una parte del carattere del sito Astro. Ora c'è lo
stesso motore: GSAP (ScrollTrigger, SplitText) e Lenis, con la stessa API ad
attributi (`src/lib/motion`). Le pagine restano Server Component e il markup
dice cosa si muove; un solo componente client (`MotionPage`, in
`app/template.tsx`) accende gli effetti a ogni pagina e li smonta prima che
React tolga la pagina, così i titoli divisi tornano com'erano.

La regola per non litigare con React: i cambi di struttura (titoli divisi da
SplitText, nodi aggiunti) solo sul markup dei Server Component o su elementi
che non cambiano mai tra un render e l'altro. Nei questionari (Konsta) si
anima solo posizione e opacità: il passo entra dal lato giusto, la zampina
salta sulla barra, i campi sbagliati fanno "no-no", all'invio partono i
coriandoli. Lo scroll morbido si ferma quando c'è un foglio aperto. Con
"riduci movimento" il motore non parte e Lenis resta spento.

## Leggerezza: misurata, non a occhio

Next + React + Konsta + GSAP sulla stessa pagina hanno un costo, e una CDN non
lo toglie: la CDN accorcia la strada dei file (cache vicina, brotli, file con
hash tenuti in cache per sempre), ma il JavaScript va comunque compilato ed
eseguito sul telefono. Per questo si misura il tempo in cui il thread
principale resta bloccato (TBT, come Lighthouse): telefono medio simulato
(412×823, CPU 4× più lenta), build di produzione, mediana di 3 caricamenti.

| Pagina | Motore GSAP alla prima versione | Ora | v2 senza GSAP |
|---|---|---|---|
| Home | 510 ms | 197 ms | 73–239 ms |
| Approccio | 278 ms | 61 ms | 54 ms |
| Consulenza | 484 ms | 154 ms | 22 ms |
| Lavora con noi | 279 ms | 82 ms | 67 ms |
| Chi sono | 424 ms | 58 ms | 59 ms |

I numeri valgono come confronto dentro la stessa sessione di misura: la stessa
build, rimisurata ore dopo su una macchina più lenta, dà valori fino a 1,8
volte più alti.

FCP e LCP non cambiano (la pagina è HTML statico e si vede subito). Le scelte
che hanno fatto la differenza:

- **Il motore arriva dopo la pagina** (import dinamico in `MotionPage` e
  `SmoothScroll`): GSAP non si compila insieme all'idratazione. JavaScript
  iniziale della home: circa 155 KB brotli invece di 205 (i polyfill `core-js`
  li scaricano solo i browser vecchi). Con "riduci movimento" GSAP non si
  scarica proprio.
- **Rivelazioni con IntersectionObserver**, non ScrollTrigger: niente letture
  di layout all'avvio, e SplitText divide un titolo solo quando si avvicina
  (prima: tutti i titoli all'avvio, 80–137 ms da soli).
- **Sezioni ferme con `position: sticky`**, non i pin di ScrollTrigger: un pin
  creato a pagina caricata fa ricalcolare tutta la pagina (circa 150 ms) e
  aggiunge un nodo intorno alla sezione.
- **Avvio a tappe**: le sezioni legate allo scroll nascono una per task.
- **Questionari senza GSAP**: gli effetti piccoli sono Web Animations del
  browser (`fx.ts`).
- **Il codice dei fogli al primo segno di intenzione**: prima si precaricava
  a pagina ferma, ed erano 180–300 KB da compilare anche per chi legge e
  basta (e sulla pagina della consulenza, che ha il questionario in pagina).

**Perché il motore parte dopo l'idratazione, e non prima.** Su un telefono
medio, dal primo disegno della pagina all'avvio del motore il thread
principale è sempre occupato: è lavoro di CPU, non attesa della rete.
- **React e Next:** più della metà, per l'idratazione.
- **Stili e layout:** tra il 10 e il 30%.
- **Il motore:** il 10–15%, quasi tutto la compilazione di GSAP alla prima visita.

Si è provato a far partire l'import prima dell'idratazione, da
`instrumentation-client.ts`:

- **rete veloce:** l'idratazione finisce 0,16–0,27 s più tardi e le animazioni
  partono quando partivano (±0,1 s);
- **rete mobile lenta** (150 ms, 1,6 Mbit/s): le animazioni partono circa
  0,85 s prima, perché lo scaricamento si sovrappone all'idratazione. La
  pagina però diventa interattiva fino a 0,2 s dopo.

Il motore resta dopo l'idratazione: prima la pagina che risponde, poi gli
effetti. Lo scaricamento lo accorciano la CDN e la cache del browser: il file
ha l'hash nel nome e resta in cache un anno. Un import nel modulo di
`SmoothScroll` invece non anticipa niente, perché React valuta quel modulo solo
verso la fine dell'idratazione.

Il sito Astro, per confronto, compilava il suo motore GSAP all'avvio: 287–475
ms di TBT sulle stesse pagine.

Dietro la CDN (header verificati sulla build, vedi `cdn-caching.md` nella
documentazione di Next 16; per Cloudflare regole e script sono in
[`cloudflare.md`](cloudflare.md)):

- Pagine statiche `s-maxage=31536000`; home ed eventi `s-maxage=43200,
  stale-while-revalidate` (si rigenerano ogni 12 ore); `/_next/static` e le
  immagini ottimizzate `max-age=…, immutable`. La CDN deve rispettare
  `Cache-Control`.
- **A ogni deploy si svuota la cache dell'HTML** sulla CDN: l'HTML vecchio
  punta ai file della build vecchia.
- I cambi pagina chiedono l'RSC con l'header `rsc` e il parametro `_rsc`
  (senza, Next risponde 307 verso l'URL giusto): la CDN deve inoltrare
  l'header e tenere i parametri nella chiave di cache, o servirebbe l'HTML al
  posto dell'RSC.
- `/_next/image` sceglie AVIF, WebP o JPEG dall'header `Accept` e risponde
  `Vary: Accept`: la CDN deve variare su `Accept` (o normalizzarlo), altrimenti
  un browser senza AVIF potrebbe ricevere un AVIF.

## Cloudflare: cosa sta in cache

Cloudflare tiene in cache HTML, RSC e file di Next seguendo il `Cache-Control`
del sito (e niente cache dove il sito non lo dice). Restano fuori:

- le API;
- le richieste RSC incoerenti, che metterebbero l'HTML al posto dell'RSC;
- `/_next/image`.

Le immagini restano fuori perché lo stesso indirizzo dà AVIF, WebP o JPEG
secondo il browser, e sui piani Free e Pro Cloudflare non può tenerne le
varianti separate. Il browser le conserva comunque per 10 anni.

Tutto questo è automatico. Il servizio `cloudflare` di `docker-compose.yml`
parte a ogni deploy e, quando il dominio pubblico serve la build nuova:

- allinea regole e impostazioni della zona;
- svuota la cache solo se la build è cambiata.

Senza token non fa nulla. Le regole create da altri non le tocca. Se il piano
rifiuta l'intestazione nella regola RSC, ripiega da solo.

Il limite di invii dei questionari legge l'IP da `CF-Connecting-IP`. Dettagli e
perché in [`cloudflare.md`](cloudflare.md).

## La trama nelle hero: solo CSS, sfumata, e visibile

Dietro a ogni hero c'è una trama di zampine e crocchette (`--pattern-paws`,
`.pattern` in `globals.css`, si mette con `<HeroPattern />`). È una tessera SVG
nel CSS (come `--paw` e `--tick`): nessun file in più da scaricare e nessun
JavaScript nuovo. Zampine dritte (niente rotazioni) e una maschera che la
spegne verso il testo.

- **Due toni**: `dark` (zampine crema, anelli pesca) sui fondi scuri, `light`
  (zampine salvia, anelli pesca scuro) sui chiari.
- **Due sfumature**: `side`, un alone dal bordo destro fino ai bordi alto e
  basso, per le hero con la foto a destra o il vuoto a destra; `halo`, a metà
  altezza e spento prima dei bordi, per le testate chiare senza sfondo (servizi,
  eventi, blog), dove un taglio netto delle zampine si vedrebbe.
- **Il genitore** deve essere `relative isolate`: la trama sta sotto ai
  contenuti ma sopra al suo sfondo.

L'effetto è fatto di tre parti, tutte leggere. L'entrata è una dissolvenza in
sola opacità. La deriva allo scroll è il `data-speed` che il motore già conosce
(lo strato è più alto del riquadro del 12%, così i bordi non si scoprono mai).
La maschera sta sul contenitore fermo, non sullo strato che si muove. Con
"riduci movimento" lo strato resta fermo e visibile.

**Visibile, non solo presente.** La prima versione c'era ma non si vedeva: la
zampina più chiara si staccava dallo sfondo di 23 livelli su 255 (nel 99% della
zona destra, 11). Ora si misura anche questo, confrontando la hero con e senza
trama pixel per pixel (home, desktop 1440×900, build di produzione):

| Zona della hero | Prima | Ora |
|---|---|---|
| Destra (70–100%): massimo | 23 | 58 |
| Destra: 99° percentile | 11 | 41 |
| Sinistra, dietro al testo (0–45%): 99° percentile | 0 | 1 |

La regola pratica: nella zona piena la zampina deve staccarsi di 40–60 livelli,
e dietro al testo il 99° percentile deve restare a 1–2.

**Prestazioni**, come il resto (build di produzione, telefono medio simulato
412×823, CPU 4× più lenta, Chromium senza GPU, 8 prove alternate con e senza
trama, home):

| | Con la trama | Senza |
|---|---|---|
| TBT in caricamento: mediana (intervallo) | 221 ms (176–294) | 227 ms (157–282) |
| Scroll di 2,5 s: frame mediano | 16,7 ms | 16,7 ms |
| Frame oltre i 33 ms, su circa 149 | 0 | 0 |

La differenza non si distingue dal rumore: non c'è JavaScript nuovo, e con tre
sole prove la mediana oscillava da una parte e dall'altra (241 contro 358, poi
234 contro 141). Chromium headless compone su CPU, quindi per la maschera è un
caso pessimistico rispetto a un telefono con la GPU; ma non è una prova su un
telefono vero. Se lì si vedessero scatti, il primo passo è togliere il
`data-speed` dallo strato.

## Blog: blocchi interattivi nel Markdown e audit da telefono

Gli articoli restano Markdown, ma possono contenere quattro **blocchi speciali**,
scritti come recinti di codice (sintassi in testa a `renderArticle`, in
`src/lib/content.ts`): `carte` (il gioco "si può o non si può"), `checklist`
(lista da spuntare, ricordata dal browser), `avviso` (riquadro pesca) e
`schede` (griglia di schede, una per `### titolo`). Così un contenuto come la
guida di Natale entra nel blog senza HTML a mano e senza un secondo stile:
Andrea scrive righe di testo, il sito impagina con il Brand System. Solo le
carte e la lista arrivano nel browser (componenti client piccoli, senza
librerie nuove); avviso e schede sono HTML del server. Senza JavaScript le
carte mostrano già la risposta e la lista è fatta di caselle normali. Le carte
non si capovolgono in 3D (niente rotazioni): la risposta compare con una
dissolvenza.

Dall'audit del blog su telefono (390×844) e desktop (1440×900):

- **Indice**: le card su telefono erano una per schermata (tessera 16:10 alta
  ~215 px). Ora sotto i 640 px sono righe: tessera a sinistra, titolo e due
  righe di sommario a destra. La pagina passa da circa 7.300 a 4.400 px.
- **Categorie**: su telefono andavano a capo su tre righe; ora scorrono in una
  riga sola fino al bordo dello schermo.
- **In evidenza**: l'articolo in evidenza compariva due volte (in alto e primo
  nella griglia). Ora nella griglia torna solo quando cerchi o filtri.
- **Articolo**: la colonna di testo era larga 816 px (circa 90 battute per
  riga); ora 44rem (circa 70), con il testo a 17,5 px sul telefono. Su desktop
  l'indice sta fermo di lato e accende la sezione che stai leggendo; sul
  telefono resta in testa. La trama di zampine c'è anche dietro alla testata
  dell'articolo (prima mancava, unica testata del sito senza), e se
  l'articolo ha una `cover` ora si vede anche in pagina, non solo nella card.

## La home su telefono: proporzioni a misura di schermo

Su telefono la home sembrava la versione desktop ristretta: 19 schermi da
scorrere, titoli che non riempivano la larghezza, Andrea visibile solo dopo
aver scorso. Francesco ha approvato la revisione blocco per blocco. Le regole:

- titoli in `vw`, che riempiono la riga; foto da bordo a bordo; bottoni
  principali larghi quanto il testo;
- altezze in `svh`, cioè lo spazio che resta con le barre del browser (su un
  iPhone da 390 px sono circa 664 px): ogni blocco sta in uno o due schermi;
- meno testo nel primo schermo: etichetta, spunte, "Lavora con noi" e la frase
  sul veterinario si vedono da 768px in su; il veterinario resta nel blocco
  "Approccio" e nelle domande. Con un evento in programma, il suo biglietto
  prende il posto della frase.

Sta tutto in `src/app/home-telefono.css`, sotto i 768px e dentro `.home`: niente
JavaScript in più, da tablet in su non cambia nulla. Valgono per tutto il sito
solo il bottone "Consulenza" che sporge dalla barra in basso e il piè di pagina
su due colonne.

Il fondo sabbia `#f1ebdf` dava un tono giallino: ora è un bianco neutro
`#f6f5f3` (fasce `#e7e5e1`). Il resto della palette non cambia: "Cielo", una
prova in azzurro, era troppo lontana da quella che il cliente conosce.

## Anteprime social: generate al build, la foto vince

Blog, articoli ed eventi non avevano un'immagine quando il link girava su
WhatsApp o Facebook. Ora la disegna `src/lib/og.tsx` (`ImageResponse` di Next),
una per pagina e tutte al build: titolo in Anton, foto di Andrea nella cornice
di vetro, marrone per il blog e verde notte per gli eventi. Un articolo nuovo ha
la sua senza fare niente; se ha una `cover`, si usa quella. Lo stato dell'evento
non c'è, perché cambia da solo e l'immagine no. I font in `src/fonts/og` sono gli
stessi del sito convertiti in TTF: `ImageResponse` non legge i WOFF2.

## Antispam: il tempo di compilazione è obbligatorio

`/api/richiesta` rifiuta le richieste senza `elapsedMs`: prima bastava ometterlo
per saltare il controllo. Il limite per IP continua a fidarsi di
`CF-Connecting-IP`, che si può falsificare solo arrivando al server senza passare
da Cloudflare: il firewall del server deve quindi accettare solo gli indirizzi di
Cloudflare.

## Questionari: ritratti disegnati e niente corsivo

Cane e gatto sono due disegni SVG nei colori del brand (`PetPortraits.tsx`): del
gatto non abbiamo una foto nostra, e una foto sola avrebbe stonato accanto a un
disegno. Pesano poco e restano nitidi a ogni misura. Il nome sulla medaglietta è
in Bricolage, come inciso; senza nome c'è la zampina. Le icone stanno solo dove
dicono qualcosa (cibo, taglia, contatti): "Cosa ti preoccupa" resta di solo
testo. Dove parla Andrea (contatti, saluto finale) c'è il suo viso.

Cosa è necessario si capisce dalla forma, non da un avviso: i campi necessari
sono pieni, con un cerchietto che diventa una spunta; i facoltativi sono solo un
contorno e si riempiono se li usi; "Continua" si accende appena c'è il
necessario, anche con i facoltativi vuoti. Resta premibile anche prima, perché
così mostra cosa manca.

## Gestionale: un'applicazione a parte, collegata con una copia

Il pannello di Andrea vive in `ab-dashboard`, su un sottodominio. L'email resta la
strada principale: la copia parte dopo la risposta alla persona, con tre
tentativi e un codice unico contro i doppioni. L'iscrizione alla newsletter vale
solo dopo la conferma dall'email. Se i tre tentativi falliscono la richiesta resta
nell'email e si importa da lì: nessun recupero automatico più tardi, per ora.

La copia parte solo con `GESTIONALE_URL` e `GESTIONALE_TOKEN`; iscrizioni, testi e
informativa cambiano con `NEXT_PUBLIC_NEWSLETTER=true`. Le tre righe si accendono
insieme, perché l'informativa deve parlare del gestionale quando riceve i dati.
