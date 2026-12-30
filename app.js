(() => {
  const SAVE_KEY = "midnight-stuck-v1";
  const ABC = "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ";
  const TOKEN_ORDER = [
    "иней", "зеркало", "полка", "открытка", "игрушка", "камин",
    "шкатулка", "ковёр", "снежинка", "звёзды", "замок", "свеча",
  ];
  const HOUR_MAP = {
    1: "снежинка",
    2: "иней",
    3: "полка",
    4: "открытка",
    5: "игрушка",
    6: "камин",
    7: "шкатулка",
    8: "ковёр",
    9: "звёзды",
    10: "замок",
    11: "свеча",
    12: "зеркало",
  };
  const SNOW = [
    "0000110000",
    "0001111000",
    "1101111011",
    "0111111110",
    "0011111100",
    "1111111111",
    "0011111100",
    "0111111110",
    "1101111011",
    "0001111000",
  ];
  const MAZE = [
    "11111111111",
    "10001000001",
    "10111011101",
    "10000010001",
    "11101110101",
    "10001000101",
    "10111110101",
    "10000010001",
    "10111011101",
    "10000000001",
    "11111111111",
  ];
  const SPARKS = [[3, 1], [9, 5], [1, 9]];
  const HINTS = {
    window: [
      "Иней держится, пока стекло холодное. Проведи по нему.",
      "Буквы проявятся, но они смотрят в обратную сторону.",
      "То, что видно на стекле, стоит дочитать в зеркале.",
    ],
    mirror: [
      "Зеркало нужно не для красоты. Поднеси к нему то, что увидел на окне.",
      "Сначала протри иней, потом смотри в отражение.",
      "Сторона, которую называет отражение, важна для ночного неба.",
    ],
    shelf: [
      "Полка почти в порядке. Почти.",
      "Сравни названия книг по алфавиту, а не по высоте.",
      "Одна книга стоит позже, чем должна. Её название и есть ключ.",
    ],
    postcard: [
      "Это не простой сдвиг. Открытка слушается слова.",
      "Ключ — слово с полки. Каждая буква ключа сдвигает свою букву текста.",
      "Пробел не считается. Ключ повторяется по кругу, пока не кончится текст.",
    ],
    ornament: [
      "Осколки можно крутить. Картинка складывается не сразу.",
      "Смотри на небо и стрелку, а не на цвет оправы.",
      "Верная сборка показывает, с какой стороны неба начинать путь.",
    ],
    fireplace: [
      "Лжёт ровно одна фигурка.",
      "Проверь три случая: кто может лгать, если остальные говорят правду.",
      "Если снеговик прав, лжецов становится слишком много.",
    ],
    music: [
      "Шкатулка играет три ноты. Важны не сами ноты, а шаги между ними.",
      "Считай белые клавиши: до, ре, ми, фа, соль, ля, си.",
      "Первый шаг короткий, второй длиннее. Запиши оба числа подряд.",
    ],
    carpet: [
      "Сначала пойми, какой предмет на ковре настоящий.",
      "Верный предмет стоит на десяти часах. Считай посолонь, как по циферблату.",
      "Сначала короткий ход, потом длинный. Получатся две цифры.",
    ],
    snowflake: [
      "Числа слева и сверху говорят, сколько клеток закрасить подряд.",
      "Начни с рядов, где стоит самое большое число: они закрашены целиком.",
      "Узор симметричный. Если одна сторона сложилась, вторая должна её повторить.",
    ],
    stars: [
      "Соединять нужно не все звёзды, а путь из загадки.",
      "Начни с севера. Север — верх окна.",
      "После севера иди к самой яркой звезде, затем к той, что ближе к краю, затем вниз.",
    ],
    drawer: [
      "На ящике шесть пустых мест. Рядом ответа нет.",
      "Сначала шкатулка, потом ковёр, потом небо.",
      "Каждая из трёх находок даёт по две цифры, в том же порядке.",
    ],
    candle: [
      "В темноте виден только круг света у курсора.",
      "Собери три искры и дойди до выхода внизу справа.",
      "Искры лежат в тупиках. Не спеши к выходу, пока не соберёшь все три.",
    ],
    clock: [
      "Знаки садятся на часы не в порядке находок.",
      "Сначала нажми знак внизу, потом клетку часа. Легенда лежит в журнале.",
      "Когда все знаки встанут, циферблат сам подскажет начало фразы. Конец слога лежит в тёмном ходе.",
    ],
    journal: [
      "Здесь только уже найденные записки.",
      "Если какой-то строки нет, её ещё нужно найти в кабинете.",
      "Легенда часов появляется обрывками: полка, шкатулка, ящик.",
    ],
    desk: [
      "На столе лежит записка. Прочитай её ещё раз.",
      "Записка не загадка, а правило: двенадцать часов надо вернуть.",
      "Осмотри окно, зеркало, полку и стол. Первые следы там.",
    ],
  };

  const defaultState = () => ({
    started: false,
    finished: false,
    sound: true,
    tokens: [],
    journal: ["Записка: год не сдвинется, пока не вернутся двенадцать часов."],
    flags: {},
    hours: {},
    hints: {},
    frost: 0,
    ornament: [0, 2, 0, 1, 2, 3, 2, 1, 3],
    nonogram: Array(100).fill(0),
    mazeTaken: [],
    mazePos: [1, 1],
  });

  const ORNAMENT_LOCKED = [0, 2];

  function normalizeOrnament(list) {
    const next = Array.isArray(list) ? list.slice(0, 9) : defaultState().ornament.slice();
    while (next.length < 9) next.push(0);
    ORNAMENT_LOCKED.forEach((i) => {
      next[i] = 0;
    });
    return next;
  }

  function load() {
    try {
      const loaded = { ...defaultState(), ...JSON.parse(localStorage.getItem(SAVE_KEY) || "{}") };
      loaded.ornament = normalizeOrnament(loaded.ornament);
      return loaded;
    } catch {
      return defaultState();
    }
  }

  let state = load();
  let audio = null;
  let currentPuzzle = null;
  let snowflakes = [];
  let mazeLight = { x: 40, y: 40 };
  let frostMask = null;

  const $ = (id) => document.getElementById(id);
  const intro = $("intro");
  const game = $("game");
  const finale = $("finale");
  const modal = $("modal");
  const modalTitle = $("modalTitle");
  const modalBody = $("modalBody");
  const hintText = $("hintText");
  const tokensEl = $("tokens");
  const clockTime = $("clockTime");
  const clockFace = $("clockFace");
  const candleBtn = document.querySelector(".candle");

  function save() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }

  function flag(name) {
    return Boolean(state.flags[name]);
  }

  function setFlag(name) {
    state.flags[name] = true;
    save();
  }

  function addJournal(text) {
    if (!state.journal.includes(text)) state.journal.push(text);
    save();
  }

  function addToken(name) {
    if (!state.tokens.includes(name)) state.tokens.push(name);
    save();
    renderTokens();
  }

  function renderTokens() {
    tokensEl.innerHTML = TOKEN_ORDER.filter((t) => state.tokens.includes(t))
      .map((t) => `<span class="token">${t}</span>`)
      .join("") || `<span class="token">пока пусто</span>`;
    candleBtn.classList.toggle("hidden", !flag("lock"));
    clockTime.textContent = state.finished ? "00:00" : "23:59";
    clockFace.classList.toggle("live", state.finished);
    $("soundBtn").textContent = state.sound ? "Звук: вкл" : "Звук: выкл";
  }

  function showScreen() {
    intro.classList.toggle("hidden", state.started);
    game.classList.toggle("hidden", !state.started || state.finished);
    finale.classList.toggle("hidden", !state.finished);
    if (state.finished) initFinale();
    renderTokens();
  }

  function initFinale() {
    const windows = [...document.querySelectorAll(".wish-window")];
    windows.forEach((btn) => {
      btn.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      btn.onclick = () => {
        if (btn.classList.contains("open")) return;
        btn.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        beep(660, 0.12, "triangle", 0.04);
        updateFinaleProgress();
      };
    });
    updateFinaleProgress();
  }

  function updateFinaleProgress() {
    const windows = [...document.querySelectorAll(".wish-window")];
    const open = windows.filter((btn) => btn.classList.contains("open")).length;
    $("finaleProgress").textContent = `Открыто окон: ${open} из ${windows.length}`;
    $("finaleClose").classList.toggle("hidden", open < windows.length);
  }

  function openModal(title, puzzle, html) {
    currentPuzzle = puzzle;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    hintText.textContent = "";
    modal.classList.remove("hidden");
  }

  function closeModal() {
    modal.classList.add("hidden");
    currentPuzzle = null;
    hintText.textContent = "";
  }

  function beep(freq, dur, type = "sine", gain = 0.04) {
    if (!state.sound) return;
    ensureAudio();
    const t = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const g = audio.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audio.master);
    osc.start(t);
    osc.stop(t + dur);
  }

  function ensureAudio() {
    if (audio) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.15;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 480;
    const ng = ctx.createGain();
    ng.gain.value = 0.035;
    noise.connect(filter).connect(ng).connect(master);
    noise.start();
    audio = { ctx, master, noise, ng };
    setInterval(() => {
      if (state.sound && state.started && !state.finished) beep(740, 0.05, "triangle", 0.015);
    }, 1000);
  }

  function setSound(on) {
    state.sound = on;
    save();
    if (audio) audio.master.gain.value = on ? 0.7 : 0;
    renderTokens();
  }

  function startSnow() {
    const canvas = $("snow");
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    snowflakes = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.4,
      s: Math.random() * 0.6 + 0.2,
    }));
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(230, 242, 255, 0.8)";
      snowflakes.forEach((f) => {
        f.y += f.s;
        f.x += Math.sin(f.y / 40) * 0.3;
        if (f.y > canvas.height) f.y = -4;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(tick);
    };
    tick();
  }

  function clues(lines) {
    return lines.map((line) => {
      const out = [];
      let n = 0;
      for (const ch of `${line}0`) {
        if (ch === "1") n += 1;
        else if (n) {
          out.push(n);
          n = 0;
        }
      }
      return out.length ? out : [0];
    });
  }

  const ROW_CLUES = clues(SNOW);
  const COL_CLUES = clues(SNOW[0].split("").map((_, i) => SNOW.map((r) => r[i]).join("")));

  function openDesk() {
    openModal("Стол", "desk", `
      <div class="note">
        <p>Часы стоят. Если хочешь встретить год, верни двенадцать часов.</p>
        <p>В кабинете нет списка загадок. Есть вещи, и каждая умеет молчать, пока не найдётся соседняя подсказка.</p>
      </div>
    `);
  }

  function openJournal() {
    openModal("Журнал", "journal", `
      <div class="stack">
        ${state.journal.map((item) => `<div class="journal-item">${item}</div>`).join("")}
      </div>
    `);
  }

  function openWindow() {
    openModal("Окно", "window", `
      <div class="stack">
        <p>Стекло в инее. Проведи по нему, будто дышишь на холодное окно.</p>
        <canvas id="frostCanvas" class="puzzle" width="520" height="280"></canvas>
        <p id="frostMsg" class="muted"></p>
        <div class="row">
          <button id="snowflakeBtn" type="button">Разглядеть узор на стекле</button>
          <button id="starsBtn" type="button">Посмотреть на ночное небо</button>
        </div>
      </div>
    `);
    drawFrost();
    $("snowflakeBtn").onclick = openNonogram;
    $("starsBtn").onclick = openStars;
  }

  function paintFrostScene(ctx, canvas, withFrost) {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#9ec4e8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(-1, 1);
    ctx.fillStyle = "#16324c";
    ctx.font = "64px 'Cormorant Garamond', serif";
    ctx.textAlign = "center";
    ctx.fillText("СЕВЕР", 0, 16);
    ctx.restore();
    if (withFrost) {
      ctx.fillStyle = "#e6f2ff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function revealFrost() {
    $("frostMsg").textContent = "Буквы есть, но они смотрят не туда.";
    if (!flag("frost")) {
      setFlag("frost");
      addToken("иней");
      addJournal("Иней: буквы на стекле читаются задом наперёд.");
      beep(520, 0.2);
    }
  }

  function ensureFrostMask(canvas) {
    if (frostMask) return frostMask;
    frostMask = document.createElement("canvas");
    frostMask.width = canvas.width;
    frostMask.height = canvas.height;
    const mask = frostMask.getContext("2d");
    mask.fillStyle = "#e6f2ff";
    mask.fillRect(0, 0, canvas.width, canvas.height);
    return frostMask;
  }

  function paintFrost() {
    const canvas = $("frostCanvas");
    const ctx = canvas.getContext("2d");
    paintFrostScene(ctx, canvas, false);
    if (!(state.frost > 0.62 || flag("frost"))) {
      ctx.drawImage(ensureFrostMask(canvas), 0, 0);
    }
  }

  function drawFrost() {
    const canvas = $("frostCanvas");
    if (state.frost > 0.62 || flag("frost")) {
      paintFrost();
      revealFrost();
      return;
    }
    ensureFrostMask(canvas);
    paintFrost();
    let drawing = false;
    const wipe = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * canvas.width;
      const y = ((e.clientY - r.top) / r.height) * canvas.height;
      const mask = frostMask.getContext("2d");
      mask.globalCompositeOperation = "destination-out";
      mask.beginPath();
      mask.arc(x, y, 22, 0, Math.PI * 2);
      mask.fill();
      mask.globalCompositeOperation = "source-over";
      paintFrost();
    };
    const measure = () => {
      const img = frostMask.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      for (let i = 3; i < img.length; i += 16) if (img[i] < 40) cleared += 1;
      state.frost = cleared / (img.length / 16);
      save();
      if (state.frost > 0.62) {
        paintFrost();
        revealFrost();
      }
    };
    canvas.onmousedown = (e) => { drawing = true; wipe(e); };
    canvas.onmousemove = (e) => { if (drawing) wipe(e); };
    canvas.onmouseup = () => { drawing = false; measure(); };
    canvas.onmouseleave = () => { if (drawing) { drawing = false; measure(); } };
  }

  function openMirror() {
    const seen = flag("frost");
    openModal("Зеркало", "mirror", `
      <div class="stack">
        <div class="note">
          ${seen
            ? "<p>В отражении иней читается прямо: <strong>СЕВЕР</strong>.</p><p>Ниже вторая строка: открытка слушается слова. Слово стоит не по алфавиту полок.</p>"
            : "<p>В зеркале только пустая комната. Сначала стоит взглянуть на окно.</p>"}
        </div>
      </div>
    `);
    if (seen && !flag("mirror")) {
      setFlag("mirror");
      addToken("зеркало");
      addJournal("Зеркало: СЕВЕР. Открытка слушается слова, которое стоит не по алфавиту полок.");
      beep(610, 0.2);
    }
  }

  function openShelf() {
    const books = ["ВЕТЕР", "ВЬЮГА", "ИНЕЙ", "МЕТЕЛЬ", "ЛУНА", "МОРОЗ", "СНЕГ", "СУГРОБ"];
    openModal("Полка", "shelf", `
      <div class="stack">
        <p>Книги стоят почти по алфавиту. Почти.</p>
        <div class="books">
          ${books.map((b) => `<button class="book" data-book="${b}" type="button">${b}</button>`).join("")}
        </div>
        <p id="shelfMsg"></p>
      </div>
    `);
    modalBody.querySelectorAll(".book").forEach((btn) => {
      btn.onclick = () => {
        if (btn.dataset.book === "ЛУНА") {
          $("shelfMsg").innerHTML = `<span class="ok">Внутри закладка: ключ — ЛУНА.</span>`;
          if (!flag("shelf")) {
            setFlag("shelf");
            addToken("полка");
            addJournal("Полка: книга ЛУНА ломает алфавитный порядок. Ключ — ЛУНА.");
            addJournal("Легенда, обрывок 1: час 1 — снежинка, час 2 — иней, час 3 — полка, час 4 — открытка.");
            beep(560, 0.2);
          }
        } else {
          $("shelfMsg").innerHTML = `<span class="bad">Эта книга стоит на своём месте.</span>`;
        }
      };
    });
  }

  function openPostcard() {
    openModal("Открытка", "postcard", `
      <div class="stack">
        <div class="note"><p>УБНКФ БН ЧЛЕИ</p></div>
        <p>Если знаешь, как читать, введи открытый текст.</p>
        <div class="row">
          <input id="cipherInput" type="text" maxlength="40" placeholder="Открытый текст" />
          <button id="cipherBtn" type="button">Проверить</button>
        </div>
        <p id="cipherMsg"></p>
      </div>
    `);
    $("cipherBtn").onclick = () => {
      const val = $("cipherInput").value.trim().toUpperCase().replaceAll("Ё", "Е");
      if (val === "ЗНАКИ НА ЧАСЫ") {
        $("cipherMsg").innerHTML = `<span class="ok">Знаки на часы. Их нельзя ставить в порядке находок.</span>`;
        if (!flag("postcard")) {
          setFlag("postcard");
          addToken("открытка");
          addJournal("Открытка: ЗНАКИ НА ЧАСЫ.");
          beep(640, 0.2);
        }
      } else {
        $("cipherMsg").innerHTML = `<span class="bad">Пока не читается.</span>`;
      }
    };
  }

  function drawOrnamentPiece(canvas, index, rot) {
    const ctx = canvas.getContext("2d");
    const size = 92;
    canvas.width = size;
    canvas.height = size;
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((rot * Math.PI) / 2);
    ctx.translate(-size / 2, -size / 2);
    const full = document.createElement("canvas");
    full.width = 276;
    full.height = 276;
    const f = full.getContext("2d");
    f.fillStyle = "#0d1a2b";
    f.fillRect(0, 0, 276, 276);
    f.strokeStyle = "#d7ecff";
    f.lineWidth = 3;
    f.beginPath();
    f.moveTo(138, 58);
    f.lineTo(78, 110);
    f.lineTo(138, 210);
    f.lineTo(198, 118);
    f.closePath();
    f.stroke();
    f.fillStyle = "#e4c48a";
    [[138, 36], [78, 110], [198, 118], [138, 210], [60, 200], [210, 200]].forEach(([x, y], i) => {
      f.beginPath();
      f.arc(x, y, i === 0 ? 10 : 7, 0, Math.PI * 2);
      f.fill();
    });
    f.strokeStyle = "#f4efe6";
    f.lineWidth = 4;
    f.beginPath();
    f.moveTo(138, 78);
    f.lineTo(138, 28);
    f.stroke();
    f.fillStyle = "#f4efe6";
    f.beginPath();
    f.moveTo(138, 16);
    f.lineTo(128, 36);
    f.lineTo(148, 36);
    f.fill();
    const col = index % 3;
    const row = Math.floor(index / 3);
    ctx.drawImage(full, col * 92, row * 92, 92, 92, 0, 0, 92, 92);
    ctx.restore();
  }

  function openOrnament() {
    openModal("Игрушка", "ornament", `
      <div class="stack">
        <p>Ёлочная игрушка разбита. Нажми на осколок, чтобы повернуть его. Пустые углы уже стоят на месте.</p>
        <div class="ornament-grid" id="ornGrid"></div>
        <p id="ornMsg"></p>
      </div>
    `);
    const grid = $("ornGrid");
    state.ornament = normalizeOrnament(state.ornament);
    save();
    const render = () => {
      grid.innerHTML = "";
      state.ornament.forEach((rot, i) => {
        const locked = ORNAMENT_LOCKED.includes(i);
        const cell = document.createElement(locked ? "div" : "button");
        if (locked) {
          cell.className = "locked";
          cell.setAttribute("aria-hidden", "true");
        } else {
          cell.type = "button";
        }
        const canvas = document.createElement("canvas");
        drawOrnamentPiece(canvas, i, locked ? 0 : rot);
        cell.appendChild(canvas);
        if (!locked) {
          cell.onclick = () => {
            state.ornament[i] = (state.ornament[i] + 1) % 4;
            save();
            render();
          };
        }
        grid.appendChild(cell);
      });
      if (state.ornament.every((r) => r === 0)) {
        $("ornMsg").innerHTML = `<span class="ok">Стрелка указывает на верхнюю звезду.</span>`;
        if (!flag("ornament")) {
          setFlag("ornament");
          addToken("игрушка");
          addJournal("Игрушка: путь по звёздам начинается сверху.");
          beep(700, 0.25);
        }
      }
    };
    render();
  }

  function openFireplace() {
    openModal("Камин", "fireplace", `
      <div class="stack">
        <div class="note"><p>На каминной полке записка: лжёт ровно одна фигурка.</p></div>
        <div class="figures">
          <div class="note"><strong>Снеговик.</strong> Настоящий предмет — колокольчик.</div>
          <div class="note"><strong>Ангел.</strong> Снеговик лжёт.</div>
          <div class="note"><strong>Щелкунчик.</strong> Настоящий предмет — шишка.</div>
        </div>
        <p>Какой предмет на ковре настоящий?</p>
        <div class="row">
          <button class="choice" data-pick="колокольчик" type="button">Колокольчик</button>
          <button class="choice" data-pick="шишка" type="button">Шишка</button>
          <button class="choice" data-pick="огарок" type="button">Огарок</button>
        </div>
        <p id="fireMsg"></p>
      </div>
    `);
    modalBody.querySelectorAll(".choice").forEach((btn) => {
      btn.onclick = () => {
        if (btn.dataset.pick === "шишка") {
          $("fireMsg").innerHTML = `<span class="ok">Верно. Настоящий предмет — шишка.</span>`;
          if (!flag("logic")) {
            setFlag("logic");
            addToken("камин");
            addJournal("Камин: лжёт снеговик. Настоящий предмет на ковре — шишка.");
            beep(500, 0.2);
          }
        } else {
          $("fireMsg").innerHTML = `<span class="bad">Тогда лжецов получается больше одного.</span>`;
        }
      };
    });
  }

  function openMusic() {
    openModal("Шкатулка", "music", `
      <div class="stack">
        <p>Шкатулка играет три ноты. Рядом схема клавиш: до ре ми фа соль ля си.</p>
        <div class="keys">
          ${["до", "ре", "ми", "фа", "соль", "ля", "си"].map((n) => `<button class="key" type="button" data-note="${n}">${n}</button>`).join("")}
        </div>
        <button id="playBox" class="primary" type="button">Завести шкатулку</button>
        <div class="row">
          <input id="musicInput" type="text" maxlength="8" placeholder="Две цифры" />
          <button id="musicBtn" type="button">Проверить</button>
        </div>
        <p id="musicMsg"></p>
      </div>
    `);
    const notes = { до: 262, ре: 294, ми: 330, фа: 349, соль: 392, ля: 440, си: 494 };
    modalBody.querySelectorAll(".key").forEach((btn) => {
      btn.onclick = () => beep(notes[btn.dataset.note], 0.25, "triangle", 0.05);
    });
    $("playBox").onclick = () => {
      [notes.до, notes.ми, notes.си].forEach((f, i) => setTimeout(() => beep(f, 0.28, "triangle", 0.06), i * 380));
    };
    $("musicBtn").onclick = () => {
      const val = $("musicInput").value.replace(/\D/g, "");
      if (val === "24") {
        $("musicMsg").innerHTML = `<span class="ok">Первые цифры замка: 2 и 4.</span>`;
        if (!flag("music")) {
          setFlag("music");
          addToken("шкатулка");
          addJournal("Шкатулка: шаги 2 и 4.");
          addJournal("Легенда, обрывок 2: час 5 — игрушка, час 6 — камин, час 7 — шкатулка, час 8 — ковёр.");
          beep(720, 0.2);
        }
      } else {
        $("musicMsg").innerHTML = `<span class="bad">Это не те шаги.</span>`;
      }
    };
  }

  function openCarpet() {
    openModal("Ковёр", "carpet", `
      <div class="stack">
        <p>На ковре вышит циферблат. Предметы стоят на часах: колокольчик на 2, огарок на 6, шишка на 10, перо на 4.</p>
        <div class="note"><p>Край ковра: от верного предмета три часа посолонь, затем ещё семь.</p></div>
        <div class="row">
          <input id="carpetInput" type="text" maxlength="8" placeholder="Две цифры" />
          <button id="carpetBtn" type="button">Проверить</button>
        </div>
        <p id="carpetMsg"></p>
      </div>
    `);
    $("carpetBtn").onclick = () => {
      if (!flag("logic")) {
        $("carpetMsg").innerHTML = `<span class="bad">Сначала нужно понять, какой предмет верный.</span>`;
        return;
      }
      const val = $("carpetInput").value.replace(/\D/g, "");
      if (val === "18") {
        $("carpetMsg").innerHTML = `<span class="ok">Следующие цифры: 1 и 8.</span>`;
        if (!flag("carpet")) {
          setFlag("carpet");
          addToken("ковёр");
          addJournal("Ковёр: от шишки на 10 выходят цифры 1 и 8.");
          beep(540, 0.2);
        }
      } else {
        $("carpetMsg").innerHTML = `<span class="bad">Счёт не сходится.</span>`;
      }
    };
  }

  function openNonogram() {
    openModal("Снежинка", "snowflake", `
      <div class="stack">
        <p>На стекле сетка. Закрась клетки по числам. Левая кнопка красит, правая ставит крестик.</p>
        <div id="nonoWrap"></div>
        <p id="nonoMsg"></p>
      </div>
    `);
    renderNonogram();
  }

  function renderNonogram() {
    const wrap = $("nonoWrap");
    if (!wrap) return;
    let html = `<div class="nonogram" style="grid-template-columns: 72px repeat(10, 28px)">`;
    html += `<div></div>` + COL_CLUES.map((c) => `<div class="clue col-clue">${c.join("<br>")}</div>`).join("");
    for (let r = 0; r < 10; r++) {
      html += `<div class="clue">${ROW_CLUES[r].join(" ")}</div>`;
      for (let c = 0; c < 10; c++) {
        const v = state.nonogram[r * 10 + c];
        html += `<button type="button" data-i="${r * 10 + c}" class="${v === 1 ? "fill" : v === 2 ? "mark" : ""}">${v === 2 ? "×" : ""}</button>`;
      }
    }
    html += `</div>`;
    wrap.innerHTML = html;
    wrap.querySelectorAll("button").forEach((btn) => {
      btn.oncontextmenu = (e) => e.preventDefault();
      btn.onmousedown = (e) => {
        const i = Number(btn.dataset.i);
        if (e.button === 2) state.nonogram[i] = state.nonogram[i] === 2 ? 0 : 2;
        else state.nonogram[i] = state.nonogram[i] === 1 ? 0 : 1;
        save();
        renderNonogram();
        checkNonogram();
      };
    });
  }

  function checkNonogram() {
    const ok = SNOW.join("").split("").every((ch, i) => (ch === "1") === (state.nonogram[i] === 1));
    if (ok) {
      $("nonoMsg").innerHTML = `<span class="ok">Снежинка сложилась.</span>`;
      if (!flag("snowflake")) {
        setFlag("snowflake");
        addToken("снежинка");
        addJournal("Снежинка: узор на стекле сложился.");
        beep(760, 0.2);
      }
    }
  }

  function openStars() {
    openModal("Звёзды", "stars", `
      <div class="stack">
        <p>За окном карта. Соедини звёзды в порядке загадки: от севера к самой яркой, затем к той, что ближе к краю окна, затем вниз.</p>
        <canvas id="starCanvas" class="puzzle" width="520" height="320"></canvas>
        <p id="starMsg"></p>
      </div>
    `);
    drawStars([]);
  }

  function drawStars(path) {
    const canvas = $("starCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const stars = [
      { id: "n", x: 260, y: 36, r: 6 },
      { id: "b", x: 150, y: 120, r: 9 },
      { id: "w", x: 400, y: 130, r: 6 },
      { id: "s", x: 250, y: 260, r: 6 },
      { id: "d1", x: 90, y: 50, r: 4 },
      { id: "d2", x: 340, y: 70, r: 4 },
      { id: "d3", x: 330, y: 210, r: 4 },
      { id: "d4", x: 120, y: 230, r: 4 },
    ];
    ctx.fillStyle = "#071018";
    ctx.fillRect(0, 0, 520, 320);
    ctx.strokeStyle = "#e4c48a";
    ctx.lineWidth = 2;
    for (let i = 1; i < path.length; i++) {
      const a = stars.find((s) => s.id === path[i - 1]);
      const b = stars.find((s) => s.id === path[i]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    stars.forEach((s) => {
      ctx.fillStyle = path.includes(s.id) ? "#e4c48a" : "#d7ecff";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    canvas.onclick = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 520;
      const y = ((e.clientY - r.top) / r.height) * 320;
      const hit = stars.find((s) => (s.x - x) ** 2 + (s.y - y) ** 2 < 16 ** 2);
      if (!hit) return;
      const next = path.concat(hit.id);
      const need = ["n", "b", "w", "s"];
      if (need[next.length - 1] !== hit.id) {
        $("starMsg").innerHTML = `<span class="bad">Путь сбился. Начни снова с севера.</span>`;
        drawStars([]);
        canvas.onclick = $("starCanvas").onclick;
        return;
      }
      drawStars(next);
      $("starCanvas").onclick = canvas.onclick;
      if (next.length === 4) {
        if (!flag("ornament") || !flag("mirror")) {
          $("starMsg").innerHTML = `<span class="bad">Путь похож на верный, но без зеркала и собранной игрушки цифры не проступают.</span>`;
          return;
        }
        $("starMsg").innerHTML = `<span class="ok">На небе проступили цифры 3 и 6.</span>`;
        if (!flag("stars")) {
          setFlag("stars");
          addToken("звёзды");
          addJournal("Звёзды: путь дал цифры 3 и 6.");
          beep(800, 0.25);
        }
      }
    };
  }

  function openDrawer() {
    openModal("Ящик", "drawer", `
      <div class="stack">
        <p>Ящик закрыт на шесть цифр. Рядом пустая табличка: сначала шкатулка, потом ковёр, потом небо.</p>
        <div class="row">
          <input id="lockInput" type="text" maxlength="6" placeholder="6 цифр" />
          <button id="lockBtn" type="button">Открыть</button>
        </div>
        <p id="lockMsg"></p>
      </div>
    `);
    $("lockBtn").onclick = () => {
      const val = $("lockInput").value.replace(/\D/g, "");
      if (!flag("music") || !flag("carpet") || !flag("stars")) {
        $("lockMsg").innerHTML = `<span class="bad">Цифр ещё не хватает. Сначала шкатулка, ковёр и небо.</span>`;
        return;
      }
      if (val === "241836") {
        $("lockMsg").innerHTML = `<span class="ok">Ящик открыт. Внутри свеча и обрывок легенды.</span>`;
        if (!flag("lock")) {
          setFlag("lock");
          addToken("замок");
          addJournal("Замок: 241836. В ящике свеча.");
          addJournal("Легенда, обрывок 3: час 9 — звёзды, час 10 — замок, час 11 — свеча, час 12 — зеркало.");
          renderTokens();
          beep(300, 0.15, "square", 0.03);
        }
      } else {
        $("lockMsg").innerHTML = `<span class="bad">Замок не щёлкает.</span>`;
      }
    };
  }

  function openCandle() {
    if (!flag("lock")) return;
    openModal("Свеча", "candle", `
      <div class="stack">
        <p>За ковром тёмный ход. Свеча светит только вокруг курсора. Собери три искры и выйди в нижний правый проход. Ходи стрелками, кнопками ниже или WASD.</p>
        <div class="maze-pad">
          <button type="button" data-maze="ArrowUp">↑</button>
          <button type="button" data-maze="ArrowLeft">←</button>
          <button type="button" data-maze="ArrowDown">↓</button>
          <button type="button" data-maze="ArrowRight">→</button>
        </div>
        <canvas id="mazeCanvas" class="puzzle" width="440" height="440"></canvas>
        <p id="mazeMsg"></p>
      </div>
    `);
    drawMaze();
    window.onkeydown = onMazeKey;
    modalBody.querySelectorAll("[data-maze]").forEach((btn) => {
      btn.onclick = () => onMazeKey({ key: btn.dataset.maze, preventDefault() {} });
    });
  }

  function onMazeKey(e) {
    if (currentPuzzle !== "candle") return;
    const map = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], ц: [0, -1], ы: [0, 1], ф: [-1, 0], в: [1, 0] };
    const step = map[e.key];
    if (!step) return;
    e.preventDefault();
    const nx = state.mazePos[0] + step[0];
    const ny = state.mazePos[1] + step[1];
    if (MAZE[ny] && MAZE[ny][nx] === "0") {
      state.mazePos = [nx, ny];
      const spark = SPARKS.findIndex(([x, y]) => x === nx && y === ny);
      if (spark >= 0 && !state.mazeTaken.includes(spark)) state.mazeTaken.push(spark);
      save();
      drawMaze();
    }
  }

  function drawMaze() {
    const canvas = $("mazeCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const cell = 40;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#05080c";
    ctx.fillRect(0, 0, 440, 440);
    for (let y = 0; y < 11; y++) {
      for (let x = 0; x < 11; x++) {
        ctx.fillStyle = MAZE[y][x] === "1" ? "#1b2838" : "#0c141d";
        ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
      }
    }
    SPARKS.forEach(([x, y], i) => {
      if (state.mazeTaken.includes(i)) return;
      ctx.fillStyle = "#e4c48a";
      ctx.beginPath();
      ctx.arc(x * cell + 20, y * cell + 20, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#9ad7b5";
    ctx.fillRect(state.mazePos[0] * cell + 12, state.mazePos[1] * cell + 12, 16, 16);

    const fog = document.createElement("canvas");
    fog.width = 440;
    fog.height = 440;
    const f = fog.getContext("2d");
    f.fillStyle = "rgba(0,0,0,0.9)";
    f.fillRect(0, 0, 440, 440);
    f.globalCompositeOperation = "destination-out";
    const g = f.createRadialGradient(mazeLight.x, mazeLight.y, 10, mazeLight.x, mazeLight.y, 78);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    f.fillStyle = g;
    f.beginPath();
    f.arc(mazeLight.x, mazeLight.y, 78, 0, Math.PI * 2);
    f.fill();
    ctx.drawImage(fog, 0, 0);

    canvas.onmousemove = (e) => {
      const r = canvas.getBoundingClientRect();
      mazeLight = {
        x: ((e.clientX - r.left) / r.width) * 440,
        y: ((e.clientY - r.top) / r.height) * 440,
      };
      drawMaze();
    };
    const done = state.mazeTaken.length === 3 && state.mazePos[0] === 9 && state.mazePos[1] === 9;
    $("mazeMsg").textContent = `Искры: ${state.mazeTaken.length} / 3`;
    if (done) {
      $("mazeMsg").innerHTML = `<span class="ok">Найден слог: ЛАСЬ.</span>`;
      if (!flag("maze")) {
        setFlag("maze");
        addToken("свеча");
        addJournal("Свеча: недостающий слог — ЛАСЬ.");
        beep(880, 0.3);
      }
    }
  }

  function openClock() {
    const legendReady = flag("shelf") && flag("music") && flag("lock");
    openModal("Часы", "clock", `
      <div class="stack">
        <p>На циферблате двенадцать пустых мест. Сначала нажми знак внизу, потом клетку часа. Порядок бери из легенды, не из находок.</p>
        <p>${legendReady ? "Легенда собрана в журнале." : "Легенда ещё неполная. Обрывки лежат в полке, шкатулке и ящике."}</p>
        <p id="clockMsg"></p>
        <div class="row">
          <input id="phraseInput" type="text" placeholder="Фраза с циферблата" />
          <button id="phraseBtn" type="button">Пустить часы</button>
        </div>
        <div class="hours" id="hours"></div>
        <div class="tokens" id="clockTokens"></div>
      </div>
    `);
    let selected = null;
    const hoursFilled = () => Array.from({ length: 12 }, (_, i) => Boolean(state.hours[i + 1])).every(Boolean);
    const hoursPlaced = () => Array.from({ length: 12 }, (_, i) => state.hours[i + 1] === HOUR_MAP[i + 1]).every(Boolean);
    const showClockStatus = () => {
      if (hoursPlaced()) {
        $("clockMsg").innerHTML = `<span class="ok">Циферблат подсказывает начало: ПОЛНОЧЬ ВЕРНУ...</span>`;
        return;
      }
      if (hoursFilled()) {
        $("clockMsg").innerHTML = `<span class="bad">Знаки стоят не на своих часах.</span>`;
        return;
      }
      $("clockMsg").textContent = "";
    };
    const render = () => {
      $("hours").innerHTML = Array.from({ length: 12 }, (_, i) => {
        const h = i + 1;
        return `<button class="hour ${state.hours[h] ? "filled" : ""}" data-hour="${h}" type="button">${h}<br>${state.hours[h] || "·"}</button>`;
      }).join("");
      $("clockTokens").innerHTML = TOKEN_ORDER.filter((t) => state.tokens.includes(t))
        .map((t) => `<button class="token" data-token="${t}" type="button">${t}</button>`)
        .join("");
      $("hours").querySelectorAll(".hour").forEach((btn) => {
        btn.onclick = () => {
          if (!selected) return;
          state.hours[btn.dataset.hour] = selected;
          save();
          selected = null;
          render();
        };
      });
      $("clockTokens").querySelectorAll("[data-token]").forEach((btn) => {
        btn.onclick = () => { selected = btn.dataset.token; };
      });
      showClockStatus();
    };
    render();
    $("phraseBtn").onclick = () => {
      const phrase = $("phraseInput").value.trim().toUpperCase().replaceAll("Ё", "Е");
      if (!hoursPlaced()) {
        $("clockMsg").innerHTML = `<span class="bad">Знаки стоят не на своих часах.</span>`;
        return;
      }
      if (!flag("maze")) {
        $("clockMsg").innerHTML = `<span class="bad">На циферблате не хватает слога. Фраза обрывается: ПОЛНОЧЬ ВЕРНУ...</span>`;
        return;
      }
      if (phrase === "ПОЛНОЧЬ ВЕРНУЛАСЬ") {
        state.finished = true;
        save();
        closeModal();
        beep(523, 0.2);
        setTimeout(() => beep(659, 0.2), 180);
        setTimeout(() => beep(784, 0.4), 360);
        showScreen();
      } else {
        $("clockMsg").innerHTML = `<span class="bad">Часы не узнают эту фразу.</span>`;
      }
    };
  }

  function handleObj(name) {
    ensureAudio();
    const openers = {
      desk: openDesk,
      window: openWindow,
      mirror: openMirror,
      shelf: openShelf,
      postcard: openPostcard,
      ornament: openOrnament,
      fireplace: openFireplace,
      music: openMusic,
      carpet: openCarpet,
      drawer: openDrawer,
      candle: openCandle,
      clock: openClock,
    };
    openers[name]?.();
  }

  $("startBtn").onclick = () => {
    state.started = true;
    save();
    ensureAudio();
    showScreen();
  };
  $("journalBtn").onclick = openJournal;
  $("soundBtn").onclick = () => setSound(!state.sound);
  $("resetBtn").onclick = () => {
    if (!confirm("Начать квест сначала?")) return;
    state = defaultState();
    frostMask = null;
    save();
    showScreen();
  };
  $("againBtn").onclick = () => {
    state = defaultState();
    state.started = true;
    frostMask = null;
    save();
    showScreen();
  };
  $("modalClose").onclick = closeModal;
  $("hintBtn").onclick = () => {
    if (!currentPuzzle || !HINTS[currentPuzzle]) return;
    const hints = HINTS[currentPuzzle];
    const level = (state.hints[currentPuzzle] || 0) % hints.length;
    hintText.textContent = hints[level];
    state.hints[currentPuzzle] = level + 1;
    save();
  };
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.querySelectorAll(".obj").forEach((btn) => {
    btn.onclick = () => handleObj(btn.dataset.obj);
  });
  clockFace.onclick = () => handleObj("clock");
  clockFace.style.cursor = "pointer";

  startSnow();
  showScreen();
})();
