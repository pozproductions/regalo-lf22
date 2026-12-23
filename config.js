/**
 * config.js — Personalizzazione della Caccia al Tesoro di Natale
 *
 * Modifica SOLO questo file per cambiare titoli, testi, risposte,
 * aiutini e percorsi delle fotografie in assets/.
 * Non serve toccare index.html, style.css o app.js.
 */

window.TREASURE_CONFIG = {
  music: {
    enabled: true,
    src: "assets/JingleBells.mp3",
    volume: 0.65
  },

  intro: {
    title: "Buon Natale Laurix!",
    subtitle: "Un cambio di programma dell'ultimo minuto ha impedito al tuo regalo di essere qui oggi... Risolvi questi 5 piccoli enigmi per scoprire dove si trova.",
    image: "assets/intro.jpg",
    buttonText: "🎄 Inizia la Caccia al Regalo 🎄"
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
    // Puoi usare sia emoji che percorsi immagine (es. "assets/memory1.jpg", .png, .webp)
    cards: ["🎄", "🎁", "⭐", "❄️", "🔔", "🦌"],
    clueCaption: "Ottimo lavoro! Ecco un altro pezzetto del mistero."
  },

  stage3_simon: {
    title: "Enigma 3: Lucine del Castello",
    instruction: "Osserva la sequenza delle lucine e ripetila nell'ordine giusto!",
    image: "assets/indizio3.jpg",
    rounds: [3, 4, 5],       // Lunghezza sequenza per ogni giro (3 giri totali)
    clueCaption: "Ottimo ritmo! Le lucine hanno sbloccato il terzo indizio."
  },

  stage4_zoom: {
    title: "Enigma 4: Aguzza la vista",
    instruction: "Che cos'è questo dettaglio? Scrivi la risposta per allargare l'inquadratura.",
    image: "assets/indizio4.jpg",
    zoomScale: 3.5,          // Fattore di ingrandimento iniziale
    zoomOrigin: "50% 50%",   // Punto focale dello zoom (es. "30% 70%")
    acceptedAnswers: ["albero", "abete", "natale", "albero di natale"], // Case-insensitive e senza accenti
    hint: "È qualcosa che sta in salotto solo a dicembre...",
    clueCaption: "Esatto! Ora l'inquadratura è molto più chiara."
  },

  stage5_scratch: {
    title: "Ultimo passo: Gratta la neve",
    instruction: "Strofina lo schermo con il dito per scoprire il nascondiglio finale.",
    image: "assets/indizio5.jpg",
    finalTitle: "Buon Natale! 🎄",
    finalMessage: "Hai trovato l'ultimo indizio: corri a prendere il tuo regalo!"
  }
};
