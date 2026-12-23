# SPEC.md — Caccia al Tesoro di Natale (Biglietto QR Interattivo)

## 1. Panoramica del Progetto
Web app statica, leggera e **mobile-first** pensata per essere aperta su smartphone tramite scansione di un QR code stampato su un biglietto di Natale.
L'utente affronta una sequenza di **4 mini-puzzle**; ogni puzzle risolto rivela una fotografia-indizio (e una breve didascalia) che aiuta a individuare il nascondiglio del regalo fisico.

### Requisiti Tecnici Fondamentali
- **Zero-build / Statico puro:** HTML5, CSS3 e JavaScript Vanilla (nessun framework, nessun bundler, nessun backend). Deve funzionare sia aprendo `index.html` in locale (`file://`), sia caricato direttamente su Netlify Drop, GitHub Pages o Cloudflare Pages.
- **Nessuna dipendenza esterna obbligatoria:** tutta la logica (inclusi coriandoli/neve e icone) deve essere locale/inline. Per i font, usare font di sistema puliti o Google Fonts con fallback immediato.
- **Configurazione centralizzata:** tutti i testi, le soluzioni, gli aiuti e i percorsi delle foto devono stare in un unico file `config.js` facilmente modificabile senza toccare la logica dell'app.
- **Persistenza:** salvare lo stato di avanzamento in `localStorage` così da non perdere i progressi se il telefono va in standby o il browser viene chiuso per sbaglio.

---

## 2. Struttura dei File

~~~text
/
├── index.html          # Struttura semantica della SPA
├── style.css           # Stili mobile-first, animazioni, tema natalizio
├── config.js           # Tutte le personalizzazioni (testi, soluzioni, percorsi foto)
├── app.js              # Motore di stato, salvataggio, navigazione e logica dei 4 puzzle
└── assets/
    ├── indizio1.jpg    # Foto per Puzzle 1 (Swap Puzzle)
    ├── indizio2.jpg    # Foto per Puzzle 2 (Memory Lampo)
    ├── indizio3.jpg    # Foto per Puzzle 3 (Foto Zoomata)
    └── indizio4.jpg    # Foto per Puzzle 4 (Gratta e Vinci Finale)
~~~

> **Nota per lo sviluppo:** se i file in `assets/` non sono ancora presenti, prevedere un fallback elegante (es. immagini segnaposto generate via SVG/Canvas) per poter testare subito l'intera app.

---

## 3. UI/UX e Tema Grafico
- **Mobile-first rigoroso:** layout a colonna singola centrata (`max-width: 480px`), altezza gestita con `100dvh`, aree di tocco minime `44x44px`, nessuna interazione dipendente da `:hover`.
- **Estetica:** tema natalizio moderno, pulito e caldo (non kitsch). Palette suggerita: sfondo verde bosco scuro (`#0f241e`) o blu notte (`#101926`), card in bianco caldo/crema (`#fdfaf5`) o vetro satinato scuro, accenti oro (`#d4af37`) e rosso bacca (`#c0392b`). Leggera nevicata animata in background (CSS o canvas leggero, non intrusiva).
- **Barra di avanzamento:** visibile durante i 4 step (es. `Tappa 1 di 4`).
- **Archivio "Indizi sbloccati":** un piccolo pulsante sempre accessibile in alto (es. icona lente/galleria con contatore) che apre un modale con le foto e le didascalie degli indizi già risolti, utile mentre la persona gira per casa.
- **Reset nascosto (per test):** un piccolo link discreto nel footer (es. "Ricomincia da capo" con finestra di conferma) per azzerare il `localStorage`.

---

## 4. Flusso Applicativo e Specifiche dei 4 Puzzle

### Schermata 0: Benvenuto (Intro)
- Titolo personalizzabile (da `config.js`), breve messaggio introduttivo e pulsante grande **"Inizia la caccia al tesoro"**.

---

