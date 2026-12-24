/* ==========================================================================
   app.js — Motore SPA, persistenza localStorage, fallback SVG e 5 puzzle
   Zero dipendenze esterne · Funziona sia su http(s):// che via file://
   ========================================================================== */

(function () {
  "use strict";

  const CONFIG = window.TREASURE_CONFIG || {};
  const STORAGE_KEY = "natale_caccia_tesoro_v2";
  const THEME_STORAGE_KEY = "lf22_theme_mode";
  const TOTAL_STAGES = 5;
  const MEMORY_SYMBOLS = ["🎄", "🎁", "⭐", "❄️", "🔔", "🦌"];
  const POZ_MEMORY_KEYS =
    CONFIG.poz && Array.isArray(CONFIG.poz.cards) && CONFIG.poz.cards.length > 0
      ? CONFIG.poz.cards
      : CONFIG.poz && Array.isArray(CONFIG.poz.memoryCards) && CONFIG.poz.memoryCards.length > 0
        ? CONFIG.poz.memoryCards
        : ["skull", "horns", "bolt", "guitar", "flame", "bat"];

  function getActiveSection(sectionKey) {
    const base = CONFIG[sectionKey] || {};
    if (isPozMode() && CONFIG.poz && CONFIG.poz[sectionKey]) {
      return Object.assign({}, base, CONFIG.poz[sectionKey]);
    }
    return base;
  }

  function getHeaderIdleText() {
    if (isPozMode() && CONFIG.poz && typeof CONFIG.poz.headerIdle === "string") {
      return CONFIG.poz.headerIdle;
    }
    return CONFIG.headerIdle || "Natale 2026";
  }
  const SIMON_DEFAULT_ROUNDS = [3, 4, 5];
  const SIMON_FREQS = [523.25, 659.25, 783.99, 1046.5]; // Do5, Mi5, Sol5, Do6
  const SCRATCH_THRESHOLD = 0.62; // Soglia 60–65%
  const SWAP_HINT_MOVES = 8;
  const SWAP_HINT_SECONDS = 20;

  function loadTheme() {
    try {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } catch (_) {}
    return "lf22";
  }

  function saveTheme() {
    // Il tema parte sempre in LF22 Mode all'apertura della pagina
  }

  let currentTheme = loadTheme();

  function isPozMode() {
    return currentTheme === "poz";
  }

  /* ------------------------------------------------------------------------
   * 1. Generatore di immagini segnaposto SVG inline (zero CORS, file:// safe)
   * ------------------------------------------------------------------------ */
  function toSvgDataUri(svgMarkup) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgMarkup.trim());
  }

  function buildPlaceholderSvg(stageNum) {
    if (stageNum === 1) {
      // Camino natalizio con calze, ghirlanda e numeri sottili agli angoli
      return toSvgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
          <defs>
            <linearGradient id="wall1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#17382e"/>
              <stop offset="100%" stop-color="#0d201a"/>
            </linearGradient>
            <radialGradient id="fireGlow" cx="50%" cy="68%" r="42%">
              <stop offset="0%" stop-color="#ffbf5c" stop-opacity="0.88"/>
              <stop offset="55%" stop-color="#d45d2a" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#0d201a" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#ffdf78"/>
              <stop offset="50%" stop-color="#f28123"/>
              <stop offset="100%" stop-color="#c0392b"/>
            </linearGradient>
          </defs>
          <rect width="800" height="800" fill="url(#wall1)"/>
          <!-- Parete legno/boiserie -->
          <rect x="0" y="620" width="800" height="180" fill="#2c1d15"/>
          <rect x="0" y="620" width="800" height="12" fill="#432c20"/>
          <!-- Ghirlanda circolare in alto -->
          <circle cx="400" cy="185" r="95" fill="none" stroke="#1e5e46" stroke-width="34"/>
          <circle cx="400" cy="185" r="95" fill="none" stroke="#2c7a5b" stroke-width="18" stroke-dasharray="14 16"/>
          <circle cx="332" cy="135" r="10" fill="#c0392b"/>
          <circle cx="468" cy="145" r="10" fill="#d4af37"/>
          <circle cx="350" cy="252" r="9" fill="#d4af37"/>
          <circle cx="458" cy="242" r="10" fill="#c0392b"/>
          <path d="M368 102 L400 124 L432 102 L422 140 L400 128 L378 140 Z" fill="#c0392b"/>
          <!-- Struttura camino -->
          <rect x="130" y="340" width="540" height="320" rx="8" fill="#efe6d5"/>
          <rect x="110" y="318" width="580" height="34" rx="10" fill="#d9ccb4"/>
          <rect x="240" y="420" width="320" height="240" rx="14" fill="#1e1512"/>
          <rect x="110" y="646" width="580" height="32" rx="8" fill="#cabaa0"/>
          <!-- Luce fuoco -->
          <ellipse cx="400" cy="575" rx="260" ry="180" fill="url(#fireGlow)"/>
          <!-- Ceppi -->
          <rect x="315" y="610" width="170" height="26" rx="12" fill="#5e3a24" transform="rotate(-5 400 623)"/>
          <rect x="325" y="616" width="150" height="24" rx="11" fill="#472b1a" transform="rotate(6 400 628)"/>
          <!-- Fiamme -->
          <path d="M400 480 C445 535, 455 595, 400 618 C345 595, 355 535, 400 480 Z" fill="url(#flame)"/>
          <path d="M400 528 C425 562, 428 598, 400 612 C372 598, 375 562, 400 528 Z" fill="#fff0a6"/>
          <!-- Calze natalizie -->
          <g transform="translate(215 352)">
            <rect x="0" y="0" width="44" height="18" rx="6" fill="#fdfaf5"/>
            <path d="M4 18 H40 V78 C40 96, 26 106, 8 106 C-6 106, -12 96, -8 84 L4 74 Z" fill="#c0392b"/>
          </g>
          <g transform="translate(538 352)">
            <rect x="0" y="0" width="44" height="18" rx="6" fill="#fdfaf5"/>
            <path d="M4 18 H40 V78 C40 96, 54 106, 70 106 C84 106, 90 96, 86 84 L40 74 Z" fill="#1e5e46"/>
          </g>
          <!-- Stelle luminose -->
          <circle cx="110" cy="120" r="5" fill="#f5e6b3" opacity="0.8"/>
          <circle cx="685" cy="135" r="6" fill="#f5e6b3" opacity="0.85"/>
          <circle cx="620" cy="240" r="4" fill="#d4af37" opacity="0.8"/>
          <circle cx="170" cy="235" r="4" fill="#d4af37" opacity="0.75"/>
          <!-- Etichetta discreta segnaposto -->
          <rect x="210" y="726" width="380" height="42" rx="21" fill="rgba(11,26,22,0.72)" stroke="#d4af37" stroke-opacity="0.45"/>
          <text x="400" y="753" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" font-weight="600" fill="#f5e6b3">Segnaposto · assets/indizio1.jpg</text>
        </svg>
      `);
    }

    if (stageNum === 2) {
      // Finestra innevata con pacchetti regalo sul davanzale
      return toSvgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
          <defs>
            <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0f1e33"/>
              <stop offset="100%" stop-color="#224566"/>
            </linearGradient>
          </defs>
          <rect width="800" height="800" fill="#18382e"/>
          <!-- Cornice finestra -->
          <rect x="120" y="88" width="560" height="460" rx="20" fill="#f0e7d6"/>
          <rect x="150" y="118" width="500" height="400" rx="10" fill="url(#sky2)"/>
          <!-- Luna e neve fuori -->
          <circle cx="535" cy="215" r="50" fill="#f8ecc2"/>
          <circle cx="556" cy="202" r="44" fill="#162d47"/>
          <ellipse cx="400" cy="520" rx="300" ry="70" fill="#edf4f9"/>
          <!-- Fiocchi -->
          <circle cx="230" cy="190" r="6" fill="#fff" opacity="0.85"/>
          <circle cx="310" cy="270" r="4" fill="#fff" opacity="0.8"/>
          <circle cx="420" cy="175" r="5" fill="#fff" opacity="0.75"/>
          <circle cx="280" cy="365" r="5" fill="#fff" opacity="0.9"/>
          <circle cx="470" cy="320" r="6" fill="#fff" opacity="0.8"/>
          <circle cx="590" cy="360" r="4" fill="#fff" opacity="0.75"/>
          <!-- Traversi finestra -->
          <rect x="392" y="118" width="16" height="400" fill="#f0e7d6"/>
          <rect x="150" y="310" width="500" height="16" fill="#f0e7d6"/>
          <!-- Davanzale e mobile -->
          <rect x="85" y="538" width="630" height="32" rx="10" fill="#d9cbb3"/>
          <rect x="0" y="570" width="800" height="230" fill="#2c1d15"/>
          <!-- Regali sul mobile -->
          <g transform="translate(175 492)">
            <rect width="150" height="140" rx="12" fill="#c0392b"/>
            <rect x="64" width="22" height="140" fill="#e8c758"/>
            <rect y="58" width="150" height="22" fill="#e8c758"/>
            <circle cx="62" cy="-6" r="14" fill="none" stroke="#e8c758" stroke-width="9"/>
            <circle cx="88" cy="-6" r="14" fill="none" stroke="#e8c758" stroke-width="9"/>
          </g>
          <g transform="translate(365 518)">
            <rect width="128" height="114" rx="12" fill="#21614b"/>
            <rect x="54" width="20" height="114" fill="#f5e6b3"/>
            <rect y="48" width="128" height="20" fill="#f5e6b3"/>
          </g>
          <g transform="translate(525 538)">
            <rect width="110" height="94" rx="10" fill="#d4af37"/>
            <rect x="46" width="18" height="94" fill="#c0392b"/>
            <rect y="38" width="110" height="18" fill="#c0392b"/>
          </g>
          <!-- Etichetta discreta segnaposto -->
          <rect x="210" y="726" width="380" height="42" rx="21" fill="rgba(11,26,22,0.72)" stroke="#d4af37" stroke-opacity="0.45"/>
          <text x="400" y="753" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" font-weight="600" fill="#f5e6b3">Segnaposto · assets/indizio2.jpg</text>
        </svg>
      `);
    }

    if (stageNum === 3) {
      // Arco di castello notturno illuminato da lucine colorate (Simon)
      return toSvgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
          <defs>
            <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#070a14"/>
              <stop offset="100%" stop-color="#172342"/>
            </linearGradient>
          </defs>
          <rect width="800" height="800" fill="url(#sky3)"/>
          <!-- Stelle pixel -->
          <rect x="120" y="110" width="12" height="12" fill="#fff"/>
          <rect x="650" y="130" width="14" height="14" fill="#ffd248"/>
          <rect x="240" y="180" width="10" height="10" fill="#ffd248"/>
          <rect x="540" y="95" width="10" height="10" fill="#fff"/>
          <!-- Filo lucine -->
          <path d="M40 240 Q220 340 400 250 T760 240" fill="none" stroke="#a8aaa7" stroke-width="5"/>
          <circle cx="135" cy="285" r="24" fill="#d92d17"/>
          <circle cx="135" cy="285" r="36" fill="#ff5a45" opacity="0.28"/>
          <circle cx="275" cy="292" r="24" fill="#ffd248"/>
          <circle cx="275" cy="292" r="36" fill="#ffd248" opacity="0.28"/>
          <circle cx="425" cy="248" r="24" fill="#427ce8"/>
          <circle cx="425" cy="248" r="36" fill="#427ce8" opacity="0.32"/>
          <circle cx="575" cy="272" r="24" fill="#317a33"/>
          <circle cx="575" cy="272" r="36" fill="#52c755" opacity="0.28"/>
          <circle cx="700" cy="260" r="22" fill="#ffd248"/>
          <!-- Arco castello stilizzato -->
          <rect x="110" y="380" width="580" height="320" rx="18" fill="#6f747d"/>
          <rect x="110" y="352" width="110" height="60" rx="6" fill="#8b9099"/>
          <rect x="345" y="352" width="110" height="60" rx="6" fill="#8b9099"/>
          <rect x="580" y="352" width="110" height="60" rx="6" fill="#8b9099"/>
          <path d="M295 700 V540 A105 105 0 0 1 505 540 V700 Z" fill="#101524"/>
          <circle cx="400" cy="520" r="36" fill="#ffd248" opacity="0.25"/>
          <text x="400" y="534" text-anchor="middle" font-family="Georgia, serif" font-size="44" fill="#ffd248">★</text>
          <!-- Etichetta discreta segnaposto -->
          <rect x="210" y="726" width="380" height="42" rx="21" fill="rgba(4,5,8,0.78)" stroke="#ffd248" stroke-opacity="0.55"/>
          <text x="400" y="753" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" font-weight="600" fill="#ffd248">Segnaposto · assets/indizio3.jpg</text>
        </svg>
      `);
    }

    if (stageNum === 4) {
      // Salotto con albero di Natale ben centrato su (50%, 50%) per la risposta "albero"
      return toSvgDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
          <defs>
            <radialGradient id="treeHalo" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stop-color="#f5e6b3" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#0f241e" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="800" height="800" fill="#17332a"/>
          <rect width="800" height="800" fill="url(#treeHalo)"/>
          <!-- Pavimento caldo -->
          <rect x="0" y="610" width="800" height="190" fill="#3a271d"/>
          <line x1="0" y1="610" x2="800" y2="610" stroke="#5b3e2e" stroke-width="6"/>
          <!-- Quadro e lampada ai lati per contesto -->
          <rect x="64" y="180" width="120" height="150" rx="8" fill="#efe6d5" opacity="0.28"/>
          <rect x="620" y="210" width="110" height="140" rx="8" fill="#efe6d5" opacity="0.22"/>
          <!-- Tronco -->
          <rect x="372" y="575" width="56" height="82" rx="8" fill="#6d4327"/>
          <!-- Albero a 3 livelli ben riconoscibile anche zoomato al centro -->
          <polygon points="400,260 205,590 595,590" fill="#19523d"/>
          <polygon points="400,185 240,460 560,460" fill="#1f6349"/>
          <polygon points="400,115 280,335 520,335" fill="#287657"/>
          <!-- Festoni dorati -->
          <path d="M292 315 Q400 370 508 315" fill="none" stroke="#e8c758" stroke-width="8" stroke-linecap="round"/>
          <path d="M250 438 Q400 505 550 438" fill="none" stroke="#e8c758" stroke-width="9" stroke-linecap="round"/>
          <path d="M218 562 Q400 622 582 562" fill="none" stroke="#e8c758" stroke-width="10" stroke-linecap="round"/>
          <!-- Stella in cima -->
          <path d="M400 62 L416 102 L459 105 L426 133 L436 174 L400 152 L364 174 L374 133 L341 105 L384 102 Z" fill="#f2d266"/>
          <!-- Palline concentrate vicino al centro 50% 50% (400,400) -->
          <circle cx="355" cy="378" r="22" fill="#c0392b"/>
          <circle cx="348" cy="370" r="6" fill="#fff" opacity="0.45"/>
          <circle cx="445" cy="396" r="24" fill="#d4af37"/>
          <circle cx="437" cy="388" r="6" fill="#fff" opacity="0.55"/>
          <circle cx="402" cy="432" r="20" fill="#c0392b"/>
          <circle cx="396" cy="425" r="5" fill="#fff" opacity="0.45"/>
          <circle cx="318" cy="488" r="18" fill="#d4af37"/>
          <circle cx="490" cy="498" r="20" fill="#c0392b"/>
          <circle cx="400" cy="272" r="16" fill="#f5e6b3"/>
          <circle cx="345" cy="260" r="14" fill="#c0392b"/>
          <circle cx="456" cy="278" r="15" fill="#d4af37"/>
          <circle cx="295" cy="555" r="16" fill="#f5e6b3"/>
          <circle cx="515" cy="552" r="16" fill="#d4af37"/>
          <!-- Regali sotto -->
          <rect x="255" y="610" width="90" height="68" rx="8" fill="#c0392b"/>
          <rect x="292" y="610" width="16" height="68" fill="#f5e6b3"/>
          <rect x="462" y="616" width="96" height="62" rx="8" fill="#d4af37"/>
          <rect x="502" y="616" width="16" height="62" fill="#c0392b"/>
          <!-- Etichetta discreta segnaposto -->
          <rect x="210" y="726" width="380" height="42" rx="21" fill="rgba(11,26,22,0.72)" stroke="#d4af37" stroke-opacity="0.45"/>
          <text x="400" y="753" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" font-weight="600" fill="#f5e6b3">Segnaposto · assets/indizio4.jpg</text>
        </svg>
      `);
    }

    // Indizio 5: Pacco regalo dorato finale
    return toSvgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
        <defs>
          <radialGradient id="goldAura" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stop-color="#f5e6b3" stop-opacity="0.5"/>
            <stop offset="60%" stop-color="#d4af37" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#0f241e" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="800" fill="#102922"/>
        <rect width="800" height="800" fill="url(#goldAura)"/>
        <!-- Stelle festive -->
        <circle cx="150" cy="180" r="6" fill="#f5e6b3"/>
        <circle cx="655" cy="195" r="7" fill="#e8c758"/>
        <circle cx="210" cy="610" r="5" fill="#e8c758"/>
        <circle cx="615" cy="590" r="6" fill="#f5e6b3"/>
        <path d="M400 100 L412 132 L444 144 L412 156 L400 188 L388 156 L356 144 L388 132 Z" fill="#f2d266"/>
        <!-- Pacco regalo gigante -->
        <g transform="translate(220 270)">
          <!-- Ombra -->
          <ellipse cx="180" cy="340" rx="190" ry="30" fill="#07130f" opacity="0.55"/>
          <!-- Corpo pacco -->
          <rect x="20" y="90" width="320" height="240" rx="22" fill="#c0392b"/>
          <!-- Coperchio -->
          <rect x="0" y="40" width="360" height="72" rx="18" fill="#d64535"/>
          <!-- Nastri oro -->
          <rect x="150" y="40" width="60" height="290" fill="#e8c758"/>
          <rect x="20" y="182" width="320" height="48" fill="#e8c758"/>
          <!-- Fiocco -->
          <path d="M180 42 C130 -35, 50 -20, 95 42 Z" fill="#f2d266" stroke="#c99f24" stroke-width="6"/>
          <path d="M180 42 C230 -35, 310 -20, 265 42 Z" fill="#f2d266" stroke="#c99f24" stroke-width="6"/>
          <circle cx="180" cy="44" r="24" fill="#d4af37"/>
        </g>
        <text x="400" y="680" text-anchor="middle" font-family="Georgia, serif" font-size="38" font-weight="700" fill="#f5e6b3">Sorpresa!</text>
        <!-- Etichetta discreta segnaposto -->
        <rect x="210" y="726" width="380" height="42" rx="21" fill="rgba(11,26,22,0.72)" stroke="#d4af37" stroke-opacity="0.45"/>
        <text x="400" y="753" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" font-weight="600" fill="#f5e6b3">Segnaposto · assets/indizio5.jpg</text>
      </svg>
    `);
  }

  /* ------------------------------------------------------------------------
   * 2. Risoluzione immagini con fallback automatico
   * ------------------------------------------------------------------------ */
  const resolvedImages = {};

  function resolveStageImage(stageNum, configuredPath, callback) {
    if (resolvedImages[stageNum]) {
      callback(resolvedImages[stageNum]);
      return;
    }

    const img = new Image();
    let settled = false;

    img.onload = function () {
      if (settled) return;
      settled = true;
      resolvedImages[stageNum] = {
        src: configuredPath,
        naturalWidth: img.naturalWidth || 800,
        naturalHeight: img.naturalHeight || 800,
        isFallback: false
      };
      callback(resolvedImages[stageNum]);
    };

    img.onerror = function () {
      if (settled) return;
      settled = true;
      const fallbackSrc = buildPlaceholderSvg(stageNum);
      resolvedImages[stageNum] = {
        src: fallbackSrc,
        naturalWidth: 800,
        naturalHeight: 800,
        isFallback: true
      };
      callback(resolvedImages[stageNum]);
    };

    if (configuredPath) {
      img.src = configuredPath;
    } else {
      img.onerror();
    }
  }

  /* ------------------------------------------------------------------------
   * 3. Stato & Persistenza in localStorage
   * ------------------------------------------------------------------------ */
  function createDefaultState() {
    return {
      currentStage: 0,
      unlockedClues: [],
      stage1: {
        order: null,
        moves: 0,
        solved: false
      },
      stage2: {
        solved: false
      },
      stage3: {
        solved: false
      },
      stage4: {
        wrongAttempts: 0,
        hintShown: false,
        solved: false
      },
      stage5: {
        solved: false
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        currentStage: Number.isInteger(parsed.currentStage)
          ? Math.min(TOTAL_STAGES, Math.max(0, parsed.currentStage))
          : 0,
        unlockedClues: Array.isArray(parsed.unlockedClues)
          ? parsed.unlockedClues.filter((n) => n >= 1 && n <= TOTAL_STAGES)
          : [],
        stage1: Object.assign(base.stage1, parsed.stage1 || {}),
        stage2: Object.assign(base.stage2, parsed.stage2 || {}),
        stage3: Object.assign(base.stage3, parsed.stage3 || {}),
        stage4: Object.assign(base.stage4, parsed.stage4 || {}),
        stage5: Object.assign(base.stage5, parsed.stage5 || {})
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Silenzioso se storage bloccato o pieno
    }
  }

  function clearState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // Silenzioso
    }
    state = createDefaultState();
  }

  function unlockClue(num) {
    if (!state.unlockedClues.includes(num)) {
      state.unlockedClues.push(num);
      state.unlockedClues.sort((a, b) => a - b);
    }
    updateArchiveBadge();
    saveState();
  }

  let state = loadState();

  /* ------------------------------------------------------------------------
   * 4. Riferimenti DOM
   * ------------------------------------------------------------------------ */
  const el = {
    headerStatus: document.getElementById("header-status"),
    archiveBtn: document.getElementById("archive-btn"),
    archiveCount: document.getElementById("archive-count"),
    progressWrap: document.getElementById("progress-wrap"),
    progressLabel: document.getElementById("progress-label"),
    progressPercent: document.getElementById("progress-percent"),
    progressBar: document.getElementById("progress-bar"),
    progressFill: document.getElementById("progress-fill"),
    progressDots: document.querySelectorAll(".progress-dot"),

    views: {
      0: document.getElementById("view-intro"),
      1: document.getElementById("view-stage1"),
      2: document.getElementById("view-stage2"),
      3: document.getElementById("view-stage3"),
      4: document.getElementById("view-stage4"),
      5: document.getElementById("view-stage5")
    },

    // Intro
    introMedia: document.getElementById("intro-media"),
    introImg: document.getElementById("intro-img"),
    introEmblem: document.getElementById("intro-emblem"),
    introTitle: document.getElementById("intro-title"),
    introSubtitle: document.getElementById("intro-subtitle"),
    startBtn: document.getElementById("start-btn"),

    // Stage 1
    s1Title: document.getElementById("stage1-title"),
    s1Instruction: document.getElementById("stage1-instruction"),
    swapMoves: document.getElementById("swap-moves"),
    swapHintBtn: document.getElementById("swap-hint-btn"),
    swapHintLabel: document.getElementById("swap-hint-label"),
    swapBoardWrap: document.getElementById("swap-board-wrap"),
    swapBoard: document.getElementById("swap-board"),
    swapSolvedImg: document.getElementById("swap-solved-img"),
    s1Reveal: document.getElementById("stage1-reveal"),
    s1Caption: document.getElementById("stage1-caption"),
    s1Next: document.getElementById("stage1-next"),

    // Stage 2
    s2Title: document.getElementById("stage2-title"),
    s2Instruction: document.getElementById("stage2-instruction"),
    memoryToolbar: document.getElementById("memory-toolbar"),
    memoryPairs: document.getElementById("memory-pairs"),
    memoryTotal: document.getElementById("memory-total"),
    memoryMoves: document.getElementById("memory-moves"),
    memoryGrid: document.getElementById("memory-grid"),
    s2Reveal: document.getElementById("stage2-reveal"),
    s2Img: document.getElementById("stage2-img"),
    s2Caption: document.getElementById("stage2-caption"),
    s2Next: document.getElementById("stage2-next"),

    // Stage 3: Simon di Natale
    s3Title: document.getElementById("stage3-simon-title"),
    s3Instruction: document.getElementById("stage3-simon-instruction"),
    simonGameArea: document.getElementById("simon-game-area"),
    simonRound: document.getElementById("simon-round"),
    simonTotalRounds: document.getElementById("simon-total-rounds"),
    simonRoundDots: document.getElementById("simon-round-dots"),
    simonSoundBtn: document.getElementById("simon-sound-btn"),
    simonSoundIcon: document.getElementById("simon-sound-icon"),
    simonSoundLabel: document.getElementById("simon-sound-label"),
    simonStatus: document.getElementById("simon-status"),
    simonBoard: document.getElementById("simon-board"),
    simonPads: document.querySelectorAll(".simon-pad"),
    simonStartBtn: document.getElementById("simon-start-btn"),
    s3Reveal: document.getElementById("stage3-simon-reveal"),
    s3Img: document.getElementById("stage3-simon-img"),
    s3Caption: document.getElementById("stage3-simon-caption"),
    s3Next: document.getElementById("stage3-simon-next"),

    // Stage 4: Zoom
    s4Title: document.getElementById("stage4-zoom-title"),
    s4Instruction: document.getElementById("stage4-zoom-instruction"),
    zoomViewport: document.getElementById("zoom-viewport"),
    s4Img: document.getElementById("stage4-zoom-img"),
    s4Form: document.getElementById("stage4-zoom-form"),
    s4Input: document.getElementById("stage4-zoom-input"),
    s4Feedback: document.getElementById("stage4-zoom-feedback"),
    s4HintArea: document.getElementById("stage4-zoom-hint-area"),
    s4HintBtn: document.getElementById("stage4-zoom-hint-btn"),
    s4HintText: document.getElementById("stage4-zoom-hint-text"),
    s4Reveal: document.getElementById("stage4-zoom-reveal"),
    s4Caption: document.getElementById("stage4-zoom-caption"),
    s4Next: document.getElementById("stage4-zoom-next"),

    // Stage 5: Gratta e Vinci
    s5Title: document.getElementById("stage5-scratch-title"),
    s5Instruction: document.getElementById("stage5-scratch-instruction"),
    scratchMeta: document.getElementById("scratch-meta"),
    scratchPercent: document.getElementById("scratch-percent"),
    scratchContainer: document.getElementById("scratch-container"),
    s5Img: document.getElementById("stage5-scratch-img"),
    scratchCanvas: document.getElementById("scratch-canvas"),
    s5Reveal: document.getElementById("stage5-scratch-reveal"),
    s5FinalTitle: document.getElementById("stage5-final-title"),
    s5FinalMessage: document.getElementById("stage5-final-message"),
    openAllCluesBtn: document.getElementById("open-all-clues-btn"),

    // Modali
    archiveModal: document.getElementById("archive-modal"),
    archiveModalSub: document.getElementById("archive-modal-sub"),
    archiveCloseBtn: document.getElementById("archive-close-btn"),
    archiveList: document.getElementById("archive-list"),

    resetTriggerBtn: document.getElementById("reset-trigger-btn"),
    resetModal: document.getElementById("reset-modal"),
    resetCancelBtn: document.getElementById("reset-cancel-btn"),
    resetConfirmBtn: document.getElementById("reset-confirm-btn"),

    // Tema & Toggle
    themeColorMeta: document.getElementById("theme-color-meta"),
    themeBtnLf22: document.getElementById("theme-btn-lf22"),
    themeBtnPoz: document.getElementById("theme-btn-poz"),

    // Canvas effetti
    snowCanvas: document.getElementById("snow-canvas"),
    confettiCanvas: document.getElementById("confetti-canvas")
  };

  /* ------------------------------------------------------------------------
   * 5. Navigazione, Header e Progress Bar
   * ------------------------------------------------------------------------ */
  let swapHintTimer = null;
  let swapElapsedSeconds = 0;
  let simonTimers = [];

  function clearSimonTimers() {
    simonTimers.forEach((id) => clearTimeout(id));
    simonTimers = [];
  }

  function scheduleSimon(fn, ms) {
    const id = setTimeout(() => {
      simonTimers = simonTimers.filter((t) => t !== id);
      fn();
    }, ms);
    simonTimers.push(id);
    return id;
  }

  function stopStageTimers() {
    if (swapHintTimer) {
      clearInterval(swapHintTimer);
      swapHintTimer = null;
    }
    clearSimonTimers();
  }

  function updateArchiveBadge() {
    el.archiveCount.textContent = `${state.unlockedClues.length}/${TOTAL_STAGES}`;
  }

  function updateProgressUI(stage) {
    if (stage === 0) {
      el.progressWrap.hidden = true;
      el.headerStatus.textContent = getHeaderIdleText();
      return;
    }

    el.progressWrap.hidden = false;
    el.headerStatus.textContent = `Tappa ${stage} di ${TOTAL_STAGES}`;
    el.progressLabel.textContent = `Tappa ${stage} di ${TOTAL_STAGES}`;
    const pct = Math.round((stage / TOTAL_STAGES) * 100);
    el.progressPercent.textContent = `${pct}%`;
    el.progressFill.style.width = `${pct}%`;
    el.progressBar.setAttribute("aria-valuenow", String(stage));

    el.progressDots.forEach((dot) => {
      const n = Number(dot.getAttribute("data-dot"));
      dot.classList.remove("is-current", "is-done");
      if (state.unlockedClues.includes(n)) {
        dot.classList.add("is-done");
      } else if (n === stage) {
        dot.classList.add("is-current");
      }
    });
  }

  function goToStage(stage) {
    stopStageTimers();
    state.currentStage = stage;
    saveState();

    Object.keys(el.views).forEach((key) => {
      el.views[key].hidden = Number(key) !== stage;
    });

    updateProgressUI(stage);
    updateArchiveBadge();

    if (stage === 1) initStage1();
    if (stage === 2) initStage2();
    if (stage === 3) initStage3Simon();
    if (stage === 4) initStage4Zoom();
    if (stage === 5) initStage5Scratch();

    syncMusicDucking();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ------------------------------------------------------------------------
   * 6. Utility Array Shuffle & Normalizzazione Testo
   * ------------------------------------------------------------------------ */
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function normalizeText(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[.,!?;:'"’`]+$/g, "")
      .replace(/\s+/g, " ");
  }

  /* ------------------------------------------------------------------------
   * 7. Tappa 1: Swap Puzzle (3x3, ritaglio 1:1 centrato, file:// safe)
   * ------------------------------------------------------------------------ */
  let swapSelectedIndex = null;
  let swapImageMeta = null;

  function generateSwapOrder() {
    const base = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    let candidate = base.slice();
    for (let attempt = 0; attempt < 40; attempt++) {
      candidate = shuffleArray(base);
      let misplaced = 0;
      for (let i = 0; i < 9; i++) {
        if (candidate[i] !== i) misplaced++;
      }
      if (misplaced >= 6) return candidate;
    }
    // Fallback garantito: tutte 9 fuori posto (derangement ciclico)
    return [1, 2, 3, 4, 5, 6, 7, 8, 0];
  }

  function isSwapSolved(order) {
    if (!Array.isArray(order) || order.length !== 9) return false;
    for (let i = 0; i < 9; i++) {
      if (order[i] !== i) return false;
    }
    return true;
  }

  function updateSwapHintButton() {
    if (state.stage1.solved) {
      el.swapHintBtn.disabled = true;
      el.swapHintBtn.hidden = true;
      return;
    }
    el.swapHintBtn.hidden = false;
    const ready = state.stage1.moves >= SWAP_HINT_MOVES || swapElapsedSeconds >= SWAP_HINT_SECONDS;
    if (ready) {
      el.swapHintBtn.disabled = false;
      el.swapHintLabel.textContent = "Aiutino";
      stopStageTimers();
    } else {
      el.swapHintBtn.disabled = true;
      const secsLeft = Math.max(0, SWAP_HINT_SECONDS - swapElapsedSeconds);
      el.swapHintLabel.textContent = `Aiutino (${secsLeft}s)`;
    }
  }

  function startSwapHintTimer() {
    stopStageTimers();
    swapElapsedSeconds = 0;
    updateSwapHintButton();

    if (state.stage1.solved) return;
    swapHintTimer = setInterval(() => {
      swapElapsedSeconds += 1;
      updateSwapHintButton();
      if (swapElapsedSeconds >= SWAP_HINT_SECONDS) {
        stopStageTimers();
      }
    }, 1000);
  }

  function applyTileCrop(imgNode, originalPieceIndex, meta) {
    const W = meta.naturalWidth;
    const H = meta.naturalHeight;
    const cropSize = Math.min(W, H);
    const widthRatio = W / cropSize;
    const heightRatio = H / cropSize;
    const offsetX = ((widthRatio - 1) / 2) * 300;
    const offsetY = ((heightRatio - 1) / 2) * 300;

    const col = originalPieceIndex % 3;
    const row = Math.floor(originalPieceIndex / 3);

    imgNode.src = meta.src;
    imgNode.alt = "";
    imgNode.style.width = `${widthRatio * 300}%`;
    imgNode.style.height = `${heightRatio * 300}%`;
    imgNode.style.left = `${-(col * 100 + offsetX)}%`;
    imgNode.style.top = `${-(row * 100 + offsetY)}%`;
  }

  function renderSwapBoard() {
    if (!swapImageMeta) return;
    el.swapMoves.textContent = String(state.stage1.moves);

    if (state.stage1.solved) {
      el.swapBoard.hidden = true;
      el.swapSolvedImg.src = swapImageMeta.src;
      el.swapSolvedImg.hidden = false;
      el.swapBoardWrap.classList.add("is-solved");
      el.s1Reveal.hidden = false;
      el.swapHintBtn.hidden = true;
      return;
    }

    el.swapBoard.hidden = false;
    el.swapSolvedImg.hidden = true;
    el.swapBoardWrap.classList.remove("is-solved");
    el.s1Reveal.hidden = true;

    const order = state.stage1.order;
    el.swapBoard.innerHTML = "";

    order.forEach((pieceId, slotIndex) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swap-tile";
      if (swapSelectedIndex === slotIndex) btn.classList.add("is-selected");
      btn.setAttribute("aria-label", `Tessera ${slotIndex + 1}`);
      btn.setAttribute("aria-pressed", swapSelectedIndex === slotIndex ? "true" : "false");
      btn.dataset.slot = String(slotIndex);

      const tileImg = document.createElement("img");
      applyTileCrop(tileImg, pieceId, swapImageMeta);
      btn.appendChild(tileImg);

      btn.addEventListener("click", () => handleSwapTap(slotIndex));
      el.swapBoard.appendChild(btn);
    });
  }

  function handleSwapTap(slotIndex) {
    if (state.stage1.solved) return;

    if (swapSelectedIndex === null) {
      swapSelectedIndex = slotIndex;
      renderSwapBoard();
      return;
    }

    if (swapSelectedIndex === slotIndex) {
      swapSelectedIndex = null;
      renderSwapBoard();
      return;
    }

    const order = state.stage1.order;
    const temp = order[swapSelectedIndex];
    order[swapSelectedIndex] = order[slotIndex];
    order[slotIndex] = temp;

    swapSelectedIndex = null;
    state.stage1.moves += 1;
    saveState();

    updateSwapHintButton();

    if (isSwapSolved(order)) {
      completeStage1();
    } else {
      renderSwapBoard();
    }
  }

  function triggerSwapHint() {
    if (state.stage1.solved || el.swapHintBtn.disabled) return;
    const order = state.stage1.order;
    // Trova la prima posizione non corretta e porta lì la tessera giusta
    const wrongSlot = order.findIndex((pieceId, idx) => pieceId !== idx);
    if (wrongSlot === -1) return;
    const targetPieceSlot = order.indexOf(wrongSlot);
    if (targetPieceSlot === -1) return;

    const tmp = order[wrongSlot];
    order[wrongSlot] = order[targetPieceSlot];
    order[targetPieceSlot] = tmp;

    swapSelectedIndex = null;
    saveState();

    if (isSwapSolved(order)) {
      completeStage1();
    } else {
      renderSwapBoard();
      const fixedTile = el.swapBoard.querySelector(`[data-slot="${wrongSlot}"]`);
      if (fixedTile) fixedTile.classList.add("is-hint-pulse");
    }
  }

  function completeStage1() {
    stopStageTimers();
    state.stage1.solved = true;
    unlockClue(1);
    updateProgressUI(1);
    renderSwapBoard();
    launchConfetti(42);
  }

  function initStage1() {
    const cfg = getActiveSection("stage1_swap");
    el.s1Title.textContent = cfg.title;
    el.s1Instruction.textContent = cfg.instruction;
    el.s1Caption.textContent = cfg.clueCaption;
    swapSelectedIndex = null;

    if (!Array.isArray(state.stage1.order) || state.stage1.order.length !== 9) {
      state.stage1.order = generateSwapOrder();
      saveState();
    }

    resolveStageImage(1, cfg.image, (meta) => {
      swapImageMeta = meta;
      if (state.stage1.solved || isSwapSolved(state.stage1.order)) {
        state.stage1.solved = true;
        unlockClue(1);
        updateProgressUI(1);
      }
      renderSwapBoard();
      startSwapHintTimer();
    });
  }

  /* ------------------------------------------------------------------------
   * 8. Tappa 2: Memory Lampo Natalizio (4x3 = 12 carte, 6 coppie)
   * ------------------------------------------------------------------------ */
  let memoryDeck = [];
  let memoryOpenIndices = [];
  let memoryMatchedPairs = 0;
  let memoryTotalPairs = MEMORY_SYMBOLS.length;
  let memoryMoves = 0;
  let memoryLocked = false;
  let memoryMatchTimer = null;

  function isImageCardValue(val) {
    if (typeof val !== "string") return false;
    const trimmed = val.trim();
    return (
      trimmed.startsWith("assets/") ||
      trimmed.startsWith("data:image/") ||
      /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(trimmed)
    );
  }

  function escapeAttr(str) {
    return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  function buildMemoryBackSvg() {
    if (isPozMode()) {
      return `<svg viewBox="0 0 48 48" width="50" height="50" fill="none" aria-hidden="true">
        <path d="M7 40 L41 8 M41 40 L7 8" stroke="#f5f5f5" stroke-width="2.2" stroke-linecap="square" opacity="0.42"/>
        <path d="M24 8 C14.5 8 9.5 14.5 9.5 22.5 C9.5 27.5 12 31.5 15.5 34 V39.5 H32.5 V34 C36 31.5 38.5 27.5 38.5 22.5 C38.5 14.5 33.5 8 24 8 Z" fill="#e01122" stroke="#080808" stroke-width="2"/>
        <path d="M18 11 L21 16 L19 19" fill="none" stroke="#f5f5f5" stroke-width="1.3" opacity="0.75"/>
        <path d="M14 21 L21 23 L17.5 27.5 C14.5 26.5 13 24 14 21 Z" fill="#080808"/>
        <path d="M34 21 L27 23 L30.5 27.5 C33.5 26.5 35 24 34 21 Z" fill="#080808"/>
        <path d="M24 26 L22 30.5 H26 Z" fill="#080808"/>
        <path d="M18.5 34.5 V39.5 M22.2 34.5 V39.5 M25.8 34.5 V39.5 M29.5 34.5 V39.5" stroke="#080808" stroke-width="1.8"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 40 40" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <path d="M20 4v32M4 20h32M8.7 8.7l22.6 22.6M31.3 8.7L8.7 31.3"/>
        <circle cx="20" cy="20" r="5" fill="#172342"/>
        <path d="M20 8l3 4-3 3-3-3 3-4zM20 32l3-4-3-3-3 3 3 4zM8 20l4-3 3 3-3 3-4-3zM32 20l-4-3-3 3 3 3 4-3z"/>
      </svg>`;
  }

  function buildMetalCardSvg(key) {
    switch (key) {
      case "skull":
        return `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 7C14.5 7 9 13.4 9 21.8c0 4.8 2.1 8.8 5.4 11.4V39h19.2v-5.8c3.3-2.6 5.4-6.6 5.4-11.4C39 13.4 33.5 7 24 7z" fill="currentColor"/>
          <circle cx="18" cy="21" r="3.4" fill="#e01122"/>
          <circle cx="30" cy="21" r="3.4" fill="#e01122"/>
          <path d="M24 25l-2.3 4.8h4.6L24 25z" fill="#e01122"/>
          <path d="M18.5 34v5M24 34v5M29.5 34v5" stroke="#e01122" stroke-width="2.2"/>
        </svg>`;
      case "horns":
        return `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M14 23V9.5a2.6 2.6 0 0 1 5.2 0V21h2.4v-4.5a2.4 2.4 0 0 1 4.8 0V21h2.4v-4.5a2.4 2.4 0 0 1 4.8 0V21V9.5a2.6 2.6 0 0 1 5.2 0V27c0 7.5-5.3 13-12.4 13S14 34.5 14 27v-4z" fill="currentColor"/>
          <path d="M18 27h12v4a6 6 0 0 1-12 0v-4z" fill="#e01122"/>
          <path d="M8 15l3 2M40 15l-3 2" stroke="#e01122" stroke-width="2.6" stroke-linecap="square"/>
        </svg>`;
      case "bolt":
        return `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M27 4L10 27h12l-3 17 19-25H26l1-15z" fill="currentColor" stroke="#e01122" stroke-width="2.2" stroke-linejoin="miter"/>
          <path d="M24.5 12L16 24h7l-1.5 9.5L32 21h-7.5V12z" fill="#e01122"/>
        </svg>`;
      case "guitar":
        return `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M35.5 6.5l6 6-4.2 4.2-2.2-2.2-9.6 9.6 3.5 3.5-4.5 11.5-8-3.8-4.5 5.2-6-6 5.2-4.5-3.8-8L19 17.5l3.5 3.5 9.6-9.6-2.2-2.2 5.6-2.7z" fill="currentColor"/>
          <path d="M12.5 24.5L19 18l11 11-6.5 6.5-11-11z" fill="#e01122"/>
          <circle cx="20" cy="28" r="2.2" fill="currentColor"/>
        </svg>`;
      case "flame":
        return `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M25 5c2 6.5-3 10-3 15 0 2.5 1.8 4.4 4 4.4 2.4 0 3.8-2.2 3.4-5.9 4.7 3.7 7.6 8.8 7.6 14.3C37 39.8 31.2 44 24 44s-13-4.4-13-11.4c0-7.2 5.2-12.5 9.2-17.2C22.4 12.8 24.2 9.2 25 5z" fill="#e01122"/>
          <path d="M24 23c1.6 3.8-1 6.2-1 8.8 0 2.4 1.6 4.2 3.7 4.2 2 0 3.3-1.6 3.3-4.1 2.1 2 3 4.5 3 6.9 0 3.2-3.9 5.2-9 5.2s-9-2.2-9-5.8c0-4.4 4.2-8.2 9-15.2z" fill="currentColor"/>
        </svg>`;
      case "bat":
      default:
        return `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 19l-3-5-2 4C13 15 7 15 3 19c4 2 6 5 5 10 3.5-2.5 6.5-2.5 9 0 2.5-2 5-2 7 2 2-4 4.5-4 7-2 2.5-2.5 5.5-2.5 9 0-1-5 1-8 5-10-4-4-10-4-16-1l-2-4-3 5z" fill="currentColor"/>
          <circle cx="21.5" cy="21" r="1.4" fill="#e01122"/>
          <circle cx="26.5" cy="21" r="1.4" fill="#e01122"/>
        </svg>`;
    }
  }

  function getMemoryFrontMarkup(card) {
    if (isPozMode()) {
      const metalKey = POZ_MEMORY_KEYS[card.pairIndex % POZ_MEMORY_KEYS.length];
      return buildMetalCardSvg(metalKey);
    }
    return isImageCardValue(card.symbol)
      ? `<img class="memory-card-img" src="${escapeAttr(card.symbol)}" alt="" draggable="false">`
      : card.symbol;
  }

  function refreshMemoryCardsTheme() {
    if (!memoryDeck.length) return;
    const cards = el.memoryGrid.querySelectorAll(".memory-card");
    cards.forEach((btnEl) => {
      const idx = Number(btnEl.dataset.index);
      const card = memoryDeck[idx];
      if (!card) return;
      const backEl = btnEl.querySelector(".memory-back");
      const frontEl = btnEl.querySelector(".memory-front");
      if (backEl) backEl.innerHTML = buildMemoryBackSvg();
      if (frontEl) frontEl.innerHTML = getMemoryFrontMarkup(card);
    });
  }

  function showStage2Reveal(cfg) {
    el.memoryGrid.hidden = true;
    el.memoryToolbar.hidden = true;
    el.s2Reveal.hidden = false;
    resolveStageImage(2, cfg.image, (meta) => {
      el.s2Img.src = meta.src;
    });
  }

  function renderMemoryGrid() {
    el.memoryGrid.innerHTML = "";
    el.memoryGrid.hidden = false;
    el.memoryToolbar.hidden = false;
    el.s2Reveal.hidden = true;
    el.memoryPairs.textContent = String(memoryMatchedPairs);
    if (el.memoryTotal) el.memoryTotal.textContent = String(memoryTotalPairs);
    el.memoryMoves.textContent = String(memoryMoves);

    memoryDeck.forEach((card, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "memory-card";
      if (card.flipped) btn.classList.add("is-flipped");
      if (card.matched) btn.classList.add("is-matched");
      btn.dataset.index = String(index);
      btn.setAttribute("aria-label", `Carta ${index + 1}`);
      btn.innerHTML = `
        <span class="memory-card-inner">
          <span class="memory-face memory-back">${buildMemoryBackSvg()}</span>
          <span class="memory-face memory-front" aria-hidden="true">${getMemoryFrontMarkup(card)}</span>
        </span>
      `;
      btn.addEventListener("click", () => handleMemoryFlip(index, btn));
      el.memoryGrid.appendChild(btn);
    });
  }

  function handleMemoryFlip(index, btnEl) {
    if (memoryLocked || state.stage2.solved) return;
    const card = memoryDeck[index];
    if (!card || card.flipped || card.matched) return;

    card.flipped = true;
    btnEl.classList.add("is-flipped");
    memoryOpenIndices.push(index);

    if (memoryOpenIndices.length < 2) return;

    memoryMoves += 1;
    el.memoryMoves.textContent = String(memoryMoves);

    const [firstIdx, secondIdx] = memoryOpenIndices;
    const firstCard = memoryDeck[firstIdx];
    const secondCard = memoryDeck[secondIdx];
    const firstBtn = el.memoryGrid.querySelector(`[data-index="${firstIdx}"]`);
    const secondBtn = el.memoryGrid.querySelector(`[data-index="${secondIdx}"]`);

    if (firstCard.pairIndex === secondCard.pairIndex) {
      firstCard.matched = true;
      secondCard.matched = true;
      firstBtn && firstBtn.classList.add("is-matched");
      secondBtn && secondBtn.classList.add("is-matched");
      memoryOpenIndices = [];
      memoryMatchedPairs += 1;
      el.memoryPairs.textContent = String(memoryMatchedPairs);

      if (memoryMatchedPairs === memoryTotalPairs) {
        memoryLocked = true;
        memoryMatchTimer = setTimeout(() => {
          state.stage2.solved = true;
          unlockClue(2);
          updateProgressUI(2);
          showStage2Reveal(getActiveSection("stage2_memory"));
          launchConfetti(48);
          memoryLocked = false;
        }, 480);
      }
    } else {
      memoryLocked = true;
      memoryMatchTimer = setTimeout(() => {
        firstCard.flipped = false;
        secondCard.flipped = false;
        firstBtn && firstBtn.classList.remove("is-flipped");
        secondBtn && secondBtn.classList.remove("is-flipped");
        memoryOpenIndices = [];
        memoryLocked = false;
      }, 700);
    }
  }

  function initStage2() {
    if (memoryMatchTimer) {
      clearTimeout(memoryMatchTimer);
      memoryMatchTimer = null;
    }
    const cfg = getActiveSection("stage2_memory");
    const lf22Cards =
      CONFIG.stage2_memory && Array.isArray(CONFIG.stage2_memory.cards) && CONFIG.stage2_memory.cards.length > 0
        ? CONFIG.stage2_memory.cards
        : MEMORY_SYMBOLS;
    el.s2Title.textContent = cfg.title;
    el.s2Instruction.textContent = cfg.instruction;
    el.s2Caption.textContent = cfg.clueCaption;

    if (state.stage2.solved) {
      showStage2Reveal(cfg);
      return;
    }

    const configuredCards = lf22Cards;
    memoryTotalPairs = configuredCards.length;

    const basePairs = configuredCards.map((symbol, pairIndex) => ({
      pairIndex,
      symbol
    }));

    memoryDeck = shuffleArray(
      basePairs.concat(basePairs).map((item) => ({
        pairIndex: item.pairIndex,
        symbol: item.symbol,
        flipped: false,
        matched: false
      }))
    );
    memoryOpenIndices = [];
    memoryMatchedPairs = 0;
    memoryMoves = 0;
    memoryLocked = false;

    renderMemoryGrid();
    // Pre-carica l'immagine del secondo indizio così la rivelazione è istantanea
    resolveStageImage(2, cfg.image, () => {});
  }

  /* ------------------------------------------------------------------------
   * 9. Tappa 3: Lucine del Castello (Simon di Natale, Web Audio opzionale)
   * ------------------------------------------------------------------------ */
  let simonAudioCtx = null;
  let simonSoundOn = true;
  let simonRounds = SIMON_DEFAULT_ROUNDS.slice();
  let simonRoundIndex = 0;
  let simonSequence = [];
  let simonUserStep = 0;
  let simonAcceptingInput = false;
  let simonIsPlaying = false;

  function ensureAudioCtx() {
    if (!simonSoundOn) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!simonAudioCtx) simonAudioCtx = new AudioCtx();
      if (simonAudioCtx.state === "suspended") simonAudioCtx.resume();
      return simonAudioCtx;
    } catch (_) {
      return null;
    }
  }

  function playSimonTone(freq, durationSec, type) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const isError = type === "sawtooth";
      const poz = isPozMode();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isError ? "sawtooth" : (poz ? "sawtooth" : (type || "triangle"));
      osc.frequency.setValueAtTime(freq, now);

      let targetNode = gain;
      if (poz && !isError) {
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1600, now);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      const peakGain = isError ? 0.34 : (poz ? 0.28 : 0.48);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      targetNode.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.03);

      // Leggera armonica brillante (solo per i campanelli natalizi)
      if (!isError && !poz) {
        const overtone = ctx.createOscillator();
        const overGain = ctx.createGain();
        overtone.type = "sine";
        overtone.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(0.0001, now);
        overGain.gain.exponentialRampToValueAtTime(0.14, now + 0.015);
        overGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.12, durationSec * 0.72));
        overtone.connect(overGain);
        overGain.connect(ctx.destination);
        overtone.start(now);
        overtone.stop(now + durationSec + 0.03);
      }
    } catch (_) {}
  }

  function refreshSimonThemeUI() {
    const lf22Symbols = ["★", "♪", "❄", "✦"];
    const pozKeys = ["skull", "bolt", "horns", "flame"];
    el.simonPads.forEach((pad, idx) => {
      const symEl = pad.querySelector(".simon-pad-symbol");
      if (!symEl) return;
      if (isPozMode()) {
        symEl.innerHTML = buildMetalCardSvg(pozKeys[idx] || "skull");
      } else {
        symEl.textContent = lf22Symbols[idx] || "★";
      }
    });
  }

  function setSimonStatus(text, toneClass) {
    el.simonStatus.textContent = text;
    el.simonStatus.classList.remove("is-turn", "is-error", "is-success");
    if (toneClass) el.simonStatus.classList.add(toneClass);
  }

  function setSimonPadsDisabled(disabled) {
    el.simonPads.forEach((pad) => {
      pad.disabled = disabled;
    });
  }

  function lightSimonPad(padIdx, durationMs) {
    const pad = el.simonPads[padIdx];
    if (!pad) return;
    pad.classList.add("is-lit");
    playSimonTone(SIMON_FREQS[padIdx] || 523.25, Math.max(0.18, durationMs / 1000), "triangle");
    scheduleSimon(() => {
      pad.classList.remove("is-lit");
    }, durationMs);
  }

  function clearAllSimonLights() {
    el.simonPads.forEach((p) => p.classList.remove("is-lit"));
  }

  function renderSimonRoundDots() {
    el.simonRound.textContent = String(Math.min(simonRoundIndex + 1, simonRounds.length));
    el.simonTotalRounds.textContent = String(simonRounds.length);
    el.simonRoundDots.innerHTML = "";
    simonRounds.forEach((_, idx) => {
      const dot = document.createElement("span");
      dot.className = "simon-round-dot";
      if (state.stage3.solved || idx < simonRoundIndex) {
        dot.classList.add("is-done");
      } else if (idx === simonRoundIndex) {
        dot.classList.add("is-current");
      }
      el.simonRoundDots.appendChild(dot);
    });
  }

  function generateSimonSequence(len) {
    const seq = [];
    for (let i = 0; i < len; i++) {
      let next = Math.floor(Math.random() * 4);
      // Evita troppe ripetizioni consecutive noiose
      if (i >= 2 && seq[i - 1] === next && seq[i - 2] === next) {
        next = (next + 1 + Math.floor(Math.random() * 3)) % 4;
      }
      seq.push(next);
    }
    return seq;
  }

  function playSimonSequence() {
    if (state.stage3.solved) return;
    clearSimonTimers();
    clearAllSimonLights();
    ensureAudioCtx();
    simonIsPlaying = true;
    simonAcceptingInput = false;
    simonUserStep = 0;
    setSimonPadsDisabled(true);
    el.simonStartBtn.disabled = true;
    el.simonStartBtn.textContent = "Osserva...";
    setSimonStatus("Osserva attentamente le lucine...", "");

    const stepDelay = 680;
    const litDuration = 400;

    simonSequence.forEach((padIdx, i) => {
      scheduleSimon(() => {
        lightSimonPad(padIdx, litDuration);
      }, 360 + i * stepDelay);
    });

    scheduleSimon(() => {
      simonIsPlaying = false;
      simonAcceptingInput = true;
      setSimonPadsDisabled(false);
      el.simonStartBtn.disabled = false;
      el.simonStartBtn.textContent = "Rivedi sequenza";
      setSimonStatus(`Tocca le ${simonSequence.length} lucine nell'ordine giusto!`, "is-turn");
    }, 360 + simonSequence.length * stepDelay + 120);
  }

  function startSimonRound(roundIdx) {
    simonRoundIndex = roundIdx;
    const len = simonRounds[roundIdx] || 3;
    simonSequence = generateSimonSequence(len);
    renderSimonRoundDots();
    playSimonSequence();
  }

  function handleSimonPadTap(padIdx) {
    if (!simonAcceptingInput || simonIsPlaying || state.stage3.solved) return;

    lightSimonPad(padIdx, 240);

    if (padIdx === simonSequence[simonUserStep]) {
      simonUserStep += 1;

      if (simonUserStep >= simonSequence.length) {
        simonAcceptingInput = false;
        setSimonPadsDisabled(true);
        el.simonStartBtn.disabled = true;

        if (simonRoundIndex + 1 >= simonRounds.length) {
          setSimonStatus("Perfetto! Tutte le lucine accese!", "is-success");
          // Piccolo scintillio celebrativo finale prima della rivelazione
          [0, 1, 2, 3].forEach((p, idx) => {
            scheduleSimon(() => lightSimonPad(p, 220), 220 + idx * 120);
          });
          scheduleSimon(() => {
            state.stage3.solved = true;
            unlockClue(3);
            updateProgressUI(3);
            syncMusicDucking();
            showStage3SimonReveal(getActiveSection("stage3_simon"));
            launchConfetti(52);
          }, 950);
        } else {
          setSimonStatus("Ottimo! Prepariamo il prossimo giro...", "is-success");
          simonRoundIndex += 1;
          renderSimonRoundDots();
          scheduleSimon(() => startSimonRound(simonRoundIndex), 920);
        }
      }
    } else {
      // Errore: vibrazione morbida e riprova lo stesso giro
      simonAcceptingInput = false;
      setSimonPadsDisabled(true);
      playSimonTone(195, 0.34, "sawtooth");
      setSimonStatus("Ops! Riguarda la sequenza e riprova.", "is-error");
      el.simonBoard.classList.remove("is-shaking");
      void el.simonBoard.offsetWidth;
      el.simonBoard.classList.add("is-shaking");
      scheduleSimon(() => playSimonSequence(), 1050);
    }
  }

  function showStage3SimonReveal(cfg) {
    el.simonGameArea.hidden = true;
    el.s3Reveal.hidden = false;
    resolveStageImage(3, cfg.image, (meta) => {
      el.s3Img.src = meta.src;
    });
  }

  function updateSimonSoundUI() {
    el.simonSoundBtn.setAttribute("aria-pressed", simonSoundOn ? "true" : "false");
    el.simonSoundIcon.textContent = simonSoundOn ? "🔊" : "🔇";
    el.simonSoundLabel.textContent = simonSoundOn ? "Suoni ON" : "Suoni OFF";
    el.simonSoundBtn.classList.toggle("btn-hint-active", simonSoundOn);
  }

  function initStage3Simon() {
    clearSimonTimers();
    clearAllSimonLights();
    const cfg = getActiveSection("stage3_simon");
    el.s3Title.textContent = cfg.title;
    el.s3Instruction.textContent = cfg.instruction;
    el.s3Caption.textContent = cfg.clueCaption;

    simonRounds = Array.isArray(cfg.rounds) && cfg.rounds.length > 0
      ? cfg.rounds.map((n) => Math.max(2, Number(n) || 3))
      : SIMON_DEFAULT_ROUNDS.slice();

    updateSimonSoundUI();

    if (state.stage3.solved) {
      showStage3SimonReveal(cfg);
      return;
    }

    el.simonGameArea.hidden = false;
    el.s3Reveal.hidden = true;
    simonRoundIndex = 0;
    simonSequence = [];
    simonUserStep = 0;
    simonAcceptingInput = false;
    simonIsPlaying = false;
    renderSimonRoundDots();
    setSimonPadsDisabled(true);
    el.simonStartBtn.disabled = false;
    el.simonStartBtn.textContent = "Avvia sequenza";
    setSimonStatus("Premi «Avvia sequenza» per iniziare!", "");

    // Pre-carica la foto dell'indizio 3
    resolveStageImage(3, cfg.image, () => {});
  }

  /* ------------------------------------------------------------------------
   * 10. Tappa 4: Parola Chiave con Foto Zoomata
   * ------------------------------------------------------------------------ */
  const WRONG_MESSAGES = [
    "Non ancora! Osserva bene i dettagli e riprova.",
    "Quasi! Prova con un'altra parola.",
    "Ci sei vicino: guarda bene forme e colori!"
  ];

  function applyStage4HintUI() {
    const cfg = getActiveSection("stage4_zoom");
    if (state.stage4.solved) {
      el.s4HintArea.hidden = true;
      return;
    }
    if (state.stage4.wrongAttempts >= 2 && cfg.hint) {
      el.s4HintArea.hidden = false;
      el.s4HintText.textContent = cfg.hint;
      el.s4HintText.hidden = !state.stage4.hintShown;
      el.s4HintBtn.hidden = state.stage4.hintShown;
    } else {
      el.s4HintArea.hidden = true;
    }
  }

  function computeCenteredZoomTransform(zoomScale, originStr) {
    const scale = Math.max(1, Number(zoomScale) || 3.5);
    const parts = String(originStr || "50% 50%").trim().split(/\s+/);
    const parsePct = (val) => {
      const n = parseFloat(val);
      return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 50;
    };
    const px = parsePct(parts[0]);
    const py = parsePct(parts[1]);
    const maxShift = Math.max(0, 50 - 50 / scale);
    const clamp = (v, lim) => Math.min(lim, Math.max(-lim, v));
    const tx = clamp(50 - px, maxShift);
    const ty = clamp(50 - py, maxShift);
    return `scale(${scale}) translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%)`;
  }

  function initStage4Zoom() {
    const cfg = getActiveSection("stage4_zoom");
    el.s4Title.textContent = cfg.title;
    el.s4Instruction.textContent = cfg.instruction;
    el.s4Caption.textContent = cfg.clueCaption;
    el.s4Feedback.textContent = "";
    el.s4Input.value = "";
    el.s4Input.classList.remove("is-shaking");

    const origin = cfg.zoomOrigin || "50% 50%";
    const zoomScale = Number(cfg.zoomScale) || 3.5;

    el.s4Img.classList.remove("is-zooming-out");
    el.s4Img.style.transformOrigin = "50% 50%";

    resolveStageImage(4, cfg.image, (meta) => {
      el.s4Img.src = meta.src;
    });

    if (state.stage4.solved) {
      el.s4Img.style.transform = "scale(1) translate(0%, 0%)";
      el.s4Form.hidden = true;
      el.s4HintArea.hidden = true;
      el.s4Reveal.hidden = false;
    } else {
      el.s4Img.style.transform = computeCenteredZoomTransform(zoomScale, origin);
      el.s4Form.hidden = false;
      el.s4Reveal.hidden = true;
      applyStage4HintUI();
    }
  }

  function handleStage4Submit(event) {
    event.preventDefault();
    if (state.stage4.solved) return;

    const cfg = getActiveSection("stage4_zoom");
    const guess = normalizeText(el.s4Input.value);

    if (!guess) {
      el.s4Feedback.textContent = "Scrivi una parola prima di verificare!";
      triggerShake(el.s4Input);
      return;
    }

    const accepted = Array.isArray(cfg.acceptedAnswers)
      ? cfg.acceptedAnswers.map(normalizeText)
      : [];

    if (accepted.includes(guess)) {
      state.stage4.solved = true;
      el.s4Feedback.textContent = "";
      el.s4Form.hidden = true;
      el.s4HintArea.hidden = true;

      // Ritorno fluido a scale(1) e centro
      el.s4Img.classList.add("is-zooming-out");
      requestAnimationFrame(() => {
        el.s4Img.style.transform = "scale(1) translate(0%, 0%)";
      });

      unlockClue(4);
      updateProgressUI(4);
      el.s4Reveal.hidden = false;
      launchConfetti(52);
    } else {
      state.stage4.wrongAttempts += 1;
      saveState();
      el.s4Feedback.textContent = WRONG_MESSAGES[(state.stage4.wrongAttempts - 1) % WRONG_MESSAGES.length];
      triggerShake(el.s4Input);
      applyStage4HintUI();
    }
  }

  function triggerShake(inputEl) {
    inputEl.classList.remove("is-shaking");
    void inputEl.offsetWidth;
    inputEl.classList.add("is-shaking");
  }

  /* ------------------------------------------------------------------------
   * 11. Tappa 5: Gratta e Vinci Innevato (Canvas PointerEvents + touch-action: none)
   * ------------------------------------------------------------------------ */
  let scratchCtx = null;
  let scratchDrawing = false;
  let scratchLastPoint = null;
  let scratchLastCheck = 0;
  let scratchActive = false;
  let scratchDpr = 1;
  let lastScratchWidth = 0;

  function drawScratchOverlay(canvas, ctx, preserveMask) {
    const w = canvas.width;
    const h = canvas.height;
    if (w === 0 || h === 0) return;

    ctx.save();
    if (preserveMask) {
      // Mantiene intatti i pixel già grattati (alpha == 0) sostituendo solo la patina restante
      ctx.globalCompositeOperation = "source-atop";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
    }

    const minDim = Math.min(w, h);

    if (isPozMode()) {
      // Lastra metal nero/carbone con scintille rosso sangue e cenere bianca
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#1c1c1c");
      grad.addColorStop(0.42, "#111111");
      grad.addColorStop(0.76, "#21090c");
      grad.addColorStop(1, "#0b0b0b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const sparkCount = Math.min(240, Math.round((w * h) / 2400));
      for (let i = 0; i < sparkCount; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = (Math.random() * 2.1 + 0.7) * scratchDpr;
        ctx.fillStyle = i % 3 === 0 ? "rgba(224, 17, 34, 0.55)" : "rgba(245, 245, 245, 0.25)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cornice metallica netta
      ctx.strokeStyle = "rgba(224, 17, 34, 0.72)";
      ctx.lineWidth = 3 * scratchDpr;
      ctx.strokeRect(10 * scratchDpr, 10 * scratchDpr, w - 20 * scratchDpr, h - 20 * scratchDpr);

      // Rivetti agli angoli
      const inset = 22 * scratchDpr;
      [
        [inset, inset],
        [w - inset, inset],
        [inset, h - inset],
        [w - inset, h - inset]
      ].forEach(([rx, ry]) => {
        ctx.fillStyle = "#d4d4d4";
        ctx.beginPath();
        ctx.arc(rx, ry, 4 * scratchDpr, 0, Math.PI * 2);
        ctx.fill();
      });

      const fontSize = Math.max(18, Math.round(minDim * 0.075));
      ctx.fillStyle = "#f5f5f5";
      ctx.font = `800 ${fontSize}px Impact, "Arial Narrow", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("GRATTA CON IL DITO", w / 2, h / 2 - fontSize * 0.28);

      const subSize = Math.max(12, Math.round(minDim * 0.038));
      ctx.fillStyle = "#ff3b4a";
      ctx.font = `700 ${subSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillText("Strofina per rivelare l'indizio", w / 2, h / 2 + fontSize * 0.58);
    } else {
      // Patina ghiaccio/neve argento-azzurro-bianco
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#eef5fa");
      grad.addColorStop(0.38, "#dce9f2");
      grad.addColorStop(0.7, "#cddfe9");
      grad.addColorStop(1, "#e8f1f7");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Sottile texture di puntini brina/fiocchi
      const dotCount = Math.min(260, Math.round((w * h) / 2200));
      for (let i = 0; i < dotCount; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = (Math.random() * 2.4 + 0.8) * scratchDpr;
        ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.85)" : "rgba(130,162,186,0.22)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Decorazione fiocchi geometrici agli angoli
      const drawFlake = (cx, cy, size, alpha) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = `rgba(110, 145, 170, ${alpha})`;
        ctx.lineWidth = 2 * scratchDpr;
        ctx.lineCap = "round";
        for (let k = 0; k < 6; k++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -size);
          ctx.moveTo(0, -size * 0.62);
          ctx.lineTo(-size * 0.24, -size * 0.82);
          ctx.moveTo(0, -size * 0.62);
          ctx.lineTo(size * 0.24, -size * 0.82);
          ctx.stroke();
        }
        ctx.restore();
      };

      drawFlake(w * 0.16, h * 0.18, minDim * 0.08, 0.28);
      drawFlake(w * 0.84, h * 0.2, minDim * 0.07, 0.24);
      drawFlake(w * 0.18, h * 0.82, minDim * 0.07, 0.24);
      drawFlake(w * 0.82, h * 0.8, minDim * 0.09, 0.28);

      // Cornice interna soffice
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 4 * scratchDpr;
      ctx.strokeRect(10 * scratchDpr, 10 * scratchDpr, w - 20 * scratchDpr, h - 20 * scratchDpr);

      // Scritta centrale
      const fontSize = Math.max(18, Math.round(minDim * 0.075));
      ctx.fillStyle = "#141926";
      ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Gratta con il dito", w / 2, h / 2 - fontSize * 0.28);

      const subSize = Math.max(12, Math.round(minDim * 0.038));
      ctx.fillStyle = "rgba(47, 84, 216, 0.85)";
      ctx.font = `600 ${subSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillText("Strofina per rivelare l'indizio", w / 2, h / 2 + fontSize * 0.58);
    }

    ctx.restore();
  }

  function redrawScratchOverlayOnThemeChange() {
    if (state.currentStage !== 5 || state.stage5.solved || !scratchActive || !scratchCtx) {
      return;
    }
    drawScratchOverlay(el.scratchCanvas, scratchCtx, true);
  }

  function setupScratchCanvas() {
    const canvas = el.scratchCanvas;
    const rect = el.scratchContainer.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    scratchDpr = Math.min(window.devicePixelRatio || 1, 2);
    lastScratchWidth = Math.round(rect.width);
    canvas.width = Math.round(rect.width * scratchDpr);
    canvas.height = Math.round(rect.height * scratchDpr);
    scratchCtx = canvas.getContext("2d", { willReadFrequently: true });
    drawScratchOverlay(canvas, scratchCtx, false);
    scratchActive = true;
    el.scratchPercent.textContent = "0%";
    canvas.classList.remove("is-cleared");
  }

  function getCanvasPoint(event) {
    const rect = el.scratchCanvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (el.scratchCanvas.width / rect.width),
      y: (event.clientY - rect.top) * (el.scratchCanvas.height / rect.height)
    };
  }

  function eraseAtPoint(from, to) {
    if (!scratchCtx) return;
    const brush = 40 * scratchDpr; // ~40px visivi
    scratchCtx.save();
    scratchCtx.globalCompositeOperation = "destination-out";
    scratchCtx.lineCap = "round";
    scratchCtx.lineJoin = "round";
    scratchCtx.lineWidth = brush;

    scratchCtx.beginPath();
    if (from) {
      scratchCtx.moveTo(from.x, from.y);
      scratchCtx.lineTo(to.x, to.y);
      scratchCtx.stroke();
    } else {
      scratchCtx.arc(to.x, to.y, brush / 2, 0, Math.PI * 2);
      scratchCtx.fill();
    }
    scratchCtx.restore();
  }

  function computeScratchedRatio() {
    if (!scratchCtx) return 0;
    const w = el.scratchCanvas.width;
    const h = el.scratchCanvas.height;
    if (!w || !h) return 0;

    const imageData = scratchCtx.getImageData(0, 0, w, h).data;
    const stride = 16; // Campiona 1 pixel ogni 16 byte (= 4 pixel) x step extra
    let transparent = 0;
    let total = 0;

    for (let i = 3; i < imageData.length; i += stride) {
      total++;
      if (imageData[i] < 128) transparent++;
    }
    return total > 0 ? transparent / total : 0;
  }

  function checkScratchCompletion(force) {
    if (!scratchActive || state.stage5.solved) return;
    const now = performance.now();
    if (!force && now - scratchLastCheck < 150) return;
    scratchLastCheck = now;

    const ratio = computeScratchedRatio();
    const pct = Math.min(100, Math.round(ratio * 100));
    el.scratchPercent.textContent = `${pct}%`;

    if (ratio >= SCRATCH_THRESHOLD) {
      completeStage5();
    }
  }

  function completeStage5() {
    scratchActive = false;
    scratchDrawing = false;
    state.stage5.solved = true;
    unlockClue(5);
    updateProgressUI(5);

    el.scratchPercent.textContent = "100%";
    el.scratchCanvas.classList.add("is-cleared");
    el.scratchMeta.hidden = true;
    el.s5Reveal.hidden = false;

    launchConfetti(140);
    setTimeout(() => launchConfetti(80), 900);
  }

  function bindScratchEvents() {
    const canvas = el.scratchCanvas;

    canvas.addEventListener("pointerdown", (e) => {
      if (!scratchActive || state.stage5.solved) return;
      e.preventDefault();
      scratchDrawing = true;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {}
      const pt = getCanvasPoint(e);
      scratchLastPoint = pt;
      eraseAtPoint(null, pt);
      checkScratchCompletion(false);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!scratchDrawing || !scratchActive || state.stage5.solved) return;
      e.preventDefault();
      const pt = getCanvasPoint(e);
      eraseAtPoint(scratchLastPoint, pt);
      scratchLastPoint = pt;
      checkScratchCompletion(false);
    });

    const endStroke = () => {
      if (!scratchDrawing) return;
      scratchDrawing = false;
      scratchLastPoint = null;
      checkScratchCompletion(true);
    };

    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);
  }

  function initStage5Scratch() {
    const cfg = getActiveSection("stage5_scratch");
    el.s5Title.textContent = cfg.title;
    el.s5Instruction.textContent = cfg.instruction;
    el.s5FinalTitle.textContent = cfg.finalTitle;
    el.s5FinalMessage.textContent = cfg.finalMessage;

    resolveStageImage(5, cfg.image, (meta) => {
      let handled = false;
      const onReady = () => {
        if (handled) return;
        handled = true;
        if (state.stage5.solved) {
          el.scratchCanvas.classList.add("is-cleared");
          el.scratchMeta.hidden = true;
          el.s5Reveal.hidden = false;
          scratchActive = false;
        } else {
          el.scratchMeta.hidden = false;
          el.s5Reveal.hidden = true;
          lastScratchWidth = 0;
          requestAnimationFrame(setupScratchCanvas);
        }
      };

      el.s5Img.onload = onReady;
      el.s5Img.src = meta.src;
      if (el.s5Img.complete && el.s5Img.naturalWidth > 0) {
        onReady();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * 12. Modale Archivio Indizi & Modale Reset
   * ------------------------------------------------------------------------ */
  function openArchiveModal() {
    const count = state.unlockedClues.length;
    el.archiveModalSub.textContent = `${count} su ${TOTAL_STAGES} scoperti`;
    el.archiveList.innerHTML = "";

    const s1 = getActiveSection("stage1_swap");
    const s2 = getActiveSection("stage2_memory");
    const s3 = getActiveSection("stage3_simon");
    const s4 = getActiveSection("stage4_zoom");
    const s5 = getActiveSection("stage5_scratch");

    const entries = [
      { num: 1, title: "Indizio 1 · Puzzle", image: s1.image, caption: s1.clueCaption },
      { num: 2, title: "Indizio 2 · Memory", image: s2.image, caption: s2.clueCaption },
      { num: 3, title: "Indizio 3 · Lucine", image: s3.image, caption: s3.clueCaption },
      { num: 4, title: "Indizio 4 · Zoom", image: s4.image, caption: s4.clueCaption },
      { num: 5, title: "Indizio 5 · Finale", image: s5.image, caption: s5.finalMessage }
    ];

    entries.forEach((entry) => {
      if (state.unlockedClues.includes(entry.num)) {
        const card = document.createElement("article");
        card.className = "archive-item";

        const img = document.createElement("img");
        img.alt = entry.title;
        resolveStageImage(entry.num, entry.image, (meta) => {
          img.src = meta.src;
        });

        const body = document.createElement("div");
        body.className = "archive-item-body";

        const label = document.createElement("div");
        label.className = "archive-item-label";
        label.textContent = entry.title;

        const cap = document.createElement("p");
        cap.className = "archive-item-caption";
        cap.textContent = entry.caption;

        body.appendChild(label);
        body.appendChild(cap);
        card.appendChild(img);
        card.appendChild(body);
        el.archiveList.appendChild(card);
      } else {
        const locked = document.createElement("div");
        locked.className = "archive-item-locked";
        locked.innerHTML = `
          <span class="archive-lock-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="4" y="11" width="16" height="10" rx="2"/>
              <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
            </svg>
          </span>
          <div>
            <div class="archive-item-label" style="margin-bottom:2px;">${entry.title}</div>
            <p class="archive-item-caption" style="color:#5c6678;">Non ancora sbloccato</p>
          </div>
        `;
        el.archiveList.appendChild(locked);
      }
    });

    el.archiveModal.hidden = false;
    el.archiveCloseBtn.focus();
  }

  function closeArchiveModal() {
    el.archiveModal.hidden = true;
  }

  function openResetModal() {
    el.resetModal.hidden = false;
    el.resetCancelBtn.focus();
  }

  function closeResetModal() {
    el.resetModal.hidden = true;
  }

  function performReset() {
    closeResetModal();
    closeArchiveModal();
    stopStageTimers();
    if (memoryMatchTimer) {
      clearTimeout(memoryMatchTimer);
      memoryMatchTimer = null;
    }
    clearState();
    goToStage(0);
  }

  /* ------------------------------------------------------------------------
   * 12. Nevicata di sfondo (leggera, CSS/Canvas offline)
   * ------------------------------------------------------------------------ */
  function initSnowfall() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = el.snowCanvas;
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(54, Math.max(28, Math.round(width / 13)));
      flakes = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.4 + 0.9,
        vy: Math.random() * 0.6 + 0.22,
        vx: Math.random() * 0.38 - 0.19,
        wobble: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.55 + 0.3,
        isStar: idx % 5 === 0,
        isGold: idx % 7 === 0
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      const poz = isPozMode();

      for (const f of flakes) {
        f.wobble += poz ? 0.024 : 0.014;
        if (poz) {
          // Braci rosse e cenere bianca che salgono verso l'alto
          f.y -= f.vy * 1.15;
          f.x += f.vx * 1.3 + Math.sin(f.wobble) * 0.34;
          if (f.y < -8) {
            f.y = height + 8;
            f.x = Math.random() * width;
          }
        } else {
          f.y += f.vy;
          f.x += f.vx + Math.sin(f.wobble) * 0.26;
          if (f.y > height + 8) {
            f.y = -8;
            f.x = Math.random() * width;
          }
        }

        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        const twinkle = f.isStar ? 0.65 + 0.35 * Math.sin(f.wobble * 2.5) : 1;
        if (poz) {
          ctx.fillStyle = f.isGold
            ? `rgba(245, 245, 245, ${f.alpha * 0.72 * twinkle})`
            : `rgba(224, 17, 34, ${Math.min(1, (f.alpha + 0.22) * twinkle)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * (f.isStar ? 0.95 : 1), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = f.isGold
            ? `rgba(255, 210, 72, ${f.alpha * twinkle})`
            : `rgba(255, 255, 255, ${f.alpha * twinkle})`;

          if (f.isStar) {
            // Piccola stellina pixel 4 punte come nell'illustrazione intro
            const s = Math.max(2, Math.round(f.r));
            const x = Math.round(f.x);
            const y = Math.round(f.y);
            ctx.fillRect(x - s, y - s, s, s);
            ctx.fillRect(x + s, y - s, s, s);
            ctx.fillRect(x - s, y + s, s, s);
            ctx.fillRect(x + s, y + s, s, s);
            ctx.fillRect(x, y, s, s);
          } else {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      rafId = requestAnimationFrame(step);
    }

    resize();
    step();

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        step();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * 13. Coriandoli & Stelle cadenti (100% locali)
   * ------------------------------------------------------------------------ */
  let confettiParticles = [];
  let confettiRaf = null;
  const CONFETTI_COLORS = ["#ffd248", "#d92d17", "#427ce8", "#ffffff", "#317a33", "#a8aaa7"];
  const POZ_CONFETTI_COLORS = ["#e01122", "#ffffff", "#8c0712", "#ff3b4a", "#262626"];

  function launchConfetti(count) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = el.confettiCanvas;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = isPozMode() ? POZ_CONFETTI_COLORS : CONFETTI_COLORS;
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: Math.random() * width,
        y: -15 - Math.random() * (height * 0.28),
        vx: (Math.random() - 0.5) * 4.2,
        vy: Math.random() * 3.2 + 2.1,
        size: Math.random() * 7 + 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.18,
        shape: Math.random() < 0.25 ? "star" : "rect",
        life: 1
      });
    }

    if (confettiRaf) return;

    function tick() {
      ctx.clearRect(0, 0, width, height);
      confettiParticles = confettiParticles.filter((p) => p.y < height + 30 && p.life > 0);

      for (const p of confettiParticles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.vx *= 0.992;
        p.rot += p.vrot;
        if (p.y > height * 0.78) p.life -= 0.02;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;

        if (p.shape === "star") {
          ctx.beginPath();
          for (let k = 0; k < 5; k++) {
            const a1 = (k * 2 * Math.PI) / 5 - Math.PI / 2;
            const a2 = a1 + Math.PI / 5;
            ctx.lineTo(Math.cos(a1) * p.size, Math.sin(a1) * p.size);
            ctx.lineTo(Math.cos(a2) * (p.size * 0.45), Math.sin(a2) * (p.size * 0.45));
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        }
        ctx.restore();
      }

      if (confettiParticles.length > 0) {
        confettiRaf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        confettiRaf = null;
      }
    }

    confettiRaf = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
   * 14. Inizializzazione generale & Event Listeners
   * ------------------------------------------------------------------------ */
  function bindEvents() {
    el.startBtn.addEventListener("click", () => goToStage(1));
    el.swapHintBtn.addEventListener("click", triggerSwapHint);
    el.s1Next.addEventListener("click", () => goToStage(2));
    el.s2Next.addEventListener("click", () => goToStage(3));

    // Stage 3: Simon di Natale
    el.simonSoundBtn.addEventListener("click", () => {
      simonSoundOn = !simonSoundOn;
      updateSimonSoundUI();
      syncMusicDucking();
    });
    el.simonStartBtn.addEventListener("click", () => {
      if (simonIsPlaying || state.stage3.solved) return;
      if (simonSequence.length === 0) {
        startSimonRound(simonRoundIndex);
      } else {
        playSimonSequence();
      }
    });
    el.simonPads.forEach((pad) => {
      pad.addEventListener("click", () => {
        const idx = Number(pad.getAttribute("data-pad"));
        handleSimonPadTap(idx);
      });
    });
    el.s3Next.addEventListener("click", () => goToStage(4));

    // Stage 4: Zoom
    el.s4Form.addEventListener("submit", handleStage4Submit);
    el.s4HintBtn.addEventListener("click", () => {
      state.stage4.hintShown = true;
      saveState();
      applyStage4HintUI();
    });
    el.s4Next.addEventListener("click", () => goToStage(5));

    // Stage 5: Finale
    el.openAllCluesBtn.addEventListener("click", openArchiveModal);

    // Archivio
    el.archiveBtn.addEventListener("click", openArchiveModal);
    el.archiveCloseBtn.addEventListener("click", closeArchiveModal);
    el.archiveModal.addEventListener("click", (e) => {
      if (e.target === el.archiveModal) closeArchiveModal();
    });

    // Reset
    el.resetTriggerBtn.addEventListener("click", openResetModal);
    el.resetCancelBtn.addEventListener("click", closeResetModal);
    el.resetConfirmBtn.addEventListener("click", performReset);
    el.resetModal.addEventListener("click", (e) => {
      if (e.target === el.resetModal) closeResetModal();
    });

    // Toggle Tema
    if (el.themeBtnLf22) {
      el.themeBtnLf22.addEventListener("click", () => applyTheme("lf22"));
    }
    if (el.themeBtnPoz) {
      el.themeBtnPoz.addEventListener("click", () => applyTheme("poz"));
    }

    // Chiusura modali con Escape
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!el.archiveModal.hidden) closeArchiveModal();
      if (!el.resetModal.hidden) closeResetModal();
    });

    bindScratchEvents();

    // Se la larghezza dello schermo cambia (es. rotazione), riadatta il canvas del Gratta e Vinci
    // Evita di cancellare il progresso quando su mobile compare/scompare solo la barra URL verticale
    window.addEventListener("resize", () => {
      if (state.currentStage === 5 && !state.stage5.solved && el.s5Img.complete) {
        const w = Math.round(el.scratchContainer.getBoundingClientRect().width);
        if (w > 10 && Math.abs(w - lastScratchWidth) > 2) {
          setupScratchCanvas();
        }
      }
    });
  }

  function setupIntroMedia() {
    const introCfg = getActiveSection("intro");
    const imgPath = introCfg.image;
    if (!imgPath) {
      el.introMedia.hidden = true;
      el.introEmblem.hidden = false;
      return;
    }

    const probe = new Image();
    probe.onload = function () {
      el.introImg.src = imgPath;
      el.introImg.alt = introCfg.title || "Buon Natale!";
      el.introMedia.hidden = false;
      el.introEmblem.hidden = true;
    };
    probe.onerror = function () {
      el.introMedia.hidden = true;
      el.introEmblem.hidden = false;
    };
    probe.src = imgPath;
  }

  /* ------------------------------------------------------------------------
   * 15. Musica di sottofondo in loop (MP3 locale) & Cambio Tema
   * ------------------------------------------------------------------------ */
  const musicBtn = document.getElementById("music-btn");
  const bgMusic = document.getElementById("bg-music");
  let wantMusicPlaying = false;
  let userMutedMusic = false;
  let musicFadeRaf = null;
  let musicUnlockBound = false;

  function getActiveMusicConfig() {
    const base = CONFIG.music || {};
    if (isPozMode() && CONFIG.poz && CONFIG.poz.music) {
      return Object.assign({}, base, CONFIG.poz.music);
    }
    return base;
  }

  function getBaseMusicVolume() {
    const cfg = getActiveMusicConfig();
    return typeof cfg.volume === "number" ? cfg.volume : 0.65;
  }

  function fadeMusicVolume(targetVol, durationMs) {
    if (!bgMusic) return;
    if (musicFadeRaf) {
      cancelAnimationFrame(musicFadeRaf);
      musicFadeRaf = null;
    }
    try {
      const startVol = bgMusic.volume;
      const clampedTarget = Math.min(1, Math.max(0, targetVol));
      if (Math.abs(startVol - clampedTarget) < 0.01) {
        bgMusic.volume = clampedTarget;
        return;
      }
      const startTime = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        try {
          bgMusic.volume = startVol + (clampedTarget - startVol) * t;
        } catch (_) {
          musicFadeRaf = null;
          return;
        }
        if (t < 1) {
          musicFadeRaf = requestAnimationFrame(step);
        } else {
          musicFadeRaf = null;
        }
      };
      musicFadeRaf = requestAnimationFrame(step);
    } catch (_) {
      // Su alcuni browser mobile volume è gestito solo dai tasti fisici
    }
  }

  function syncMusicDucking() {
    if (!bgMusic) return;
    const baseVol = getBaseMusicVolume();
    const duckVol = Math.min(baseVol, 0.12);
    const shouldDuck = state.currentStage === 3 && !state.stage3.solved && simonSoundOn;
    const target = shouldDuck ? duckVol : baseVol;
    fadeMusicVolume(target, 420);
  }

  function updateMusicButtonUI() {
    if (!musicBtn) return;
    musicBtn.classList.toggle("is-playing", wantMusicPlaying);
    musicBtn.setAttribute("aria-pressed", wantMusicPlaying ? "true" : "false");
    musicBtn.setAttribute(
      "aria-label",
      wantMusicPlaying ? "Disattiva musica di sottofondo" : "Attiva musica di sottofondo"
    );
  }

  function startBackgroundMusic() {
    const cfg = getActiveMusicConfig();
    if (!cfg.enabled || !cfg.src || !bgMusic) return;
    userMutedMusic = false;
    wantMusicPlaying = true;
    updateMusicButtonUI();
    syncMusicDucking();
    bgMusic.play().catch(() => {
      // Il browser ha bloccato l'autoplay senza interazione: riproverà al primo tocco/click
      wantMusicPlaying = false;
      updateMusicButtonUI();
    });
  }

  function toggleBackgroundMusic() {
    const cfg = getActiveMusicConfig();
    if (!cfg.enabled || !cfg.src || !bgMusic) return;
    if (wantMusicPlaying) {
      userMutedMusic = true;
      wantMusicPlaying = false;
      bgMusic.pause();
      updateMusicButtonUI();
    } else {
      startBackgroundMusic();
    }
  }

  function switchBackgroundMusicForTheme() {
    if (!bgMusic || !musicBtn) return;
    const cfg = getActiveMusicConfig();
    if (!cfg.enabled || !cfg.src) {
      musicBtn.hidden = true;
      bgMusic.pause();
      return;
    }
    musicBtn.hidden = false;
    const currentSrcAttr = bgMusic.getAttribute("src");
    if (currentSrcAttr === cfg.src) return;

    const shouldPlay = wantMusicPlaying || !userMutedMusic;
    bgMusic.pause();
    bgMusic.src = cfg.src;
    bgMusic.load();
    bgMusic.volume = getBaseMusicVolume();
    syncMusicDucking();

    if (shouldPlay) {
      wantMusicPlaying = true;
      updateMusicButtonUI();
      bgMusic.play().catch(() => {
        wantMusicPlaying = false;
        updateMusicButtonUI();
      });
    }
  }

  function handleFirstGestureForAudio(event) {
    if (userMutedMusic || wantMusicPlaying) return;
    if (event.target && typeof event.target.closest === "function" && event.target.closest("#music-btn")) {
      return;
    }
    startBackgroundMusic();
  }

  function initBackgroundMusic() {
    const cfg = getActiveMusicConfig();
    if (!musicBtn || !bgMusic) return;
    if (!cfg.enabled || !cfg.src) {
      musicBtn.hidden = true;
      return;
    }
    bgMusic.src = cfg.src;
    bgMusic.volume = getBaseMusicVolume();
    updateMusicButtonUI();
    musicBtn.addEventListener("click", toggleBackgroundMusic);

    if (!musicUnlockBound) {
      musicUnlockBound = true;
      document.addEventListener("click", handleFirstGestureForAudio);
      document.addEventListener("keydown", handleFirstGestureForAudio);
    }

    // Prova ad avviare subito l'audio all'apertura della pagina
    startBackgroundMusic();
  }

  function refreshThemeTexts() {
    const introCfg = getActiveSection("intro");
    el.introTitle.textContent = introCfg.title;
    el.introSubtitle.textContent = introCfg.subtitle;
    el.startBtn.textContent = introCfg.buttonText;
    el.introImg.alt = introCfg.title || "Buon Natale!";

    const s1 = getActiveSection("stage1_swap");
    el.s1Title.textContent = s1.title;
    el.s1Instruction.textContent = s1.instruction;
    el.s1Caption.textContent = s1.clueCaption;

    const s2 = getActiveSection("stage2_memory");
    el.s2Title.textContent = s2.title;
    el.s2Instruction.textContent = s2.instruction;
    el.s2Caption.textContent = s2.clueCaption;

    const s3 = getActiveSection("stage3_simon");
    el.s3Title.textContent = s3.title;
    el.s3Instruction.textContent = s3.instruction;
    el.s3Caption.textContent = s3.clueCaption;

    const s4 = getActiveSection("stage4_zoom");
    el.s4Title.textContent = s4.title;
    el.s4Instruction.textContent = s4.instruction;
    el.s4Caption.textContent = s4.clueCaption;
    applyStage4HintUI();

    const s5 = getActiveSection("stage5_scratch");
    el.s5Title.textContent = s5.title;
    el.s5Instruction.textContent = s5.instruction;
    el.s5FinalTitle.textContent = s5.finalTitle;
    el.s5FinalMessage.textContent = s5.finalMessage;

    if (state.currentStage === 0) {
      el.headerStatus.textContent = getHeaderIdleText();
    }
    if (el.archiveModal && !el.archiveModal.hidden) {
      openArchiveModal();
    }
  }

  function applyTheme(mode, skipAudioSwap) {
    currentTheme = mode === "poz" ? "poz" : "lf22";
    saveTheme(currentTheme);

    const poz = isPozMode();
    document.body.classList.toggle("theme-poz", poz);

    if (el.themeColorMeta) {
      el.themeColorMeta.setAttribute("content", poz ? "#050505" : "#080b12");
    }
    if (el.themeBtnLf22 && el.themeBtnPoz) {
      el.themeBtnLf22.classList.toggle("is-active", !poz);
      el.themeBtnLf22.setAttribute("aria-pressed", !poz ? "true" : "false");
      el.themeBtnPoz.classList.toggle("is-active", poz);
      el.themeBtnPoz.setAttribute("aria-pressed", poz ? "true" : "false");
    }

    refreshThemeTexts();
    refreshSimonThemeUI();
    refreshMemoryCardsTheme();
    redrawScratchOverlayOnThemeChange();

    if (!skipAudioSwap) {
      switchBackgroundMusicForTheme();
    }
  }

  function init() {
    setupIntroMedia();

    bindEvents();
    applyTheme(currentTheme, true);
    initBackgroundMusic();
    initSnowfall();
    updateArchiveBadge();
    goToStage(state.currentStage);
  }

  init();
})();
