(() => {
  const members = window.TeamPortraits.members;
  const clueCards = [...window.JeSuisCards, ...window.JeSuisAdditionalCards];
  const STORAGE_KEY = "santa-arcade-scoreboards-v1";
  const LEGACY_STORAGE_KEY = "trait-pour-trait-v1";
  const MODE_TRAIT = "trait-pour-trait";
  const MODE_JE_SUIS = "je-suis";
  const ROUND_SECONDS = 15;
  const CLUE_SECONDS = 3;
  const BUZZ_SECONDS = 5;
  const modes = [MODE_TRAIT, MODE_JE_SUIS];
  const screens = {
    home: document.getElementById("home-screen"),
    game: document.getElementById("game-screen"),
    jeSuis: document.getElementById("je-suis-screen"),
    end: document.getElementById("end-screen"),
    leaderboard: document.getElementById("leaderboard-screen"),
    gallery: document.getElementById("gallery-screen")
  };
  const $ = id => document.getElementById(id);
  let state = null;
  let timerFrame = 0;
  let roundStartedAt = 0;
  let clueTimeout = 0;
  let transitionTimeout = 0;
  let answerLocked = false;
  let maximaPointerId = null;
  let maximaFlightFrame = 0;
  let activeLeaderboardMode = MODE_TRAIT;
  let storage = createDefaultStorage();
  let musicAudio = null;

  function createDefaultStorage() {
    return {
      playerName: "Joueur",
      games: {
        [MODE_TRAIT]: { best: 0, bestCombo: 1, top10: [] },
        [MODE_JE_SUIS]: { best: 0, bestCombo: 1, top10: [] }
      }
    };
  }

  function normalizeBoard(board) {
    if (!board || typeof board !== "object") return { best: 0, bestCombo: 1, top10: [] };
    const top10 = Array.isArray(board.top10)
      ? board.top10.filter(entry =>
        entry &&
        typeof entry.name === "string" &&
        typeof entry.score === "number" &&
        Number.isFinite(entry.score)
      ).slice(0, 10)
      : [];
    return {
      best: Number.isFinite(board.best) && board.best >= 0 ? board.best : 0,
      bestCombo: Number.isFinite(board.bestCombo) && board.bestCombo >= 1 ? board.bestCombo : 1,
      top10
    };
  }

  function boardFor(mode) {
    if (!storage.games[mode]) storage.games[mode] = { best: 0, bestCombo: 1, top10: [] };
    return storage.games[mode];
  }

  function loadStorage() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.games && typeof parsed.games === "object") {
          storage = createDefaultStorage();
          storage.playerName = typeof parsed.playerName === "string" && parsed.playerName.trim()
            ? parsed.playerName.trim().slice(0, 18)
            : "Joueur";
          modes.forEach(mode => { storage.games[mode] = normalizeBoard(parsed.games[mode]); });
        } else {
          console.error("La sauvegarde des classements est invalide; les records repartent de zéro.");
        }
      } else {
        const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy) {
          const parsed = JSON.parse(legacy);
          if (typeof parsed.best === "number" && Number.isFinite(parsed.best)) {
            const board = boardFor(MODE_TRAIT);
            board.best = Math.max(0, parsed.best);
            board.bestCombo = typeof parsed.bestCombo === "number" ? Math.max(1, parsed.bestCombo) : 1;
            if (board.best > 0) board.top10.push({ name: "Joueur", score: board.best, playedAt: 0 });
          } else {
            console.error("L'ancien record Trait pour Trait est invalide.");
          }
        }
      }
    } catch (error) {
      console.error("Impossible de lire les classements locaux.", error);
    }
    $("player-name").value = storage.playerName;
    updateHomeScores();
  }

  function saveStorage() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
    } catch (error) {
      console.error("Impossible d'enregistrer les classements locaux.", error);
      if (!screens.end.classList.contains("hidden")) {
        $("record-message").textContent = "Enregistrement local indisponible.";
      }
    }
  }

  function syncPlayerName() {
    const entered = $("player-name").value.trim().replace(/\s+/g, " ").slice(0, 18);
    storage.playerName = entered || "Joueur";
    $("player-name").value = storage.playerName;
    saveStorage();
    return storage.playerName;
  }

  function updateTopBest(mode) {
    const labels = {
      [MODE_TRAIT]: "RECORD · TRAIT",
      [MODE_JE_SUIS]: "RECORD · JE SUIS"
    };
    $("top-best-label").textContent = labels[mode] || labels[MODE_TRAIT];
    $("top-best").textContent = String(boardFor(mode).best).padStart(4, "0");
  }

  function updateHomeScores() {
    $("trait-home-best").textContent = String(boardFor(MODE_TRAIT).best).padStart(4, "0");
    $("jesuis-home-best").textContent = String(boardFor(MODE_JE_SUIS).best).padStart(4, "0");
    updateTopBest(MODE_TRAIT);
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, screen]) => screen.classList.toggle("hidden", key !== name));
    if (name === "home") updateTopBest(MODE_TRAIT);
    window.scrollTo(0, 0);
  }

  function stopTimers() {
    window.cancelAnimationFrame(timerFrame);
    window.cancelAnimationFrame(maximaFlightFrame);
    maximaFlightFrame = 0;
    window.clearTimeout(clueTimeout);
    window.clearTimeout(transitionTimeout);
  }

  function vibrate(pattern) {
    if ("vibrate" in navigator) navigator.vibrate(pattern);
  }

  async function startMusic() {
    const button = $("music-toggle");
    if (!musicAudio) {
      musicAudio = new Audio(new URL("Arcade High Score.mp3", document.baseURI).href);
      musicAudio.loop = true;
    }
    button.disabled = true;
    try {
      await musicAudio.play();
    } catch (error) {
      if (error.name === "NotAllowedError") {
        button.textContent = "♫ MUSIQUE : CLIQUER";
      } else {
        console.error("Impossible de démarrer la musique.", error);
        button.textContent = "MUSIQUE INDISPONIBLE";
      }
      button.setAttribute("aria-pressed", "false");
      button.disabled = false;
      return;
    }
    button.textContent = "♫ MUSIQUE : ON";
    button.setAttribute("aria-pressed", "true");
    button.disabled = false;
  }

  async function toggleMusic() {
    const button = $("music-toggle");
    if (musicAudio && !musicAudio.paused) {
      musicAudio.pause();
      button.textContent = "♫ MUSIQUE : OFF";
      button.setAttribute("aria-pressed", "false");
      return;
    }
    await startMusic();
  }

  function startMusicAfterGesture(event) {
    document.removeEventListener("pointerdown", startMusicAfterGesture);
    document.removeEventListener("keydown", startMusicAfterGesture);
    const button = $("music-toggle");
    if (event.target === button || button.contains(event.target)) return;
    startMusic();
  }

  function supabaseSettings() {
    const config = window.SUPABASE_CONFIG;
    if (!config || typeof config.url !== "string" || typeof config.publishableKey !== "string") {
      throw new Error("La configuration Supabase est absente ou invalide.");
    }
    return {
      endpoint: `${config.url.replace(/\/+$/, "")}/rest/v1/high_scores`,
      publishableKey: config.publishableKey
    };
  }

  async function fetchGlobalScores(mode) {
    const settings = supabaseSettings();
    const url = new URL(settings.endpoint);
    url.searchParams.set("select", "player_name,score,played_at");
    url.searchParams.set("game_mode", `eq.${mode}`);
    url.searchParams.set("order", "score.desc,played_at.asc");
    url.searchParams.set("limit", "10");
    const response = await fetch(url, {
      headers: { apikey: settings.publishableKey }
    });
    if (!response.ok) {
      const details = await response.text();
      throw new Error(`Lecture du classement Supabase impossible (${response.status}): ${details}`);
    }
    const entries = await response.json();
    if (!Array.isArray(entries)) throw new Error("Le classement Supabase a un format invalide.");
    return entries.map(entry => {
      if (typeof entry.player_name !== "string" || !Number.isFinite(entry.score)) {
        throw new Error("Une entrée du classement Supabase est invalide.");
      }
      return { name: entry.player_name, score: entry.score };
    });
  }

  async function submitGlobalScore(mode, entry) {
    const settings = supabaseSettings();
    const response = await fetch(settings.endpoint, {
      method: "POST",
      headers: {
        apikey: settings.publishableKey,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        game_mode: mode,
        player_name: entry.name,
        score: entry.score
      })
    });
    if (!response.ok) {
      const details = await response.text();
      throw new Error(`Envoi du score à Supabase impossible (${response.status}): ${details}`);
    }
  }

  function shuffle(items) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  function startGame(mode) {
    stopTimers();
    const isJeSuis = mode === MODE_JE_SUIS;
    const savedPlayerName = syncPlayerName();
    state = {
      mode,
      playerName: savedPlayerName,
      score: 0,
      lives: 3,
      combo: 1,
      bestCombo: 1,
      rounds: 0,
      remaining: shuffle(isJeSuis ? clueCards : members),
      current: null,
      options: [],
      finished: false
    };
    answerLocked = false;
    updateTopBest(mode);
    showScreen(isJeSuis ? "jeSuis" : "game");
    if (isJeSuis) nextJeSuisRound();
    else nextRound();
  }

  function renderLives(elementId) {
    const lives = $(elementId);
    lives.innerHTML = [0, 1, 2]
      .map(index => `<span class="${index >= state.lives ? "lost" : ""}">♥</span>`)
      .join(" ");
    lives.setAttribute("aria-label", `${state.lives} vie${state.lives === 1 ? "" : "s"}`);
  }

  function renderTraitAnswers() {
    $("answers").replaceChildren(...state.options.map(member => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-button";
      button.textContent = member.name;
      button.dataset.gender = member.gender;
      button.addEventListener("click", () => chooseTraitAnswer(member, button));
      return button;
    }));
  }

  function nextRound() {
    if (state.lives <= 0 || state.remaining.length === 0) {
      endGame();
      return;
    }
    answerLocked = false;
    state.current = state.remaining.pop();
    state.rounds++;
    const available = members.filter(member => member.id !== state.current.id);
    let distractors;
    if (state.current.gender === "f") {
      const [anotherWoman] = shuffle(available.filter(member => member.gender === "f"));
      if (!anotherWoman) throw new Error("Le roster doit contenir au moins deux femmes pour ce tirage.");
      const otherOptions = shuffle(available.filter(member => member.gender !== "f")).slice(0, 2);
      distractors = [anotherWoman, ...otherOptions];
    } else {
      distractors = shuffle(available).slice(0, 3);
    }
    state.options = shuffle([state.current, ...distractors]);
    const variant = Math.floor(Math.random() * 3);
    $("round-number").textContent = String(state.rounds).padStart(2, "0");
    $("portrait-stage").innerHTML = state.current.portrait(variant, false);
    $("portrait-stage").dataset.phase = "1";
    $("phase-label").textContent = "LES PREMIERS TRAITS";
    $("score-display").textContent = `${String(state.score).padStart(4, "0")} PTS`;
    $("combo-display").innerHTML = `SÉRIE <strong>×${state.combo}</strong>`;
    $("hint-display").textContent = "BONNE RÉPONSE : +300 PTS";
    $("feedback").textContent = "";
    $("feedback").classList.remove("error");
    renderLives("lives");
    renderTraitAnswers();
    roundStartedAt = performance.now();
    updateTraitTimer(roundStartedAt);
  }

  function updateTraitTimer(now) {
    if (answerLocked || !state || state.mode !== MODE_TRAIT) return;
    const elapsed = (now - roundStartedAt) / 1000;
    const remaining = Math.max(0, ROUND_SECONDS - elapsed);
    const phase = elapsed < 4 ? 1 : elapsed < 9 ? 2 : 3;
    $("portrait-stage").dataset.phase = String(phase);
    $("phase-label").textContent = phase === 1 ? "LES PREMIERS TRAITS" : phase === 2 ? "LES TRAITS SE PRÉCISENT" : "PORTRAIT PRESQUE COMPLET";
    $("timer-label").textContent = phase === 1 ? "LE PORTRAIT SE DESSINE" : phase === 2 ? "ÇA TE DIT QUELQUE CHOSE ?" : "DERNIÈRE CHANCE !";
    $("time-left").textContent = `${remaining.toFixed(1)}s`;
    $("timer-fill").style.transform = `scaleX(${remaining / ROUND_SECONDS})`;
    $("timer-fill").classList.toggle("urgent", remaining <= 4);
    $("hint-display").textContent = `BONNE RÉPONSE : +${phase === 1 ? 300 : phase === 2 ? 200 : 100} PTS`;
    if (remaining <= 0) {
      failTraitRound(null, true);
      return;
    }
    timerFrame = window.requestAnimationFrame(updateTraitTimer);
  }

  function chooseTraitAnswer(member, button) {
    if (answerLocked) return;
    if (member.id === state.current.id) {
      answerLocked = true;
      window.cancelAnimationFrame(timerFrame);
      const elapsed = (performance.now() - roundStartedAt) / 1000;
      const base = elapsed < 4 ? 300 : elapsed < 9 ? 200 : 100;
      const points = base * state.combo;
      state.score += points;
      state.combo = Math.min(4, state.combo + 1);
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      button.classList.add("correct");
      $("feedback").textContent = `BIEN VU ! +${points} PTS${state.combo > 1 ? ` · SÉRIE ×${state.combo}` : ""}`;
      $("score-display").textContent = `${String(state.score).padStart(4, "0")} PTS`;
      $("combo-display").innerHTML = `SÉRIE <strong>×${state.combo}</strong>`;
      revealPortrait();
      vibrate(35);
      transitionTimeout = window.setTimeout(nextRound, 1300);
    } else {
      failTraitRound(button, false);
    }
  }

  function revealPortrait() {
    $("portrait-stage").dataset.phase = "3";
    $("phase-label").textContent = state.current.name;
    $("timer-label").textContent = "IDENTITÉ RÉVÉLÉE";
  }

  function failTraitRound(selectedButton, timeout) {
    if (answerLocked) return;
    answerLocked = true;
    window.cancelAnimationFrame(timerFrame);
    state.lives--;
    state.combo = 1;
    renderLives("lives");
    $("combo-display").innerHTML = "SÉRIE <strong>×1</strong>";
    $("portrait-stage").dataset.phase = "3";
    $("phase-label").textContent = state.current.name;
    $("timer-label").textContent = timeout ? "TEMPS ÉCOULÉ" : "MAUVAISE RÉPONSE";
    $("feedback").textContent = timeout ? `TROP TARD ! C'ÉTAIT ${state.current.name}` : `AÏE ! C'ÉTAIT ${state.current.name}`;
    $("feedback").classList.add("error");
    Array.from($("answers").children).forEach(button => {
      button.disabled = true;
      if (button.textContent === state.current.name) button.classList.add("correct");
    });
    if (selectedButton) selectedButton.classList.add("incorrect");
    vibrate([45, 50, 45]);
    transitionTimeout = window.setTimeout(nextRound, 1450);
  }

  function makeJeSuisClues(card) {
    const cap = Number(card.marketCapM);
    const formattedCap = cap >= 1000
      ? `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(cap / 1000)} milliards d'euros`
      : `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(cap)} millions d'euros`;
    const scoreClues = [];
    if (/^Q[1-4]$/.test(card.globalQuartile)) {
      scoreClues.push(`Je me situe dans le quartile ${card.globalQuartile} du score global.`);
    }
    if (Number.isFinite(card.esgNote) && card.esgNote > 7) {
      scoreClues.push("Ma note ESG est supérieure à 7.");
    }
    const scoreClue = scoreClues.length
      ? shuffle(scoreClues)[0]
      : `Le pays associé à ma société est ${card.country}.`;
    const axisClues = Array.isArray(card.q1Axes) ? card.q1Axes : [];
    const nextClue = axisClues.length
      ? `Je suis dans le quartile 1 sur l'axe « ${shuffle(axisClues)[0]} ».`
      : scoreClues.length
        ? `Le pays associé à ma société est ${card.country}.`
        : `Mon activité se rattache à « ${card.industry} ».`;
    return [
      `Je fais partie du secteur « ${card.sector} » en zone euro.`,
      scoreClue,
      nextClue,
      `Ma capitalisation boursière est d'environ ${formattedCap}.`,
      `Mon code de marché est « ${card.ticker} ».`
    ];
  }

  function nextJeSuisRound() {
    if (state.lives <= 0 || state.remaining.length === 0) {
      endGame();
      return;
    }
    answerLocked = false;
    state.current = state.remaining.pop();
    state.rounds++;
    state.current.clues = makeJeSuisClues(state.current);
    state.options = shuffle(clueCards.filter(card => card.id !== state.current.id)).slice(0, 3);
    state.options = shuffle([state.current, ...state.options]);
    state.clueIndex = 0;
    state.jeSuisPhase = "clues";
    $("je-suis-round-number").textContent = String(state.rounds).padStart(2, "0");
    $("je-suis-score").textContent = `${String(state.score).padStart(4, "0")} PTS`;
    $("je-suis-combo").innerHTML = `SÉRIE <strong>×${state.combo}</strong>`;
    $("je-suis-feedback").textContent = "BUZZE DÈS QUE TU AS UNE IDÉE";
    $("je-suis-feedback").className = "";
    $("je-suis-answers").replaceChildren();
    $("je-suis-answers").classList.add("hidden");
    $("je-suis-buzzer").classList.remove("hidden");
    $("je-suis-buzzer").disabled = false;
    renderLives("je-suis-lives");
    showJeSuisClue(0);
  }

  function showJeSuisClue(index) {
    window.clearTimeout(clueTimeout);
    window.cancelAnimationFrame(timerFrame);
    state.clueIndex = index;
    state.jeSuisPhase = "clues";
    state.jeSuisDeadline = performance.now() + CLUE_SECONDS * 1000;
    $("je-suis-clue").textContent = state.current.clues[index];
    $("je-suis-clue-points").textContent = `${500 - index * 100} PTS`;
    $("je-suis-clock-label").textContent = `INDICE ${index + 1} / 5`;
    $("je-suis-answer-points").textContent = `JUSQU'À +${500 - index * 100} PTS`;
    updateJeSuisTimer(performance.now());
    clueTimeout = window.setTimeout(() => {
      if (answerLocked) return;
      if (state.clueIndex < state.current.clues.length - 1) {
        showJeSuisClue(state.clueIndex + 1);
      } else {
        failJeSuisRound(null, true);
      }
    }, CLUE_SECONDS * 1000);
  }

  function updateJeSuisTimer(now) {
    if (answerLocked || !state || state.mode !== MODE_JE_SUIS) return;
    const duration = state.jeSuisPhase === "answer" ? BUZZ_SECONDS : CLUE_SECONDS;
    const remaining = Math.max(0, state.jeSuisDeadline - now);
    $("je-suis-time-left").textContent = `${(remaining / 1000).toFixed(1)}s`;
    $("je-suis-timer-fill").style.transform = `scaleX(${remaining / (duration * 1000)})`;
    $("je-suis-timer-fill").classList.toggle("urgent", state.jeSuisPhase === "answer" && remaining <= 2000);
    if (remaining > 0) timerFrame = window.requestAnimationFrame(updateJeSuisTimer);
  }

  function buzz() {
    if (answerLocked || !state || state.mode !== MODE_JE_SUIS || state.jeSuisPhase !== "clues") return;
    window.clearTimeout(clueTimeout);
    window.cancelAnimationFrame(timerFrame);
    state.jeSuisPhase = "answer";
    state.jeSuisDeadline = performance.now() + BUZZ_SECONDS * 1000;
    $("je-suis-clock-label").textContent = "TEMPS POUR RÉPONDRE";
    $("je-suis-buzzer").classList.add("hidden");
    $("je-suis-answers").classList.remove("hidden");
    $("je-suis-feedback").textContent = "CHOISIS TA RÉPONSE !";
    renderJeSuisAnswers();
    updateJeSuisTimer(performance.now());
    clueTimeout = window.setTimeout(() => failJeSuisRound(null, false), BUZZ_SECONDS * 1000);
    vibrate(35);
  }

  function renderJeSuisAnswers() {
    $("je-suis-answers").replaceChildren(...state.options.map(card => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-button";
      button.textContent = card.answer;
      button.addEventListener("click", () => chooseJeSuisAnswer(card, button));
      return button;
    }));
  }

  function chooseJeSuisAnswer(card, button) {
    if (answerLocked) return;
    if (card.id === state.current.id) {
      answerLocked = true;
      window.clearTimeout(clueTimeout);
      window.cancelAnimationFrame(timerFrame);
      const base = 500 - state.clueIndex * 100;
      const points = base * state.combo;
      state.score += points;
      state.combo = Math.min(4, state.combo + 1);
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      button.classList.add("correct");
      $("je-suis-clue").textContent = `Bien joué : ${state.current.answer}`;
      $("je-suis-feedback").textContent = `+${points} PTS · SÉRIE ×${state.combo}`;
      $("je-suis-feedback").className = "success";
      $("je-suis-score").textContent = `${String(state.score).padStart(4, "0")} PTS`;
      $("je-suis-combo").innerHTML = `SÉRIE <strong>×${state.combo}</strong>`;
      disableJeSuisAnswers();
      vibrate(35);
      transitionTimeout = window.setTimeout(nextJeSuisRound, 1300);
    } else {
      failJeSuisRound(button, false);
    }
  }

  function disableJeSuisAnswers() {
    Array.from($("je-suis-answers").children).forEach(button => {
      button.disabled = true;
      if (button.textContent === state.current.answer) button.classList.add("correct");
    });
  }

  function failJeSuisRound(selectedButton, noBuzz) {
    if (answerLocked) return;
    answerLocked = true;
    window.clearTimeout(clueTimeout);
    window.cancelAnimationFrame(timerFrame);
    state.jeSuisPhase = "locked";
    state.lives--;
    state.combo = 1;
    renderLives("je-suis-lives");
    $("je-suis-combo").innerHTML = "SÉRIE <strong>×1</strong>";
    $("je-suis-buzzer").disabled = true;
    $("je-suis-clue").textContent = `C'était ${state.current.answer}.`;
    $("je-suis-feedback").textContent = noBuzz ? "PAS DE BUZZER À TEMPS" : "MAUVAISE RÉPONSE OU TEMPS ÉCOULÉ";
    $("je-suis-feedback").className = "error";
    $("je-suis-clock-label").textContent = "RÉPONSE RÉVÉLÉE";
    if (!$("je-suis-answers").classList.contains("hidden")) {
      disableJeSuisAnswers();
      if (selectedButton) selectedButton.classList.add("incorrect");
    }
    vibrate([45, 50, 45]);
    transitionTimeout = window.setTimeout(nextJeSuisRound, 1450);
  }

  function maximaPriceDomain(points, expert) {
    const observed = expert ? points.slice(0, 10) : points;
    const prices = observed.map(point => point.price);
    const low = Math.min(...prices);
    const high = Math.max(...prices);
    const span = Math.max(high - low, observed[0].price * 0.005);
    const padding = expert
      ? Math.max(span * 1.4, observed[0].price * 0.15)
      : Math.max(span * 0.15, observed[0].price * 0.005);
    return { min: low - padding, max: high + padding };
  }

  function maximaPriceToY(price, domain) {
    return MAXIMA_PLOT.y1 - ((price - domain.min) / (domain.max - domain.min)) * (MAXIMA_PLOT.y1 - MAXIMA_PLOT.y0);
  }

  function maximaShotOrigin() {
    if (isMaximaDartboard(state.mode)) {
      return { x: MAXIMA_DARTBOARD.originX, y: MAXIMA_DARTBOARD.originY };
    }
    return {
      x: MAXIMA_PLOT.x0,
      y: maximaPriceToY(state.current.points[0].price, state.maximaDomain)
    };
  }

  function maximaDartboardTarget(number) {
    const numbers = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
    const index = numbers.indexOf(number);
    const angle = (-90 + index * 18) * Math.PI / 180;
    const radius = MAXIMA_DARTBOARD.radius * 0.7;
    return {
      x: MAXIMA_DARTBOARD.centerX + Math.cos(angle) * radius,
      y: MAXIMA_DARTBOARD.centerY + Math.sin(angle) * radius
    };
  }

  function maximaDartboardSectorPath(index, innerRadius, outerRadius) {
    const startAngle = (-99 + index * 18) * Math.PI / 180;
    const endAngle = (-81 + index * 18) * Math.PI / 180;
    const { centerX, centerY } = MAXIMA_DARTBOARD;
    const point = (radius, angle) => ({
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius
    });
    const outerStart = point(outerRadius, startAngle);
    const outerEnd = point(outerRadius, endAngle);
    const innerEnd = point(innerRadius, endAngle);
    const innerStart = point(innerRadius, startAngle);
    return `M${outerStart.x.toFixed(2)},${outerStart.y.toFixed(2)} A${outerRadius},${outerRadius} 0 0 1 ${outerEnd.x.toFixed(2)},${outerEnd.y.toFixed(2)} L${innerEnd.x.toFixed(2)},${innerEnd.y.toFixed(2)} A${innerRadius},${innerRadius} 0 0 0 ${innerStart.x.toFixed(2)},${innerStart.y.toFixed(2)} Z`;
  }

  function maximaShotTrajectory(pullPoint) {
    const origin = maximaShotOrigin();
    const dx = origin.x - pullPoint.x;
    const dy = origin.y - pullPoint.y;
    const pullDistance = Math.hypot(dx, dy);
    const maxLaunchSpeed = isMaximaDartboard(state.mode) ? MAXIMA_DARTBOARD_LAUNCH_SPEED : MAXIMA_LAUNCH_SPEED;
    const launchSpeed = Math.min(1, pullDistance / MAXIMA_PULL_DISTANCE) * maxLaunchSpeed;
    const velocityX = pullDistance === 0 ? 0 : dx / pullDistance * launchSpeed;
    const velocityY = pullDistance === 0 ? 0 : dy / pullDistance * launchSpeed;
    return Array.from({ length: MAXIMA_TRAJECTORY_SEGMENTS + 1 }, (_, index) => {
      const progress = index / MAXIMA_TRAJECTORY_SEGMENTS;
      const time = progress * MAXIMA_FLIGHT_DURATION;
      const y = origin.y + velocityY * time + 0.5 * MAXIMA_GRAVITY * time * time;
      const x = origin.x + velocityX * time;
      return {
        x,
        y,
        price: isMaximaDartboard(state.mode) ? null : maximaYToPrice(y, state.maximaDomain)
      };
    });
  }

  function maximaShotImpact(pullPoint) {
    const trajectory = maximaShotTrajectory(pullPoint);
    const lastPoint = trajectory[trajectory.length - 1];
    return {
      x: lastPoint.x,
      y: isMaximaDartboard(state.mode) ? lastPoint.y : maximaPriceToY(lastPoint.price, state.maximaDomain)
    };
  }

  function maximaYToPrice(y, domain) {
    return domain.min + ((MAXIMA_PLOT.y1 - y) / (MAXIMA_PLOT.y1 - MAXIMA_PLOT.y0)) * (domain.max - domain.min);
  }

  function maximaChartPoint(event) {
    const bounds = $("maxima-chart").getBoundingClientRect();
    const viewBoxHeight = isMaximaDartboard(state.mode) ? 360 : 240;
    return {
      x: (event.clientX - bounds.left) * 360 / bounds.width,
      y: (event.clientY - bounds.top) * viewBoxHeight / bounds.height
    };
  }

  function updateMaximaAim(point) {
    if (!state || !isMaximaMode(state.mode) || answerLocked) return;
    const origin = maximaShotOrigin();
    const pullX = Math.max(0, Math.min(360, point.x));
    const pullY = Math.max(0, Math.min(isMaximaDartboard(state.mode) ? 432 : 240, point.y));
    const dx = pullX - origin.x;
    const dy = pullY - origin.y;
    const pullDistance = Math.hypot(dx, dy);
    const scale = pullDistance > MAXIMA_PULL_DISTANCE ? MAXIMA_PULL_DISTANCE / pullDistance : 1;
    state.maximaPullPoint = {
      x: origin.x + dx * scale,
      y: origin.y + dy * scale
    };
    state.maximaHasDragged = true;
    const impact = maximaShotImpact(state.maximaPullPoint);
    if (!isMaximaDartboard(state.mode)) {
      $("maxima-aim-price").textContent = formatMaximaPrice(maximaYToPrice(impact.y, state.maximaDomain));
    }
    $("maxima-force-value").textContent = `${Math.round(Math.min(100, pullDistance / MAXIMA_PULL_DISTANCE * 100))}%`;
    if (isMaximaDartboard(state.mode)) {
      const target = state.maximaTargetPoint;
      const distance = Math.hypot(target.x - impact.x, target.y - impact.y);
      $("maxima-drag-hint").textContent = `ÉCART ESTIMÉ AU POINT VISÉ : ${formatMaximaDistance(distance)} · RELÂCHE POUR LANCER`;
    }
    renderMaximaChart();
  }

  function beginMaximaDrag(event) {
    if (answerLocked || !state || !isMaximaMode(state.mode) || !event.target.closest(".chart-dart-hit")) return;
    event.preventDefault();
    maximaPointerId = event.pointerId;
    state.maximaDragging = true;
    $("maxima-chart").setPointerCapture(event.pointerId);
    $("maxima-chart").focus();
  }

  function moveMaximaDrag(event) {
    if (maximaPointerId !== event.pointerId) return;
    event.preventDefault();
    const point = maximaChartPoint(event);
    const origin = maximaShotOrigin();
    if (Math.hypot(point.x - origin.x, point.y - origin.y) > 4) {
      updateMaximaAim(point);
    }
  }

  function finishMaximaDrag(event) {
    if (maximaPointerId !== event.pointerId) return;
    event.preventDefault();
    const point = maximaChartPoint(event);
    const origin = maximaShotOrigin();
    const moved = Math.hypot(point.x - origin.x, point.y - origin.y) > 4;
    if (moved) updateMaximaAim(point);
    maximaPointerId = null;
    state.maximaDragging = false;
    if (moved) launchMaximaDart();
  }

  function cancelMaximaDrag(event) {
    if (maximaPointerId !== event.pointerId) return;
    maximaPointerId = null;
    if (!state || !isMaximaMode(state.mode)) return;
    state.maximaDragging = false;
    state.maximaPullPoint = maximaShotOrigin();
    state.maximaHasDragged = false;
    $("maxima-aim-price").textContent = "—";
    $("maxima-force-value").textContent = "0%";
    $("maxima-drag-hint").textContent = isMaximaDartboard(state.mode)
      ? "TIRE VERS TOI · LE TRAIT MONTRE LA TRAJECTOIRE, LE CERCLE VERT L'IMPACT"
      : "TIRE L'ÉLASTIQUE EN ARRIÈRE, RÈGLE L'ANGLE, PUIS RELÂCHE";
    renderMaximaChart();
  }

  function handleMaximaKeydown(event) {
    if (!state || !isMaximaMode(state.mode) || answerLocked) return;
    const distance = event.shiftKey ? 16 : 6;
    const moves = {
      ArrowLeft: [-distance, 0],
      ArrowRight: [distance, 0],
      ArrowUp: [0, -distance],
      ArrowDown: [0, distance]
    };
    if (moves[event.key]) {
      event.preventDefault();
      const [x, y] = moves[event.key];
      updateMaximaAim({
        x: state.maximaPullPoint.x + x,
        y: state.maximaPullPoint.y + y
      });
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (state.maximaHasDragged) launchMaximaDart();
    } else if (event.key === "Escape" && state.maximaHasDragged) {
      event.preventDefault();
      state.maximaPullPoint = maximaShotOrigin();
      state.maximaHasDragged = false;
      $("maxima-aim-price").textContent = "—";
      $("maxima-force-value").textContent = "0%";
      $("maxima-drag-hint").textContent = isMaximaDartboard(state.mode)
        ? "TIRE VERS TOI · LE TRAIT MONTRE LA TRAJECTOIRE, LE CERCLE VERT L'IMPACT"
        : "TIRE L'ÉLASTIQUE EN ARRIÈRE, RÈGLE L'ANGLE, PUIS RELÂCHE";
      renderMaximaChart();
    }
  }

  function formatMaximaDate(dateText) {
    return `${dateText.slice(8, 10)}/${dateText.slice(5, 7)}/${dateText.slice(2, 4)}`;
  }

  function formatMaximaPrice(price) {
    return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price);
  }

  function formatMaximaDistance(distance) {
    return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(distance);
  }

  function renderMaximaThrowResults() {
    const results = state.maximaThrowResults;
    const list = $("maxima-throw-results");
    list.replaceChildren();
    if (results.length === 0) {
      const empty = document.createElement("li");
      empty.className = "maxima-throw-empty";
      empty.textContent = "Les distances et scores apparaîtront ici.";
      list.append(empty);
      return;
    }
    results.slice().reverse().forEach(result => {
      const row = document.createElement("li");
      const round = document.createElement("span");
      round.textContent = result.player
        ? `${result.player} · ${String(result.round).padStart(2, "0")}`
        : String(result.round).padStart(2, "0");
      const distance = document.createElement("span");
      distance.textContent = formatMaximaDistance(result.distance);
      const score = document.createElement("strong");
      score.textContent = `+${result.score} PTS`;
      row.append(round, distance, score);
      list.append(row);
    });
  }

  function remainingMaximaThrows() {
    return state.maximaPlayers
      ? state.maximaPlayers.reduce((total, player) => total + player.throwsRemaining, 0)
      : state.maximaThrowsRemaining;
  }

  function renderMaximaDuoScores() {
    const players = state.maximaPlayers;
    $("maxima-duo-scoreboard").classList.toggle("hidden", !players);
    $("maxima-player-turn").classList.toggle("hidden", !players);
    $("maxima-total-label").textContent = players ? "TOTAL DUO" : "SCORE TOTAL";
    if (!players) return;
    players.forEach((player, index) => {
      const playerNumber = index + 1;
      $(`maxima-duo-player${playerNumber}-name`).textContent = player.name;
      $(`maxima-duo-player${playerNumber}-score`).textContent = String(player.score);
      $(`maxima-duo-player${playerNumber}-throws`).textContent = String(player.throwsRemaining);
    });
    const currentPlayer = players[state.maximaPlayerIndex];
    $("maxima-player-turn").textContent = `À ${currentPlayer.name} DE JOUER`;
  }

  function nextMaximaRound() {
    if (remainingMaximaThrows() <= 0 || state.remaining.length === 0) {
      endGame();
      return;
    }
    if (state.maximaPlayers) {
      const previousIndex = state.maximaPlayerIndex;
      if (previousIndex < 0) {
        state.maximaPlayerIndex = 0;
      } else {
        const nextIndex = (previousIndex + 1) % state.maximaPlayers.length;
        state.maximaPlayerIndex = state.maximaPlayers[nextIndex].throwsRemaining > 0
          ? nextIndex
          : previousIndex;
      }
    }
    answerLocked = false;
    state.current = state.remaining.pop();
    state.rounds++;
    const expert = isMaximaExpert(state.mode);
    state.maximaRevealed = !expert;
    state.maximaImpact = null;
    state.maximaCurrentResult = null;
    state.maximaFlightPath = null;
    state.maximaFlightProgress = 0;
    state.maximaDragging = false;
    state.maximaHasDragged = false;
    state.maximaTargetNumber = null;
    state.maximaTargetPerformance = null;
    state.maximaTargetPoint = null;
    if (isMaximaDartboard(state.mode)) {
      const startPrice = state.current.points[0].price;
      const endPrice = state.current.points[state.current.points.length - 1].price;
      state.maximaTargetPerformance = (endPrice / startPrice - 1) * 100;
      state.maximaTargetNumber = Math.max(1, Math.min(20, Math.round(state.maximaTargetPerformance)));
      state.maximaTargetPoint = maximaDartboardTarget(state.maximaTargetNumber);
      state.maximaDomain = null;
    } else {
      state.maximaDomain = maximaPriceDomain(state.current.points, expert);
    }
    state.maximaPullPoint = maximaShotOrigin();
    $("maxima-round-number").textContent = String(state.rounds).padStart(2, "0");
    $("maxima-throws").textContent = String(remainingMaximaThrows()).padStart(2, "0");
    $("maxima-mode-label").textContent = isMaximaDuo(state.mode)
      ? "MAXIMA · DUO"
      : isMaximaDartboard(state.mode) ? "MAXIMA · CIBLE" : "MAXIMA · EXPERT";
    $("maxima-date-label").textContent = `${formatMaximaDate(state.current.startDate)} → ${formatMaximaDate(state.current.endDate)}`;
    $("maxima-feedback").textContent = isMaximaDartboard(state.mode)
      ? `Rendement sur un mois : ${formatMaximaDistance(state.maximaTargetPerformance)} % · vise le ${state.maximaTargetNumber}.`
      : "10 séances pointillées : règle l'angle et la force pour estimer le cours final.";
    $("maxima-feedback").className = "maxima-feedback";
    $("maxima-score").textContent = `${String(state.score).padStart(4, "0")} PTS`;
    const currentPlayer = state.maximaPlayers && state.maximaPlayerIndex >= 0
      ? state.maximaPlayers[state.maximaPlayerIndex]
      : null;
    $("maxima-combo").innerHTML = `SÉRIE <strong>×${currentPlayer ? currentPlayer.combo : state.combo}</strong>`;
    renderMaximaDuoScores();
    $("maxima-chart").setAttribute("viewBox", isMaximaDartboard(state.mode) ? "0 0 360 360" : "0 0 360 240");
    $("maxima-chart").setAttribute("aria-label", isMaximaDartboard(state.mode)
      ? "Vue en perspective : la fléchette part de toi au premier plan vers la cible au fond. Tire vers toi pour régler la portée et l'angle; le trait montre la trajectoire, le cercle vert l'impact estimé."
      : "Fléchette fixe : tire-la en arrière comme un élastique, puis relâche pour tirer. Les flèches du clavier ajustent l'élastique, Entrée lance.");
    $("maxima-chart-caption").textContent = isMaximaDartboard(state.mode) ? "CIBLE À VISER" : "10 SÉANCES POINTILLÉES · POINT FINAL MASQUÉ";
    $("maxima-target-legend").textContent = isMaximaDartboard(state.mode) ? `SECTEUR ${state.maximaTargetNumber}` : "CIBLE MASQUÉE";
    $("maxima-aim-label").textContent = isMaximaDartboard(state.mode) ? "PERFORMANCE VISÉE" : "PRIX VISÉ";
    $("maxima-force-label").textContent = isMaximaDartboard(state.mode) ? "PORTÉE" : "FORCE";
    $("maxima-drag-hint").textContent = isMaximaDartboard(state.mode)
      ? "TIRE VERS TOI · LE TRAIT MONTRE LA TRAJECTOIRE, LE CERCLE VERT L'IMPACT"
      : "TIRE L'ÉLASTIQUE EN ARRIÈRE, RÈGLE L'ANGLE, PUIS RELÂCHE";
    $("maxima-aim-price").textContent = isMaximaDartboard(state.mode)
      ? `${state.maximaTargetNumber} · ${formatMaximaDistance(state.maximaTargetPerformance)} %`
      : "—";
    $("maxima-force-value").textContent = "0%";
    renderMaximaChart();
  }

  function maximaTrajectoryPoint(point, domain) {
    return {
      x: point.x,
      y: isMaximaDartboard(state.mode) ? point.y : maximaPriceToY(point.price, domain)
    };
  }

  function renderMaximaDartboard() {
    const origin = maximaShotOrigin();
    const targetNumber = state.maximaTargetNumber;
    const targetIndex = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5].indexOf(targetNumber);
    const storedTrajectory = state.maximaFlightPath || maximaShotTrajectory(state.maximaPullPoint);
    const trajectory = storedTrajectory.map(point => maximaTrajectoryPoint(point, state.maximaDomain));
    const flightProgress = answerLocked ? Math.max(0, Math.min(1, state.maximaFlightProgress)) : 0;
    const samplePosition = flightProgress * (trajectory.length - 1);
    const sampleIndex = Math.min(trajectory.length - 2, Math.floor(samplePosition));
    const segmentProgress = samplePosition - sampleIndex;
    const segmentStart = trajectory[sampleIndex];
    const segmentEnd = trajectory[sampleIndex + 1];
    const dartX = answerLocked ? segmentStart.x + (segmentEnd.x - segmentStart.x) * segmentProgress : origin.x;
    const dartY = answerLocked ? segmentStart.y + (segmentEnd.y - segmentStart.y) * segmentProgress : origin.y;
    const dartAngle = state.maximaHasDragged || answerLocked
      ? Math.atan2(segmentEnd.y - segmentStart.y, segmentEnd.x - segmentStart.x) * 180 / Math.PI
      : -90;
    const dartScale = answerLocked ? 1.55 - flightProgress * 1.05 : 1.55;
    const flightPath = trajectory.map((point, index) =>
      `${index === 0 ? "M" : "L"}${point.x.toFixed(2)},${point.y.toFixed(2)}`
    ).join(" ");
    const sectors = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
    const boardRadius = MAXIMA_DARTBOARD.radius;
    const sectorMarkup = sectors.map((number, index) => {
      const alternate = index % 2 === 0;
      const centerAngle = (-90 + index * 18) * Math.PI / 180;
      const labelX = MAXIMA_DARTBOARD.centerX + Math.cos(centerAngle) * boardRadius * 1.14;
      const labelY = MAXIMA_DARTBOARD.centerY + Math.sin(centerAngle) * boardRadius * 1.14 + 3;
      return `<path class="dartboard-wedge ${alternate ? "dark" : "light"}" d="${maximaDartboardSectorPath(index, boardRadius * 0.07, boardRadius)}"></path><path class="dartboard-double ${alternate ? "red" : "green"}" d="${maximaDartboardSectorPath(index, boardRadius * 0.90, boardRadius)}"></path><path class="dartboard-triple ${alternate ? "green" : "red"}" d="${maximaDartboardSectorPath(index, boardRadius * 0.545, boardRadius * 0.636)}"></path><text class="dartboard-number${index === targetIndex ? " target" : ""}" x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle">${number}</text>`;
    }).join("");
    const target = state.maximaTargetPoint;
    const estimatedImpact = trajectory[trajectory.length - 1];
    const predictedDistance = Math.hypot(target.x - estimatedImpact.x, target.y - estimatedImpact.y);
    const lowerBoardEdge = MAXIMA_DARTBOARD.centerY + boardRadius;
    const depthLines = [0.35, 0.68, 0.92].map(depth => {
      const y = lowerBoardEdge + (origin.y - lowerBoardEdge) * depth;
      const halfWidth = boardRadius + (156 - boardRadius) * depth;
      return `<line class="dartboard-depth-line" x1="${MAXIMA_DARTBOARD.centerX - halfWidth}" y1="${y.toFixed(1)}" x2="${MAXIMA_DARTBOARD.centerX + halfWidth}" y2="${y.toFixed(1)}"></line>`;
    }).join("");
    const lane = `<path class="dartboard-depth-lane" d="M${MAXIMA_DARTBOARD.centerX - boardRadius},${lowerBoardEdge} L24,350 L336,350 L${MAXIMA_DARTBOARD.centerX + boardRadius},${lowerBoardEdge} Z"></path><path class="dartboard-depth-rail" d="M${MAXIMA_DARTBOARD.centerX - boardRadius},${lowerBoardEdge} L24,350 M${MAXIMA_DARTBOARD.centerX + boardRadius},${lowerBoardEdge} L336,350"></path>${depthLines}<text class="dartboard-depth-label" x="180" y="324" text-anchor="middle">TOI · LIGNE DE LANCER</text>`;
    const previewPath = state.maximaHasDragged && !answerLocked
      ? `<path class="chart-aim-path" d="${flightPath}"><title>Trajectoire estimée vers la cible</title></path><circle class="chart-predicted-impact" cx="${estimatedImpact.x.toFixed(2)}" cy="${estimatedImpact.y.toFixed(2)}" r="6"><title>Point d'impact estimé · écart ${formatMaximaDistance(predictedDistance)}</title></circle>`
      : "";
    $("maxima-chart").setAttribute("viewBox", "0 0 360 360");
    $("maxima-chart-caption").textContent = `CIBLE · N° ${targetNumber}`;
    $("maxima-target-legend").textContent = `RENDEMENT ${state.maximaTargetPerformance >= 0 ? "+" : ""}${formatMaximaDistance(state.maximaTargetPerformance)} %`;
    $("maxima-chart").innerHTML = `
      ${lane}
      <circle class="dartboard-back" cx="${MAXIMA_DARTBOARD.centerX}" cy="${MAXIMA_DARTBOARD.centerY}" r="${boardRadius + 24}"></circle>
      ${sectorMarkup}
      <circle class="dartboard-double-wire" cx="${MAXIMA_DARTBOARD.centerX}" cy="${MAXIMA_DARTBOARD.centerY}" r="${boardRadius * 0.90}"></circle>
      <circle class="dartboard-triple-wire" cx="${MAXIMA_DARTBOARD.centerX}" cy="${MAXIMA_DARTBOARD.centerY}" r="${boardRadius * 0.636}"></circle>
      <circle class="dartboard-inner-wire" cx="${MAXIMA_DARTBOARD.centerX}" cy="${MAXIMA_DARTBOARD.centerY}" r="${boardRadius * 0.545}"></circle>
      <circle class="dartboard-bull-outer" cx="${MAXIMA_DARTBOARD.centerX}" cy="${MAXIMA_DARTBOARD.centerY}" r="${boardRadius * 0.136}"></circle>
      <circle class="dartboard-bull-inner" cx="${MAXIMA_DARTBOARD.centerX}" cy="${MAXIMA_DARTBOARD.centerY}" r="${boardRadius * 0.061}"></circle>
      <path class="dartboard-target-wedge" d="${maximaDartboardSectorPath(targetIndex, boardRadius * 0.07, boardRadius)}"></path>
      <circle class="dartboard-target-point" cx="${target.x}" cy="${target.y}" r="5"></circle>
      ${previewPath}
      ${answerLocked && state.maximaImpact ? `<path class="chart-flight-path" pathLength="1" d="${flightPath}"><title>Trajectoire réelle de la fléchette</title></path>` : ""}
      ${state.maximaHasDragged && !answerLocked ? `<line class="chart-elastic" x1="${origin.x}" y1="${origin.y}" x2="${state.maximaPullPoint.x}" y2="${state.maximaPullPoint.y}"></line><circle class="chart-pull-pouch" cx="${state.maximaPullPoint.x}" cy="${state.maximaPullPoint.y}" r="4"></circle>` : ""}
      <g class="chart-dart" transform="translate(${dartX} ${dartY}) rotate(${dartAngle}) scale(${dartScale})">
        <path class="chart-dart-shaft" d="M-16 0 H3"></path>
        <path class="chart-dart-head" d="M0 -4 L8 0 L0 4 Z"></path>
      </g>
      ${!answerLocked ? `<circle class="chart-dart-hit" cx="${origin.x}" cy="${origin.y}" r="30"><title>Tirer la fléchette et viser le secteur ${targetNumber}</title></circle>` : ""}`;
  }

  function renderMaximaChart() {
    if (!state || !isMaximaMode(state.mode) || !state.current) return;
    if (isMaximaDartboard(state.mode)) {
      renderMaximaDartboard();
      return;
    }
    const points = state.current.points;
    const expert = isMaximaExpert(state.mode);
    const revealed = state.maximaRevealed;
    const visiblePoints = expert && !revealed ? points.slice(0, 10) : points;
    const domain = state.maximaDomain;
    const xForIndex = index => MAXIMA_PLOT.x0 + (index / (points.length - 1)) * (MAXIMA_PLOT.x1 - MAXIMA_PLOT.x0);
    const path = visiblePoints.map((point, index) =>
      `${index === 0 ? "M" : "L"}${xForIndex(index).toFixed(2)},${maximaPriceToY(point.price, domain).toFixed(2)}`
    ).join(" ");
    const ticks = [0, 1, 2, 3].map(index => {
      const y = MAXIMA_PLOT.y0 + index * ((MAXIMA_PLOT.y1 - MAXIMA_PLOT.y0) / 3);
      const price = domain.max - index * ((domain.max - domain.min) / 3);
      return `<line class="chart-grid" x1="${MAXIMA_PLOT.x0}" y1="${y}" x2="${MAXIMA_PLOT.x1}" y2="${y}"></line><text x="3" y="${y + 3}">${formatMaximaPrice(price)}</text>`;
    }).join("");
    const middleIndex = Math.min(9, points.length - 1);
    const xLabels = [
      { x: MAXIMA_PLOT.x0, text: formatMaximaDate(points[0].date), anchor: "start" },
      { x: xForIndex(middleIndex), text: "+10 SÉANCES", anchor: "middle" },
      { x: MAXIMA_PLOT.x1, text: formatMaximaDate(points[points.length - 1].date), anchor: "end" }
    ].map(label => `<text x="${label.x}" y="222" text-anchor="${label.anchor}">${label.text}</text>`).join("");
    const target = points[points.length - 1];
    const targetY = maximaPriceToY(target.price, domain);
    const showTarget = !expert || revealed;
    const origin = maximaShotOrigin();
    const pullPoint = state.maximaPullPoint;
    const storedTrajectory = state.maximaFlightPath || maximaShotTrajectory(pullPoint);
    const trajectory = storedTrajectory.map(point => maximaTrajectoryPoint(point, domain));
    const flightProgress = answerLocked ? Math.max(0, Math.min(1, state.maximaFlightProgress)) : 0;
    const samplePosition = flightProgress * (trajectory.length - 1);
    const sampleIndex = Math.min(trajectory.length - 2, Math.floor(samplePosition));
    const segmentProgress = samplePosition - sampleIndex;
    const segmentStart = trajectory[sampleIndex];
    const segmentEnd = trajectory[sampleIndex + 1];
    const dartAngle = state.maximaHasDragged || answerLocked
      ? Math.atan2(segmentEnd.y - segmentStart.y, segmentEnd.x - segmentStart.x) * 180 / Math.PI
      : 0;
    const dartX = answerLocked
      ? segmentStart.x + (segmentEnd.x - segmentStart.x) * segmentProgress
      : origin.x;
    const dartY = answerLocked
      ? segmentStart.y + (segmentEnd.y - segmentStart.y) * segmentProgress
      : origin.y;
    const flightPath = trajectory.map((point, index) =>
      `${index === 0 ? "M" : "L"}${point.x.toFixed(2)},${point.y.toFixed(2)}`
    ).join(" ");
    const modeCaption = answerLocked
      ? expert ? "TIR ET TRAJECTOIRE RÉVÉLÉS" : "TRAJET DU TIR · CIBLE FINALE"
      : expert ? "10 SÉANCES POINTILLÉES · POINT FINAL MASQUÉ" : "TRAJET COMPLET · CIBLE FINALE";
    $("maxima-chart-caption").textContent = modeCaption;
    $("maxima-target-legend").textContent = showTarget ? "CIBLE" : "CIBLE MASQUÉE";
    $("maxima-chart").innerHTML = `
      ${ticks}
      <line class="chart-axis" x1="${MAXIMA_PLOT.x0}" y1="${MAXIMA_PLOT.y1}" x2="${MAXIMA_PLOT.x1}" y2="${MAXIMA_PLOT.y1}"></line>
      <line class="chart-axis" x1="${MAXIMA_PLOT.x0}" y1="${MAXIMA_PLOT.y0}" x2="${MAXIMA_PLOT.x0}" y2="${MAXIMA_PLOT.y1}"></line>
      <path class="chart-course${expert && !revealed ? " expert" : ""}" d="${path}"></path>
      ${answerLocked && state.maximaImpact ? `<path class="chart-flight-path" pathLength="1" d="${flightPath}"><title>Trajectoire réelle de la fléchette</title></path>` : ""}
      <circle class="chart-start" cx="${xForIndex(0)}" cy="${maximaPriceToY(points[0].price, domain)}" r="3.5"></circle>
      ${showTarget ? `<circle class="chart-target-ring" cx="${MAXIMA_PLOT.x1}" cy="${targetY}" r="9"></circle><circle class="chart-target-core" cx="${MAXIMA_PLOT.x1}" cy="${targetY}" r="3"></circle>` : ""}
      ${state.maximaHasDragged && !answerLocked ? `<line class="chart-elastic" x1="${origin.x}" y1="${origin.y}" x2="${pullPoint.x}" y2="${pullPoint.y}"></line><circle class="chart-pull-pouch" cx="${pullPoint.x}" cy="${pullPoint.y}" r="4"></circle>` : ""}
      <g class="chart-dart" transform="translate(${dartX} ${dartY}) rotate(${dartAngle})">
        <path class="chart-dart-shaft" d="M-16 0 H3"></path>
        <path class="chart-dart-head" d="M0 -4 L8 0 L0 4 Z"></path>
      </g>
      ${!answerLocked ? `<circle class="chart-dart-hit" cx="${origin.x}" cy="${origin.y}" r="30"><title>Tirer l'élastique vers l'arrière depuis le cours de départ</title></circle>` : ""}
      ${xLabels}`;
  }

  function updateMaximaDartPosition(progress) {
    const dart = $("maxima-chart").querySelector(".chart-dart");
    if (!dart || !state || !state.maximaFlightPath) return;
    const domain = state.maximaDomain;
    const trajectory = state.maximaFlightPath.map(point => maximaTrajectoryPoint(point, domain));
    const samplePosition = progress * (trajectory.length - 1);
    const sampleIndex = Math.min(trajectory.length - 2, Math.floor(samplePosition));
    const segmentProgress = samplePosition - sampleIndex;
    const segmentStart = trajectory[sampleIndex];
    const segmentEnd = trajectory[sampleIndex + 1];
    const x = segmentStart.x + (segmentEnd.x - segmentStart.x) * segmentProgress;
    const y = segmentStart.y + (segmentEnd.y - segmentStart.y) * segmentProgress;
    const angle = Math.atan2(segmentEnd.y - segmentStart.y, segmentEnd.x - segmentStart.x) * 180 / Math.PI;
    const scale = isMaximaDartboard(state.mode) ? 1.55 - progress * 1.05 : 1;
    dart.setAttribute("transform", `translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
  }

  function animateMaximaDart() {
    const startedAt = performance.now();
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : MAXIMA_FLIGHT_DURATION * 1000;
    function animate(timestamp) {
      if (!state || !isMaximaMode(state.mode) || !answerLocked) {
        maximaFlightFrame = 0;
        return;
      }
      const linearProgress = duration === 0 ? 1 : Math.max(0, Math.min(1, (timestamp - startedAt) / duration));
      state.maximaFlightProgress = linearProgress;
      updateMaximaDartPosition(state.maximaFlightProgress);
      if (linearProgress < 1) {
        maximaFlightFrame = window.requestAnimationFrame(animate);
      } else {
        maximaFlightFrame = 0;
        showMaximaResultDialog();
      }
    }
    maximaFlightFrame = window.requestAnimationFrame(animate);
  }

  function launchMaximaDart() {
    if (answerLocked || !state || !isMaximaMode(state.mode) || !state.maximaHasDragged) return;
    answerLocked = true;
    state.maximaFlightProgress = 0;
    const points = state.current.points;
    const target = points[points.length - 1];
    const scoreDomain = state.maximaDomain;
    const trajectory = maximaShotTrajectory(state.maximaPullPoint);
    state.maximaFlightPath = trajectory;
    const finalTrajectoryPoint = trajectory[trajectory.length - 1];
    const flight = {
      x: finalTrajectoryPoint.x,
      y: isMaximaDartboard(state.mode)
        ? finalTrajectoryPoint.y
        : maximaPriceToY(finalTrajectoryPoint.price, scoreDomain)
    };
    const targetPoint = isMaximaDartboard(state.mode)
      ? state.maximaTargetPoint
      : { x: MAXIMA_PLOT.x1, y: maximaPriceToY(target.price, scoreDomain) };
    const distanceX = targetPoint.x - flight.x;
    const distanceY = targetPoint.y - flight.y;
    const distanceSquared = distanceX * distanceX + distanceY * distanceY;
    const distance = Math.sqrt(distanceSquared);
    const scoreDistance = isMaximaDartboard(state.mode) ? MAXIMA_DARTBOARD_SCORE_DISTANCE : MAXIMA_SCORE_DISTANCE;
    const baseScore = Math.max(0, Math.round(1000 * (1 - distance / scoreDistance)));
    const earnsBonusThrow = distanceSquared <= MAXIMA_BONUS_THROW_DISTANCE * MAXIMA_BONUS_THROW_DISTANCE;
    const currentPlayer = state.maximaPlayers
      ? state.maximaPlayers[state.maximaPlayerIndex]
      : null;
    const combo = currentPlayer ? currentPlayer.combo : state.combo;
    const pointsEarned = baseScore * combo;
    if (currentPlayer) {
      currentPlayer.throwsRemaining--;
      if (earnsBonusThrow) currentPlayer.throwsRemaining++;
    } else {
      state.maximaThrowsRemaining--;
      if (earnsBonusThrow) state.maximaThrowsRemaining++;
    }
    const throwsRemaining = remainingMaximaThrows();
    state.maximaThrowResults.push({
      round: state.rounds,
      distance,
      score: pointsEarned,
      player: currentPlayer ? currentPlayer.name : ""
    });
    $("maxima-throws").textContent = String(throwsRemaining).padStart(2, "0");
    renderMaximaThrowResults();
    state.maximaImpact = isMaximaDartboard(state.mode)
      ? { x: flight.x, y: flight.y }
      : { x: flight.x, price: finalTrajectoryPoint.price };
    state.maximaCurrentResult = {
      distance,
      points: pointsEarned,
      bonusThrow: earnsBonusThrow,
      playerName: currentPlayer ? currentPlayer.name : "",
      playerTotal: currentPlayer ? currentPlayer.score + pointsEarned : null,
      total: state.score + pointsEarned,
      throwsRemaining
    };
    state.maximaRevealed = true;
    if (isMaximaExpert(state.mode)) state.maximaDomain = maximaPriceDomain(points, false);
    if (baseScore > 0) {
      state.score += pointsEarned;
      if (currentPlayer) {
        currentPlayer.score += pointsEarned;
        currentPlayer.combo = Math.min(4, currentPlayer.combo + 1);
        currentPlayer.bestCombo = Math.max(currentPlayer.bestCombo, currentPlayer.combo);
        state.bestCombo = Math.max(state.bestCombo, currentPlayer.bestCombo);
      } else {
        state.combo = Math.min(4, state.combo + 1);
        state.bestCombo = Math.max(state.bestCombo, state.combo);
      }
      $("maxima-feedback").textContent = isMaximaDartboard(state.mode)
        ? `Rendement ${formatMaximaDistance(state.maximaTargetPerformance)} % · secteur ${state.maximaTargetNumber} · +${pointsEarned} PTS${earnsBonusThrow ? " · +1 LANCER" : ""}`
        : `À ${formatMaximaPrice(target.price)} · écart ${formatMaximaDistance(distance)} · +${pointsEarned} PTS${earnsBonusThrow ? " · +1 LANCER" : ""}`;
      $("maxima-feedback").className = "maxima-feedback success";
      $("maxima-score").textContent = `${String(state.score).padStart(4, "0")} PTS`;
      vibrate(35);
    } else {
      if (currentPlayer) currentPlayer.combo = 1;
      else state.combo = 1;
      $("maxima-feedback").textContent = isMaximaDartboard(state.mode)
        ? `Secteur ${state.maximaTargetNumber} · écart ${formatMaximaDistance(distance)} · 0 PTS`
        : `Écart ${formatMaximaDistance(distance)} · 0 PTS · Cible ${formatMaximaPrice(target.price)}`;
      $("maxima-feedback").className = "maxima-feedback error";
      vibrate(35);
    }
    $("maxima-combo").innerHTML = `SÉRIE <strong>×${currentPlayer ? currentPlayer.combo : state.combo}</strong>`;
    $("maxima-score").textContent = `${String(state.score).padStart(4, "0")} PTS`;
    renderMaximaDuoScores();
    renderMaximaChart();
    animateMaximaDart();
  }

  function showMaximaResultDialog() {
    if (!state || !state.maximaCurrentResult) return;
    const result = state.maximaCurrentResult;
    $("maxima-result-title").textContent = `${result.playerName ? `${result.playerName} · ` : ""}LANCER ${String(state.rounds).padStart(2, "0")}`;
    $("maxima-result-distance").textContent = formatMaximaDistance(result.distance);
    $("maxima-result-score").textContent = `+${result.points} PTS`;
    $("maxima-result-total").textContent = `${String(result.total).padStart(4, "0")} PTS`;
    $("maxima-result-total-label").textContent = state.maximaPlayers ? "TOTAL DUO" : "SCORE TOTAL";
    $("maxima-result-player-total-wrap").classList.toggle("hidden", !state.maximaPlayers);
    if (state.maximaPlayers) {
      $("maxima-result-player-total").textContent = `${String(result.playerTotal).padStart(4, "0")} PTS`;
    }
    $("maxima-result-bonus").textContent = result.bonusThrow
      ? "LANCER BONUS GAGNÉ"
      : "PAS DE LANCER BONUS";
    $("maxima-result-throws").textContent = String(result.throwsRemaining).padStart(2, "0");
    $("maxima-result-continue").textContent = result.throwsRemaining > 0
      ? "LANCER SUIVANT"
      : "VOIR LE SCORE FINAL";
    const dialog = $("maxima-result-dialog");
    if (!dialog.open) dialog.showModal();
  }

  function continueMaximaRound() {
    const dialog = $("maxima-result-dialog");
    if (dialog.open) dialog.close();
    nextMaximaRound();
  }

  function endGame() {
    if (!state || state.finished) return;
    state.finished = true;
    const finishedState = state;
    stopTimers();
    const board = boardFor(state.mode);
    const gameOver = state.lives === 0;
    const isRecord = state.score > board.best;
    board.best = Math.max(board.best, state.score);
    board.bestCombo = Math.max(board.bestCombo, state.bestCombo);
    if (state.score > 0) {
      board.top10.push({ name: state.playerName, score: state.score, playedAt: Date.now() });
      board.top10.sort((first, second) =>
        second.score - first.score || first.playedAt - second.playedAt
      );
      board.top10 = board.top10.slice(0, 10);
    }
    saveStorage();
    updateHomeScores();
    updateTopBest(state.mode);
    $("end-title").textContent = gameOver
      ? "Game over."
      : state.mode === MODE_JE_SUIS ? "Bien joué, champion·ne !" : "Belle série !";
    $("end-message").textContent = gameOver
      ? "Tes trois vies sont épuisées. Prêt·e pour la revanche ?"
      : state.mode === MODE_JE_SUIS
        ? `Les ${clueCards.length} fiches sont passées. On rejoue ?`
        : "Toute l'équipe est passée. On relance une partie ?";
    $("final-score").textContent = String(state.score).padStart(4, "0");
    const recordSummary = isRecord
      ? "NOUVEAU HIGH SCORE !"
      : `HIGH SCORE : ${String(board.best).padStart(4, "0")} PTS`;
    $("record-message").textContent = state.score > 0
      ? `${recordSummary} · SYNCHRONISATION EN COURS…`
      : recordSummary;
    if (state.score > 0) {
      submitGlobalScore(state.mode, { name: state.playerName, score: state.score })
        .then(() => {
          if (state !== finishedState || screens.end.classList.contains("hidden")) return;
          $("record-message").textContent = `${recordSummary} · ENREGISTRÉ EN LIGNE`;
        })
        .catch(error => {
          console.error("Impossible d'enregistrer le score dans Supabase.", error);
          if (state !== finishedState || screens.end.classList.contains("hidden")) return;
          $("record-message").textContent = `${recordSummary} · CONSERVÉ EN LOCAL UNIQUEMENT`;
        });
    }
    $("final-rounds").textContent = String(state.rounds);
    $("final-rounds-label").textContent = state.mode === MODE_JE_SUIS ? "FICHES VUES" : "PORTRAITS VUS";
    $("final-combo").textContent = `×${state.bestCombo}`;
    $("replay-button").querySelector("span").textContent = {
      [MODE_TRAIT]: "REJOUER TRAIT POUR TRAIT",
      [MODE_JE_SUIS]: "REJOUER AU JE SUIS"
    }[state.mode];
    showScreen("end");
  }

  function renderLeaderboardEntries(list, entries, emptyMessage) {
    list.replaceChildren();
    if (entries.length === 0) {
      const empty = document.createElement("li");
      empty.className = "leaderboard-empty";
      empty.textContent = emptyMessage;
      list.append(empty);
      return;
    }
    entries.forEach(entry => {
      const item = document.createElement("li");
      const player = document.createElement("span");
      player.className = "leaderboard-player";
      player.textContent = entry.name;
      const score = document.createElement("span");
      score.className = "leaderboard-score";
      score.textContent = `${String(entry.score).padStart(4, "0")} PTS`;
      item.append(player, score);
      list.append(item);
    });
  }

  async function showLeaderboard(mode) {
    activeLeaderboardMode = mode;
    const board = boardFor(mode);
    const tabs = [
      [MODE_TRAIT, "leaderboard-trait-tab"],
      [MODE_JE_SUIS, "leaderboard-jesuis-tab"]
    ];
    tabs.forEach(([tabMode, id]) => $(id).classList.toggle("active", tabMode === mode));
    const list = $("leaderboard-list");
    list.replaceChildren();
    const loading = document.createElement("li");
    loading.className = "leaderboard-empty";
    loading.textContent = "Chargement du classement en ligne…";
    list.append(loading);
    $("leaderboard-best").textContent = "----";
    showScreen("leaderboard");
    try {
      const entries = await fetchGlobalScores(mode);
      if (activeLeaderboardMode !== mode) return;
      $("leaderboard-best").textContent = String(entries[0] ? entries[0].score : 0).padStart(4, "0");
      renderLeaderboardEntries(list, entries, "Pas encore de score en ligne pour ce jeu.");
    } catch (error) {
      console.error("Impossible de charger le classement global.", error);
      if (activeLeaderboardMode !== mode) return;
      $("leaderboard-best").textContent = String(board.best).padStart(4, "0");
      renderLeaderboardEntries(list, board.top10, "Aucun score local disponible.");
      const status = document.createElement("li");
      status.className = "leaderboard-empty";
      status.textContent = "Classement en ligne indisponible : affichage des scores locaux.";
      list.prepend(status);
    }
  }

  function showGallery() {
    const gallery = $("portrait-gallery");
    gallery.replaceChildren(...members.map(member => {
      const card = document.createElement("article");
      card.className = "gallery-card";
      const title = document.createElement("h3");
      title.textContent = member.name;
      const variants = document.createElement("div");
      variants.className = "gallery-variants";
      for (let index = 0; index < 3; index++) {
        const frame = document.createElement("a");
        frame.className = "gallery-variant";
        const markup = member.portrait(index, false);
        const filename = member.name.toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        frame.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
        frame.download = `${filename}-${index + 1}.svg`;
        frame.setAttribute("aria-label", `Télécharger ${member.name}, variation ${index + 1} en SVG`);
        frame.title = `Télécharger la variation ${index + 1} en SVG`;
        frame.innerHTML = `${markup}<span class="download-mark" aria-hidden="true">↓ SVG</span>`;
        variants.append(frame);
      }
      const caption = document.createElement("div");
      caption.className = "gallery-caption";
      caption.textContent = "SOURIRE · CLIN D'ŒIL · ÉCLAT DE RIRE · CLIQUER POUR TÉLÉCHARGER";
      card.append(title, variants, caption);
      return card;
    }));
    showScreen("gallery");
  }

  function returnHome() {
    stopTimers();
    state = null;
    showScreen("home");
  }

  $("home-portrait").innerHTML = members[0].portrait(2, false);
  $("start-button").addEventListener("click", () => startGame(MODE_TRAIT));
  $("je-suis-start-button").querySelector("span").textContent = `JE SUIS... · ${clueCards.length} FICHES`;
  $("je-suis-start-button").addEventListener("click", () => startGame(MODE_JE_SUIS));
  $("replay-button").addEventListener("click", () => {
    const mode = state ? state.mode : MODE_TRAIT;
    startGame(mode);
  });
  $("home-button").addEventListener("click", returnHome);
  $("quit-button").addEventListener("click", returnHome);
  $("je-suis-quit-button").addEventListener("click", returnHome);
  $("je-suis-buzzer").addEventListener("click", buzz);
  $("trait-top10-button").addEventListener("click", () => showLeaderboard(MODE_TRAIT));
  $("jesuis-top10-button").addEventListener("click", () => showLeaderboard(MODE_JE_SUIS));
  $("end-top10-button").addEventListener("click", () => showLeaderboard(state ? state.mode : MODE_TRAIT));
  $("leaderboard-trait-tab").addEventListener("click", () => showLeaderboard(MODE_TRAIT));
  $("leaderboard-jesuis-tab").addEventListener("click", () => showLeaderboard(MODE_JE_SUIS));
  $("leaderboard-back").addEventListener("click", () => showScreen("home"));
  $("player-name").addEventListener("change", syncPlayerName);
  $("gallery-button").addEventListener("click", showGallery);
  $("music-toggle").addEventListener("click", toggleMusic);
  document.addEventListener("pointerdown", startMusicAfterGesture);
  document.addEventListener("keydown", startMusicAfterGesture);
  $("gallery-back").addEventListener("click", () => showScreen("home"));
  loadStorage();
  startMusic();
})();