### Tappa 1: Swap Puzzle (Scambia le tessere)
- **Obiettivo:** ricomporre l'immagine `assets/indizio1.jpg` divisa in una griglia **3x3** (9 tessere).
- **Gestione immagine:** ritagliare automaticamente l'immagine in un quadrato `1:1` centrato (usando Canvas o `background-size`/`object-fit` coerenti) in modo che foto verticali o orizzontali non vengano mai deformate.
- **Interazione touch:**
  1. Tocca la prima tessera -> si evidenzia con bordo oro e leggero scale-up.
  2. Tocca una seconda tessera -> le due tessere si scambiano di posto.
  3. Toccare la stessa tessera la deseleziona.
- **Mescolamento:** all'avvio le tessere devono essere mescolate garantendo che almeno 6 tessere non siano già nella posizione corretta.
- **Aiutino:** pulsante discreto "Aiutino" (disponibile dopo 8 mosse o 20 secondi) che evidenzia brevemente una tessera fuori posto oppure la sposta automaticamente al posto giusto.
- **Completamento:** quando tutte le 9 tessere sono in ordine, i bordi della griglia spariscono mostrando la foto intera nitida, appare la didascalia dell'indizio e il pulsante **"Vai al prossimo indizio"**.

---

### Tappa 2: Memory Lampo Natalizio
- **Obiettivo:** trovare tutte le coppie in una griglia **4x3** (12 carte = 6 coppie).
- **Grafica carte:** dorso con motivo natalizio uniforme; fronte con 6 simboli natalizi ben distinguibili (SVG puliti o emoji ad alta leggibilità: 🎄, 🎁, ⭐, ❄️, 🔔, 🦌).
- **Interazione:**
  - Animazione flip 3D fluida al tocco.
  - Massimo 2 carte scoperte contemporaneamente; bloccare i tap durante i `700ms` di attesa prima che una coppia errata si richiuda.
  - Le coppie trovate restano scoperte con un leggero bordo verde/oro.
- **Completamento:** trovate tutte le 6 coppie, la griglia lascia spazio alla rivelazione animata di `assets/indizio2.jpg`, alla didascalia dell'indizio e al pulsante **"Vai al prossimo indizio"**.

---

### Tappa 3: Parola Chiave con Foto Zoomata
- **Obiettivo:** indovinare l'oggetto o il luogo mostrato in un forte ingrandimento di `assets/indizio3.jpg`.
- **Visualizzazione iniziale:** l'immagine è racchiusa in un contenitore con `overflow: hidden` e fortemente ingrandita tramite `transform: scale(zoomScale)` centrato su `transform-origin: zoomOrigin` (entrambi configurabili in `config.js`, es. `zoomScale: 3.8`, `zoomOrigin: "50% 50%"`, così da poter puntare esattamente sul dettaglio desiderato).
- **Interazione:**
  - Domanda/indovinello breve sopra l'input + campo di testo + pulsante **"Verifica"**.
  - Confronto flessibile della risposta: `trim()`, case-insensitive, rimozione degli accenti (es. `caffè` == `caffe`) e supporto a un array di parole chiave valide/sinonimi definito in `config.js`.
  - **Risposta errata:** breve animazione shake sull'input e messaggio incoraggiante. Dopo 2 tentativi sbagliati, sblocca/mostra il pulsante **"Mostra aiutino"** (testo configurabile in `config.js`).
- **Completamento:** a risposta esatta, l'immagine esegue una transizione fluida (`transition: transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)`) tornando a `scale(1)` per rivelare l'intera stanza/contesto. Appaiono didascalia e pulsante **"Vai all'ultimo indizio"**.

---

