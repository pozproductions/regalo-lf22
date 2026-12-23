/**
 * config.js — Personalizzazione della Caccia al Tesoro di Natale
 *
 * Modifica SOLO questo file per cambiare titoli, testi, risposte,
 * aiutini e percorsi delle fotografie in assets/.
 * Non serve toccare index.html, style.css o app.js.
 */

window.TREASURE_CONFIG = {
  intro: {
    title: "Buon Natale Laurix!",
    subtitle: "Un cambio di programma dell'ultimo minuto ha impedito al tuo regalo di essere qui oggi... Risolvi questi 4 piccoli enigmi per scoprire dove si trova.",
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
    clueCaption: "Ottimo lavoro! Ecco un altro pezzetto del mistero."
  },

  stage3_zoom: {
    title: "Enigma 3: Aguzza la vista",
    instruction: "Che cos'è questo dettaglio? Scrivi la risposta per allargare l'inquadratura.",
    image: "assets/indizio3.jpg",
    zoomScale: 3.5,          // Fattore di ingrandimento iniziale
    zoomOrigin: "50% 50%",   // Punto focale dello zoom (es. "30% 70%")
    acceptedAnswers: ["albero", "abete", "natale", "albero di natale"], // Case-insensitive e senza accenti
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
