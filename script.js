/* =========================================================
   PARA VALE — lógica
   Edita solo este bloque de configuración para personalizar
   el título del sobre, la canción y el contenido de la carta.
   ========================================================= */

const ENVELOPE_TITLE = "Para Vale";

const SONG_TITLE = "Loco (Tu forma de ser)";
const SONG_ARTIST = "Los Auténticos Decadentes";
const SONG_SRC = "assets/song.mp3";
const SONG_LOOP = false; // cámbialo a true si quieres que la canción se repita sola

const LETTER_PAGE_A_IMAGE = "assets/carta-cara-a.jpg";
const LETTER_PAGE_B_IMAGE = "assets/carta-cara-b.jpg";

/* ========================================================= */

(function () {
  "use strict";

  /* ---------- estado interno ---------- */
  const STATE = {
    envelope: "ENVELOPE_CLOSED", // ENVELOPE_CLOSED -> ENVELOPE_FLIPPED -> ENVELOPE_OPENING -> LETTER_VISIBLE
    face: "LETTER_FACE_A",
    audio: "AUDIO_IDLE", // AUDIO_IDLE -> AUDIO_PLAYING <-> AUDIO_PAUSED
  };

  let envelopeBusy = false; // evita doble interacción durante el giro/apertura
  let letterBusy = false; // evita giros simultáneos de la carta

  /* ---------- referencias DOM ---------- */
  const envelopeWrap = document.getElementById("envelopeWrap");
  const envelopeBtn = document.getElementById("envelope");
  const envelopeFlap = document.getElementById("envelopeFlap");
  const letter = document.getElementById("letter");
  const letterInner = document.getElementById("letterInner");
  const envelopeTitleEl = document.querySelector(".envelope-title");

  const letterPhotoA = document.getElementById("letterPhotoA");
  const letterPhotoB = document.getElementById("letterPhotoB");

  const playerToggle = document.getElementById("playerToggle");
  const playerPanel = document.getElementById("playerPanel");
  const btnMinimize = document.getElementById("btnMinimize");

  const playerAsk = document.getElementById("playerAsk");
  const playerFull = document.getElementById("playerFull");
  const btnListen = document.getElementById("btnListen");
  const btnSkip = document.getElementById("btnSkip");
  const playerSongTitle = document.getElementById("playerSongTitle");
  const playerSongArtist = document.getElementById("playerSongArtist");
  const playerError = document.getElementById("playerError");

  const audio = document.getElementById("audio");
  const btnPlayPause = document.getElementById("btnPlayPause");
  const iconPlay = document.getElementById("iconPlay");
  const iconPause = document.getElementById("iconPause");
  const btnBack5 = document.getElementById("btnBack5");
  const btnFwd5 = document.getElementById("btnFwd5");
  const timeCurrent = document.getElementById("timeCurrent");
  const timeDuration = document.getElementById("timeDuration");
  const progressTrack = document.getElementById("progressTrack");
  const progressFill = document.getElementById("progressFill");
  const progressThumb = document.getElementById("progressThumb");

  /* ---------- contenido editable ---------- */
  envelopeTitleEl.textContent = ENVELOPE_TITLE;
  letterPhotoA.src = LETTER_PAGE_A_IMAGE;
  letterPhotoB.src = LETTER_PAGE_B_IMAGE;
  playerSongTitle.textContent = SONG_TITLE;
  playerSongArtist.textContent = SONG_ARTIST;
  audio.loop = SONG_LOOP;

  /* =========================================================
     SOBRE — apertura en 3 fases encadenadas
     ========================================================= */

  function openEnvelope() {
    if (envelopeBusy || STATE.envelope !== "ENVELOPE_CLOSED") return;
    envelopeBusy = true;

    // FASE 1: giro 180°
    STATE.envelope = "ENVELOPE_FLIPPED";
    envelopeBtn.setAttribute("data-flipped", "true");
    envelopeBtn.setAttribute("aria-disabled", "true");

    onTransitionEnd(envelopeBtn, () => {
      // FASE 2 -> 3: pequeña pausa y se abre la solapa
      STATE.envelope = "ENVELOPE_OPENING";
      window.setTimeout(openFlap, 150);
    });
  }

  function openFlap() {
    envelopeFlap.setAttribute("data-open", "true");

    onTransitionEnd(envelopeFlap, () => {
      window.setTimeout(emergeLetter, 100);
    });
  }

  function emergeLetter() {
    letter.setAttribute("data-emerged", "true");

    onTransitionEnd(letter, () => {
      settleLetter();
    });
  }

  function settleLetter() {
    // Técnica FLIP: se fija la posición visual actual con px,
    // se traslada la carta al <body> (para que "fixed" sea
    // relativo a la ventana, no a un ancestro con transform)
    // y luego se anima suavemente hasta el centro real de la pantalla.
    const firstRect = letter.getBoundingClientRect();
    const w = firstRect.width;
    const h = firstRect.height;

    document.body.appendChild(letter);

    letter.style.position = "fixed";
    letter.style.margin = "0";
    letter.style.width = w + "px";
    letter.style.height = h + "px";
    letter.style.top = firstRect.top + "px";
    letter.style.left = firstRect.left + "px";
    letter.style.transform = "none";
    letter.style.transition = "none";

    void letter.offsetHeight; // forzar reflow antes de animar

    const finalTop = Math.max(8, (window.innerHeight - h) / 2);
    const finalLeft = Math.max(8, (window.innerWidth - w) / 2);

    requestAnimationFrame(() => {
      letter.style.transition =
        "top 0.55s cubic-bezier(0.22,0.9,0.3,1), left 0.55s cubic-bezier(0.22,0.9,0.3,1)";
      letter.style.top = finalTop + "px";
      letter.style.left = finalLeft + "px";
    });

    onTransitionEnd(letter, () => {
      // se limpian los estilos en línea y la clase CSS
      // toma el control (centrado responsivo con %)
      letter.style.position = "";
      letter.style.margin = "";
      letter.style.width = "";
      letter.style.height = "";
      letter.style.top = "";
      letter.style.left = "";
      letter.style.transform = "";
      letter.style.transition = "";
      letter.setAttribute("data-settled", "true");
    });

    envelopeWrap.classList.add("is-hidden");
    STATE.envelope = "LETTER_VISIBLE";
    envelopeBusy = false;
    enableLetterFlip();
    letter.setAttribute("tabindex", "0");
    letter.focus({ preventScroll: true });
  }

  envelopeBtn.addEventListener("click", openEnvelope);
  envelopeBtn.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  /* =========================================================
     CARTA — voltear entre Cara A y Cara B (Zoom y gestos mejorados)
     ========================================================= */

  function flipLetter() {
    if (letterBusy || STATE.envelope !== "LETTER_VISIBLE") return;
    letterBusy = true;

    const goingToB = STATE.face === "LETTER_FACE_A";
    STATE.face = goingToB ? "LETTER_FACE_B" : "LETTER_FACE_A";
    letterInner.setAttribute("data-face", goingToB ? "b" : "a");

    onTransitionEnd(letterInner, () => {
      letterBusy = false;
    });
  }

  function enableLetterFlip() {
    letter.addEventListener("click", handleLetterClick);
    letter.addEventListener("touchstart", handleTouchStart, { passive: true });
    letter.addEventListener("touchend", handleTouchEnd, { passive: true });
  }

  let touchStartX = 0;
  let touchStartY = 0;
  let suppressNextClick = false;
  let multiTouch = false;

  function handleLetterClick() {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    flipLetter();
  }

  function handleTouchStart(e) {
    // Si hay más de un dedo en pantalla, se trata de pinch-to-zoom
    if (e.touches.length > 1) {
      multiTouch = true;
      return;
    }
    multiTouch = false;
    
    const t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }

  function handleTouchEnd(e) {
    // Si hubo pinch-to-zoom o gestos multi-touch, ignoramos este toque
    if (multiTouch) {
      suppressNextClick = true;
      return;
    }

    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Obtenemos el nivel de zoom actual nativo (solo disponible en navegadores modernos)
    const scale = window.visualViewport ? window.visualViewport.scale : 1;

    // Si el usuario movió el dedo (para hacer paneo o swipe)
    if (distance > 15) {
      suppressNextClick = true; // Previene que se dispare el tap accidentalmente
      
      // Solo consideramos el swipe horizontal si NO hay zoom aplicado
      if (scale <= 1.05) {
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          flipLetter();
        }
      }
    }
  }

  /* =========================================================
     REPRODUCTOR DE MÚSICA
     ========================================================= */

  let isPlayerOpen = false;

  function togglePlayer(forceOpen) {
    if (typeof forceOpen === "boolean") {
      isPlayerOpen = forceOpen;
    } else {
      isPlayerOpen = !isPlayerOpen;
    }
    playerPanel.hidden = !isPlayerOpen;
  }

  playerToggle.addEventListener("click", togglePlayer);
  btnMinimize.addEventListener("click", () => togglePlayer(false));

  btnSkip.addEventListener("click", function () {
    togglePlayer(false);
  });

  btnListen.addEventListener("click", function () {
    audio.src = SONG_SRC;
    playerAsk.hidden = true;
    playerFull.hidden = false;
    attemptPlay();
  });

  function attemptPlay() {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise
        .then(() => {
          STATE.audio = "AUDIO_PLAYING";
          setPlayIcon(true);
        })
        .catch(() => {
          // el navegador bloqueó la reproducción o el archivo no existe todavía
          setPlayIcon(false);
        });
    }
  }

  function setPlayIcon(isPlaying) {
    iconPlay.hidden = isPlaying;
    iconPause.hidden = !isPlaying;
    btnPlayPause.setAttribute("aria-label", isPlaying ? "Pausar" : "Reproducir");
  }

  btnPlayPause.addEventListener("click", function () {
    if (audio.paused) {
      attemptPlay();
    } else {
      audio.pause();
      STATE.audio = "AUDIO_PAUSED";
      setPlayIcon(false);
    }
  });

  btnBack5.addEventListener("click", function () {
    audio.currentTime = Math.max(0, audio.currentTime - 5);
  });

  btnFwd5.addEventListener("click", function () {
    const dur = isFinite(audio.duration) ? audio.duration : audio.currentTime + 5;
    audio.currentTime = Math.min(dur, audio.currentTime + 5);
  });

  audio.addEventListener("play", function () {
    STATE.audio = "AUDIO_PLAYING";
    setPlayIcon(true);
  });

  audio.addEventListener("pause", function () {
    if (STATE.audio !== "AUDIO_IDLE") STATE.audio = "AUDIO_PAUSED";
    setPlayIcon(false);
  });

  audio.addEventListener("ended", function () {
    STATE.audio = "AUDIO_IDLE";
    setPlayIcon(false);
    updateProgress(0);
  });

  audio.addEventListener("loadedmetadata", function () {
    timeDuration.textContent = formatTime(audio.duration);
  });

  audio.addEventListener("timeupdate", function () {
    timeCurrent.textContent = formatTime(audio.currentTime);
    if (isFinite(audio.duration) && audio.duration > 0) {
      updateProgress(audio.currentTime / audio.duration);
    }
  });

  audio.addEventListener("error", function () {
    playerError.hidden = false;
  });

  function updateProgress(ratio) {
    const pct = Math.max(0, Math.min(1, ratio)) * 100;
    progressFill.style.width = pct + "%";
    progressThumb.style.left = pct + "%";
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  /* --- barra de progreso: click y arrastre (mouse + touch) --- */

  let draggingProgress = false;

  function seekFromEvent(clientX) {
    const rect = progressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    if (isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = ratio * audio.duration;
      updateProgress(ratio);
    }
  }

  progressTrack.addEventListener("pointerdown", function (e) {
    draggingProgress = true;
    progressTrack.setPointerCapture(e.pointerId);
    seekFromEvent(e.clientX);
  });

  progressTrack.addEventListener("pointermove", function (e) {
    if (draggingProgress) seekFromEvent(e.clientX);
  });

  progressTrack.addEventListener("pointerup", function (e) {
    draggingProgress = false;
    progressTrack.releasePointerCapture(e.pointerId);
  });

  progressTrack.addEventListener("pointercancel", function () {
    draggingProgress = false;
  });

  /* =========================================================
     UTILIDAD: esperar el fin de una transición CSS
     con un timeout de respaldo por si el evento no llega
     ========================================================= */

  function onTransitionEnd(el, callback) {
    let done = false;
    function finish() {
      if (done) return;
      done = true;
      el.removeEventListener("transitionend", finish);
      window.clearTimeout(fallback);
      callback();
    }
    el.addEventListener("transitionend", finish);
    const fallback = window.setTimeout(finish, 1600);
  }
})();