### Tappa 4: Gratta e Vinci Innevato (Finale)
- **Obiettivo:** grattare via col dito uno strato di ghiaccio/neve per rivelare `assets/indizio4.jpg` e il messaggio finale di auguri.
- **Implementazione tecnica:**
  - Un elemento `<canvas>` sovrapposto esattamente all'immagine `assets/indizio4.jpg` (stesse dimensioni responsive).
  - Il canvas è riempito con una patina "ghiaccio/neve" (gradiente argento-azzurro/bianco con leggera texture di fiocchi e scritta centrale *"Gratta con il dito"*).
  - **Cruciale per mobile:** impostare `touch-action: none` sul canvas per impedire lo scroll della pagina mentre l'utente gratta.
  - Gestire eventi unificati (`PointerEvents`: `pointerdown`, `pointermove`, `pointerup`) disegnando linee continue (`lineCap = 'round'`, `lineWidth` ~36–44px) con `globalCompositeOperation = 'destination-out'`.
- **Soglia di completamento:** calcolare periodicamente (es. ogni 150ms durante il trascinamento o su `pointerup`) la percentuale di pixel trasparenti campionando il canvas. Al raggiungimento del **60–65%** di area grattata:
  1. Il residuo del canvas svanisce in dissolvenza (`opacity: 0`, `pointer-events: none`).
  2. Parte un'animazione festosa di coriandoli/stelle cadenti su schermo.
  3. Appare la card finale con il messaggio di Buon Natale personalizzato e l'indicazione conclusiva per trovare il regalo.

---

## 5. Schema di `config.js`
Creare `config.js` esponendo un oggetto globale `window.TREASURE_CONFIG` con questa struttura chiara e commentata:

~~~javascript
window.TREASURE_CONFIG = {
  intro: {
    title: "Buon Natale!",
    subtitle: "Il tuo regalo è nascosto da qualche parte... Risolvi questi 4 piccoli enigmi per scoprire dove si trova.",
    buttonText: "Inizia la caccia"
  },
  stage1_swap: {
    title: "Enigma 1: Ricomponi l'indizio",
    instruction: "Tocca due tessere per scambiarle di posto.",
    image: "assets/indizio1.jpg",
    clueCaption: "Primo indizio sbloccato! Riconosci questo posto?"
  },
  stage2_memory: {
    title: "Enigma 2: Memory di Natale",
    instruction: "Trova tutte le 6 coppie per sbloccare la prossima foto.",
    image: "assets/indizio2.jpg",
    clueCaption: "Ottimo lavoro! Ecco un altro pezzetto del mistero."
  },
  stage3_zoom: {
    title: "Enigma 3: Aguzza la vista",
    instruction: "Che cos'è questo dettaglio? Scrivi la risposta per allargare l'inquadratura.",
    image: "assets/indizio3.jpg",
    zoomScale: 3.5,          // Fattore di ingrandimento iniziale
    zoomOrigin: "50% 50%",   // Punto focale dello zoom (es. "30% 70%")
    acceptedAnswers: ["albero", "abete", "natale"], // Case-insensitive
    hint: "È qualcosa che sta in salotto solo a dicembre...",
    clueCaption: "Esatto! Ora l'inquadratura è molto più chiara."
  },
  stage4_scratch: {
    title: "Ultimo passo: Gratta la neve",
    instruction: "Strofina lo schermo con il dito per scoprire il nascondiglio finale.",
    image: "assets/indizio4.jpg",
    finalTitle: "Buon Natale! 🎄",
    finalMessage: "Hai trovato l'ultimo indizio: corri a prendere il tuo regalo!"
  }
};
~~~

---

## 6. Criteri di Accettazione (Checklist QA)
- [ ] L'app si apre correttamente su mobile senza overflow orizzontale.
- [ ] Le foto in `assets/` mantengono le proporzioni corrette senza stiramenti in tutte e 4 le tappe.
- [ ] Nel Gratta e Vinci, passare il dito sul canvas non fa scorrere la pagina.
- [ ] Ricaricando la pagina alla Tappa 3, si riparte dalla Tappa 3 e gli indizi 1 e 2 restano consultabili nell'archivio.
- [ ] I file possono essere aperti direttamente via `index.html` senza errori CORS.