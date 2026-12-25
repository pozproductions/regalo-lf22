/**
 * config.js — Personalizzazione della Caccia al Tesoro di Natale
 *
 * Modifica SOLO questo file per cambiare titoli, testi, risposte,
 * aiutini e percorsi delle fotografie in assets/.
 * Non serve toccare index.html, style.css o app.js.
 */

window.TREASURE_CONFIG = {
  // === MODALITÀ LF22 (Originale) ===
  headerIdle: "Natale 2026",

  music: {
    enabled: true,
    src: "assets/JingleBells.mp3",
    volume: 0.65
  },

  intro: {
    title: "Buon Natale Laurix!",
    subtitle: "Un cambio di programma dell'ultimo minuto ha impedito al tuo regalo di essere qui con noi... Risolvi questi 5 piccoli enigmi per scoprire dove si trova.",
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
    clueCaption: "Ottimo lavoro! Hai capito in che stanza porta l'indizio?"
  },

  stage3_simon: {
    title: "Enigma 3: Lucine del Castello",
    instruction: "Osserva la sequenza delle lucine e ripetila nell'ordine giusto!",
    image: "assets/indizio3.jpg",
    rounds: [3, 4, 5],       // Lunghezza sequenza per ogni giro (3 giri totali)
    clueCaption: "Brava! Se hai capito di cosa si tratta dimostralo nel prossimo enigma!"
  },

  stage4_zoom: {
    title: "Enigma 4: Aguzza la vista",
    instruction: "A che oggetto appartine questo dettaglio? Scrivi la risposta per allargare l'inquadratura.",
    image: "assets/indizio4.jpg",
    zoomScale: 4,          // Fattore di ingrandimento iniziale
    zoomOrigin: "75% 41%",   // Punto focale dello zoom (centrato sulla serratura)
    acceptedAnswers: ["Armadio", "Schedario", "Armadio Garage", "Coso del Garage"], // Case-insensitive e senza accenti
    hint: "Ozzy l'ha indovinato subito...",
    clueCaption: "🎁 Esatto! 🎁"
  },

  stage5_scratch: {
    title: "Quindi dove devi cercare quando torni a casa?",
    instruction: "Gratta per essere sicura",
    image: "assets/indizio5.jpg",
    finalTitle: "Buon Natale Morini!! 😘 ♥️ 🎄",
    finalMessage: "Io e Ozzy ti vogliamo bene e siamo curiosi di vedere la tua faccia quando lo scarterai 😁"
  },

  // === MODALITÀ POZ (Testi, musica e icone indipendenti) ===
  poz: {
    headerIdle: "25 Dicembre 2026",

    music: {
      enabled: true,
      src: "assets/poz.mp3?v=3",
      volume: 0.65
    },

    intro: {
      title: "Buon Natale Laurix!",
      subtitle: "Un cambio di programma dell'ultimo minuto ha impedito al tuo regalo di essere qui con noi... Risolvi questi 5 piccoli enigmi per scoprire dove si trova.",
      buttonText: "🤘 Inizia la Caccia al Regalo 🤘"
    },

    stage1_swap: {
      title: "Enigma 1: Ricomponi l'indizio",
      instruction: "Tocca due tessere per scambiarle di posto.",
      clueCaption: "Primo indizio sbloccato! Riconosci questo posto?"
    },

    stage2_memory: {
      title: "Enigma 2: Memory di Natale",
      instruction: "Trova tutte le 6 coppie per sbloccare la prossima foto.",
      // Simboli SVG metal disponibili: "skull", "horns", "bolt", "guitar", "flame", "bat"
      cards: ["skull", "horns", "bolt", "guitar", "flame", "bat"],
      clueCaption: "Ottimo lavoro! Hai capito in che stanza porta l'indizio?"
    },

    stage3_simon: {
      title: "Enigma 3: Lucine del Castello",
      instruction: "Osserva la sequenza delle lucine e ripetila nell'ordine giusto!",
      clueCaption: "Brava! Se hai capito di cosa si tratta dimostralo nel prossimo enigma!"
    },

    stage4_zoom: {
      title: "Enigma 4: Aguzza la vista",
      instruction: "A che oggetto appartine questo dettaglio? Scrivi la risposta per allargare l'inquadratura.",
      hint: "Ozzy l'ha indovinato subito...",
      clueCaption: "✔️ Esatto! ✔️"
    },

    stage5_scratch: {
      title: "Quindi dove devi cercare quando torni a casa?",
      instruction: "Gratta per essere sicura",
      finalTitle: "Buon Compleanno di Gesù!! 😘 ♥️ ",
      finalMessage: "Io e Ozzy ti vogliamo bene e siamo curiosi di vedere la tua faccia quando lo scarterai 😁"
    }
  }
};
