# Showroom Mediaera

La selezione del 19 dicembre 2026 comprende 78 progetti e 204 schermate. Le 39 schede già presenti sono affiancate dalle quattro app e dai 35 moduli indicati con «Aggiungi» nel foglio di lavoro. La sezione reCoding raccoglie 39 moduli, compresi i quattro precedenti. Il progetto principale reCoding rimane in catalogo.

## Apertura e navigazione

Apri `dist/index.html` in un browser, oppure la copia autonoma `Showroom.html` prodotta dalla compilazione. Per distribuire il sito statico usa il contenuto di `dist/`. Il Dockerfile e la configurazione Nginx espongono solo quella cartella.

- Scopri si apre con reCoding, seguito da BlynkEyes. Propone dieci copertine sfogliabili e quattro novità.
- La ricerca si apre anche con il tasto /. I preferiti sono locali al browser.
- Seleziona un’app per aprire il dettaglio. Le frecce della tastiera cambiano immagine. Un clic apre la galleria a tutto schermo, un secondo clic ingrandisce il contenuto. Esc torna al livello precedente.
- Ogni app ha un indirizzo diretto, per esempio `/app/recoding/` o `/app/localizza/`. La selezione rapida apre ancora l’anteprima. I vecchi collegamenti come `#localizza` continuano a funzionare.

## Ricerca e campagne

`ricerca.json` associa a ciascun ID il percorso stabile, il tema della scheda e, per i progetti in evidenza, la copertina e una descrizione breve. Conserva gli indirizzi già pubblicati e prevedi un redirect se li cambi. Il generatore `seo.mjs` crea pagine statiche, metadati social, dati strutturati, robots.txt e la sitemap con le immagini. Il dominio canonico è https://showroom.pubblica.app/. Per provare i link statici senza JavaScript servi la cartella dist via HTTP.

Esegui `node build.mjs` e poi `node verify-seo.mjs`. Versiona anche le pagine prodotte in dist/app. Dopo il deploy verifica /sitemap.xml e /robots.txt. La sitemap può essere inviata tramite una proprietà verificata in Search Console.

I parametri UTM degli annunci non modificano il canonical. Al clic sui collegamenti di avvio delle schede, `dist/scheda.js` aggiunge in memoria l’evento `showroom_app_click` con `app_slug` al dataLayer. È un clic verso il prodotto. Per misurare registrazioni o utilizzo servono eventi sul prodotto stesso. La vetrina non carica tag pubblicitari né invia questi eventi a servizi esterni.

## Manutenzione

Modifica `catalogo.json`, `index.template.html`, `dist/app.js` e `dist/style.css`. Le immagini si trovano in `dist/assets`. Esegui `node build.mjs` per ricostruire `dist/index.html`, `dist/catalogo.js` e `Showroom.html`. La compilazione richiede Node.js e usa solo i moduli standard. Il file Excel non viene letto durante la compilazione.

La galleria di ogni app è una lista di coppie con percorso e didascalia. La prima schermata compare nella griglia. Il campo fresh individua le novità di questa edizione. Il campo area associa un modulo reCoding alla sua materia. L’ordine delle copertine e la selezione iniziale sono configurati in `dist/app.js`.

## Materiali e limiti

Le copertine illustrate di reCoding, BlynkEyes, RoboArm, RoboSoccer, VidMeUp, Simulatore gravitazionale 3D, Localizza, IamTrader, Fasi Lunari e iQTest sono originali generate con IA. Le gallerie usano schermate della vetrina precedente, pagine pubbliche, siti promozionali e dimostrazioni locali dei progetti. Per miniPaint la copertina di BlynkEyes è stata usata come immagine di lavoro. Le versioni mobili possono mostrare la pagina pubblica in uno schermo stretto. Le immagini non attestano un collaudo delle funzioni riservate. Marchio e font includono rispettivamente il riferimento alla fonte e la licenza in `dist/assets`.

Il Simulatore gravitazionale 3D è presentato tramite una prova locale. Per questo progetto e per reCoding OS manca un indirizzo pubblico del prodotto verificato. Alcuni link GitHub richiedono un’autorizzazione. Il catalogo è consultabile offline nella copia autonoma. I siti collegati richiedono una connessione.

## Pubblicazione

Il sito è disponibile su [showroom.pubblica.app](https://showroom.pubblica.app/). Il ramo main contiene la build statica. Dopo il push avviare il deploy dell’applicazione Mediaera Showroom in Coolify, attendere lo stato healthy e verificare la home e il percorso `/health`.

La selezione mantiene le precedenti esclusioni di BrosAI, Yalper LiveReplay, Yalper Pro, Gixel e aiSisto. I dati della collezione precedente sono conservati in `inventory.json`, `projects.mjs` e `screenshots.json` per documentare le fonti storiche. Per aggiornare le schede in vetrina usare `catalogo.json`.
