// =====================================================
//  Thread Collector 2
//  The pictures are in their own file: pictures.js
//  Part 1: colours, levels and patterns
//  Part 2: the rules (no screen code, so the solver can reuse them)
//  Part 3: the solver (plays the game in the background)
//  Part 4: sound, drawing and playing
// =====================================================

// ---------- Part 1: colours ----------
const colors = {
  R: "#e63946", // red
  P: "#ffafcc", // pink
  Y: "#ffd60a", // yellow
  B: "#4895ef", // blue
  G: "#52b788", // green
  O: "#f77f00", // orange
  V: "#9d4edd", // purple
  W: "#f1faee", // white
  N: "#7b4a2d", // brown
  T: "#dba76b", // tan (biscuit)
  C: "#a8dcf5", // light blue
  D: "#1f6f43", // dark green
  S: "#9aa0a6"  // grey
};

// ---------- Settings and game variables ----------
let slotCount = 5;
const PILE_COLS = 5; // how many spools can be picked at the start (the width of the pile)
let levels = [];        // the campaign, built by buildLevels() when the game starts

let currentLevel = -1;  // -1 means free play
let progress = { done: {}, layouts: {} }; // stars per level, and the layout that worked
let retryBase = 0;      // where the search for a layout continues from
let undosUsed = 0;
let hintsUsed = 0;
let capacity = 4;
let currentPic = null;  // the picture being played: { name, rows }

let state = null;      // the game being played right now
let initial = null;    // how the level looked at the start (used by Restart)
let proven = false;    // did the solver find a way to win?
let history = [];      // snapshots, used by Undo
let moves = 0;
let wins = 0;
let pulling = false;   // true while the yarn-pulling loop is running
let pullToken = 0;     // changes to stop an old pulling loop
const PULL_DELAY = 110; // milliseconds between yarn pieces (smaller = faster)
let gameOver = false;
let levelId = 0;       // changes whenever a level starts
let hintIndex = -1;    // which pile spool is highlighted by Hint
let pixelEls = [];     // the pixel squares on the screen

// ---------- Page elements ----------
const boardEl = document.getElementById("board");
const slotsEl = document.getElementById("slots");
const pileEl = document.getElementById("pile");
const statusEl = document.getElementById("status");
const noteEl = document.getElementById("note");
const fillEl = document.getElementById("progressFill");
const progressTextEl = document.getElementById("progressText");
const statsEl = document.getElementById("stats");
const winEl = document.getElementById("win");
const winMovesEl = document.getElementById("winMoves");
const pictureSelect = document.getElementById("pictureSelect");
const slotsSelect = document.getElementById("slotsSelect");
const capSelect = document.getElementById("capSelect");
const soundToggle = document.getElementById("soundToggle");
const levelInfoEl = document.getElementById("levelInfo");
const winStarsEl = document.getElementById("winStars");
const winNextBtn = document.getElementById("winNext");
const levelsMenu = document.getElementById("levelsMenu");
const levelsGrid = document.getElementById("levelsGrid");
const levelsTotalEl = document.getElementById("levelsTotal");
const settingsMenu = document.getElementById("settingsMenu");

// ---------- Part 2: the rules ----------
// "state" holds everything about a game:
//   size   - the picture is size x size pixels
//   cells  - the colour letter of each pixel (null = empty spot)
//   taken  - true for pixels that are already pulled out
//   pile   - the spools at the bottom (null = empty spot)
//   cols, rows - the shape of the pile
//   slots  - the spools in the middle (null = free slot)
//   total, left - how many pixels in total / still in the picture

// A pixel can be pulled only if it is in the bottom row,
// or the pixel below it is already gone
function isOpenPixel(taken, size, i) {
  const row = Math.floor(i / size);
  return row === size - 1 || taken[i + size];
}

// A spool can be picked only if it is in the top row,
// or the spool above it is already gone
function isOpenSpool(pile, cols, rows, i) {
  return i < cols || !pile[i - cols];
}

// For each colour: the pixel that would be pulled (lowest row first, then left to right)
function firstOpenByColor(s) {
  const found = {};
  for (let r = s.size - 1; r >= 0; r--) {
    for (let c = 0; c < s.size; c++) {
      const i = r * s.size + c;
      if (s.taken[i]) continue;
      const letter = s.cells[i];
      if (found[letter] !== undefined) continue;
      if (isOpenPixel(s.taken, s.size, i)) found[letter] = i;
    }
  }
  return found;
}

function freeSlotIndex(s) {
  return s.slots.indexOf(null);
}

// Moves a spool from the pile into the first free slot
function selectSpool(s, pileIndex) {
  const k = freeSlotIndex(s);
  const sp = s.pile[pileIndex];
  s.pile[pileIndex] = null;
  s.slots[k] = { id: sp.id, color: sp.color, left: sp.size };
  return k;
}

// Pulls ONE pixel: the first slot (left to right) that can pull does it.
// Returns what happened, or null if nothing can be pulled.
function pullOne(s) {
  const found = firstOpenByColor(s);
  for (let k = 0; k < s.slots.length; k++) {
    const sp = s.slots[k];
    if (!sp) continue;
    const i = found[sp.color];
    if (i === undefined) continue;

    s.taken[i] = true;
    s.left--;
    sp.left--;
    const finished = sp.left === 0;
    if (finished) s.slots[k] = null; // an empty spool leaves its slot
    return { pixel: i, slot: k, color: sp.color, finished: finished };
  }
  return null;
}

// Keeps pulling until nothing more can be pulled
function settle(s) {
  while (pullOne(s) !== null) { /* keep going */ }
}

function cloneState(s) {
  return {
    size: s.size, cols: s.cols, rows: s.rows, cells: s.cells,
    taken: s.taken.slice(),
    pile: s.pile.slice(),
    slots: s.slots.map(function (x) {
      return x ? { id: x.id, color: x.color, left: x.left } : null;
    }),
    total: s.total, left: s.left
  };
}

// Makes the list of spools. Each colour gets full spools, plus one
// smaller spool for any leftover, so the whole picture can be pulled.
function makeSpools(cells) {
  const counts = {};
  for (const letter of cells) {
    if (letter !== null) counts[letter] = (counts[letter] || 0) + 1;
  }
  const spools = [];
  let id = 0;
  for (const letter in counts) {
    const full = Math.floor(counts[letter] / capacity);
    const rest = counts[letter] % capacity;
    for (let k = 0; k < full; k++) spools.push({ id: id++, color: letter, size: capacity });
    if (rest > 0) spools.push({ id: id++, color: letter, size: rest });
  }
  return spools;
}

// Gives the same "random" numbers every time for the same seed
function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Turns a text into a number (the same text always gives the same number)
function hashText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// The seed for one layout. "key" describes the level, "attempt" is the try number.
function levelSeed(key, attempt) {
  return (hashText(key) + attempt * 7919) >>> 0;
}

// "rand" is optional. Without it, the shuffle is truly random.
function shuffle(list, rand) {
  const next = rand || Math.random;
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    const t = list[i];
    list[i] = list[j];
    list[j] = t;
  }
  return list;
}

// Puts the spools into a pile that is PILE_COLS wide and builds a fresh game
function buildState(size, cells, spools) {
  const count = spools.length;
  const cols = PILE_COLS;
  const rows = Math.max(1, Math.ceil(count / cols));
  const pile = new Array(cols * rows).fill(null);
  for (let i = 0; i < count; i++) pile[i] = spools[i];

  const total = cells.filter(function (c) { return c !== null; }).length;
  return {
    size: size, cols: cols, rows: rows, cells: cells,
    taken: cells.map(function (c) { return c === null; }),
    pile: pile,
    slots: new Array(slotCount).fill(null),
    total: total, left: total
  };
}

// ---------- Part 3: the solver ----------
// Tries spool choices in the background.
// Returns { result: "yes" | "no" | "unknown", move: first spool to pick }
function solve(start, limit, maxMs) {
  const seen = new Set();
  let nodes = 0;
  let gaveUp = false;
  let firstMove = null;
  const t0 = Date.now();

  function dfs(s, depth) {
    if (s.left === 0) return true;
    if (freeSlotIndex(s) === -1) return false; // slots full: lost

    // Remember positions we already tried
    const key =
      s.taken.map(function (t) { return t ? "1" : "0"; }).join("") + "|" +
      s.pile.map(function (p) { return p ? "1" : "0"; }).join("") + "|" +
      s.slots.map(function (p) { return p ? p.id + ":" + p.left : "-"; }).join(",");
    if (seen.has(key)) return false;
    seen.add(key);

    nodes++;
    if (nodes > limit || (maxMs && nodes % 100 === 0 && Date.now() - t0 > maxMs)) {
      gaveUp = true;
      return false;
    }

    // Try spools that can pull right now first. It finds wins faster.
    const found = firstOpenByColor(s);
    const good = [];
    const idle = [];
    for (let i = 0; i < s.pile.length; i++) {
      const sp = s.pile[i];
      if (!sp || !isOpenSpool(s.pile, s.cols, s.rows, i)) continue;
      if (found[sp.color] !== undefined) good.push(i);
      else idle.push(i);
    }

    const order = good.concat(idle);
    for (const i of order) {
      const next = cloneState(s);
      selectSpool(next, i);
      settle(next);
      if (dfs(next, depth + 1)) {
        if (depth === 0) firstMove = i;
        return true;
      }
      if (gaveUp) return false;
    }
    return false;
  }

  const ok = dfs(start, 0);
  return { result: ok ? "yes" : (gaveUp ? "unknown" : "no"), move: firstMove };
}

// A short text that describes the level being built
// (the number at the end changes if the picture's letters are changed)
function layoutKey() {
  return currentPic.name + "|" + slotCount + "|" + capacity + "|" +
    hashText(currentPic.rows.join(""));
}

// Shuffles the spools again and again until the solver finds a way to win.
// In a level, attempt number n always gives the same layout.
function generateState() {
  const pic = currentPic.rows;
  const size = pic.length;
  const cells = pic.join("").split("").map(function (c) {
    return c === "." ? null : c;
  });
  const spools = makeSpools(cells);
  const key = layoutKey();

  // A level that was solved before: rebuild the same layout
  if (currentLevel >= 0) {
    const saved = progress.layouts[key];
    if (saved !== undefined && saved !== null) {
      const rand = makeRng(levelSeed(key, saved));
      const s = buildState(size, cells, shuffle(spools.slice(), rand));
      return { state: s, proven: true, attempt: saved };
    }
  }

  const started = Date.now();
  let best = null;
  let ok = false;
  let found = null;
  for (let k = 0; k < 400 && Date.now() - started < 2500; k++) {
    const attempt = retryBase + k;
    const rand = currentLevel >= 0 ? makeRng(levelSeed(key, attempt)) : null;
    const s = buildState(size, cells, shuffle(spools.slice(), rand));
    best = s;
    if (solve(cloneState(s), 3000).result === "yes") {
      ok = true;
      found = attempt;
      break;
    }
  }
  if (!ok) retryBase += 400; // next search starts further on
  return { state: best, proven: ok, attempt: found };
}

// ---------- Part 3b: test player, patterns and the level list ----------
// A simple test player: it always picks a spool that can pull right now.
// Returns true if it wins. Used to measure how hard a picture is.
function botWins(s, rand) {
  while (s.left > 0) {
    if (freeSlotIndex(s) === -1) return false;
    const found = firstOpenByColor(s);
    const good = [];
    const idle = [];
    for (let i = 0; i < s.pile.length; i++) {
      const sp = s.pile[i];
      if (!sp || !isOpenSpool(s.pile, s.cols, s.rows, i)) continue;
      if (found[sp.color] !== undefined) good.push(i);
      else idle.push(i);
    }
    const pool = good.length > 0 ? good : idle;
    if (pool.length === 0) return false;
    selectSpool(s, pool[Math.floor(rand() * pool.length)]);
    settle(s);
  }
  return true;
}

// Finds slot counts for a picture. "targets" are win rates of the test player,
// highest first, for example [0.9, 0.7, 0.5] = easy, medium, hard.
// For each target it returns the fewest slots that reach it.
function testSlots(rows, targets, cap) {
  const size = rows.length;
  const cells = rows.join("").split("");
  const keepSlots = slotCount;
  const keepCap = capacity;
  capacity = cap || 4;
  const spools = makeSpools(cells);
  const rand = makeRng(hashText(rows.join("")));
  const games = 20;
  const answer = targets.map(function () { return 12; });
  let open = targets.length; // how many targets still have no answer

  for (let k = 2; k <= 12 && open > 0; k++) {
    slotCount = k;
    let won = 0;
    for (let g = 0; g < games; g++) {
      const s = buildState(size, cells, shuffle(spools.slice(), rand));
      if (botWins(s, rand)) won++;
    }
    for (let t = 0; t < targets.length; t++) {
      if (answer[t] === 12 && k < 12 && won / games >= targets[t]) {
        answer[t] = k;
        open--;
      }
    }
  }
  slotCount = keepSlots;
  capacity = keepCap;
  return answer;
}

// Makes a symmetric pattern picture. The same number always gives the same pattern.
function makePattern(number, size) {
  const rand = makeRng(number * 9973 + size * 131);
  const letters = shuffle("RPYBGOVW".split(""), rand); // patterns use the 8 basic colours
  const count = 3 + Math.floor(rand() * 3);   // 3 to 5 colours
  const kind = Math.floor(rand() * 4);        // which kind of pattern
  const band = 1 + Math.floor(rand() * 2);    // how thick the rings are
  const half = Math.ceil(size / 2);

  // Random numbers for the stripes and the blocks
  const across = [];
  const down = [];
  const blocks = [];
  for (let i = 0; i < half; i++) {
    across.push(Math.floor(rand() * count));
    down.push(Math.floor(rand() * count));
    const line = [];
    for (let j = 0; j < half; j++) line.push(Math.floor(rand() * count));
    blocks.push(line);
  }

  const rows = [];
  for (let r = 0; r < size; r++) {
    let line = "";
    for (let c = 0; c < size; c++) {
      // Distance from the nearest edge, so left/right and top/bottom mirror
      const x = Math.min(c, size - 1 - c);
      const y = Math.min(r, size - 1 - r);
      let v;
      if (kind === 0) v = Math.floor((x + y) / band);               // diamonds
      else if (kind === 1) v = Math.floor(Math.min(x, y) / band);   // square rings
      else if (kind === 2) v = across[x] + down[y];                 // checks
      else v = blocks[Math.floor(y / 2)][Math.floor(x / 2)];        // quilt blocks
      line += letters[v % count];
    }
    rows.push(line);
  }
  return { name: "Pattern " + number, rows: rows };
}

// Builds the campaign from the pictures, smallest pictures first.
// Each picture gives one level per slot count in its "slots" list
// ("cap" is its yarn per spool, 4 if not given):
// first all pictures with their easy number, then medium, then hard.
// Every 5th level is a pattern level.
function buildLevels() {
  const sizes = [];
  pictures.forEach(function (p) {
    if (!p.cap) p.cap = 4; // yarn per spool for this picture
    if (!p.slots) p.slots = testSlots(p.rows, [0.9, 0.7, 0.5], p.cap); // a new picture: measure it
    // Keep each slot count once, biggest (easiest) first
    p.slots = p.slots.filter(function (n, i) { return p.slots.indexOf(n) === i; })
      .sort(function (a, b) { return b - a; });
    if (sizes.indexOf(p.rows.length) === -1) sizes.push(p.rows.length);
  });
  sizes.sort(function (a, b) { return a - b; });

  const list = [];
  sizes.forEach(function (size) {
    const group = pictures.filter(function (p) { return p.rows.length === size; });
    for (let round = 0; round < 3; round++) {
      group.forEach(function (p) {
        if (round >= p.slots.length) return;
        if ((list.length + 1) % 5 === 0) list.push({ pattern: true, size: size });
        list.push({ pic: p.name, slots: p.slots[round], cap: p.cap });
      });
    }
  });
  return list;
}

// The name under which a level's stars are saved
function starKey(i) {
  const lv = levels[i];
  return lv.pattern ? "Pattern " + (i + 1) : lv.pic + "|" + lv.slots + "|" + lv.cap;
}

function starsOf(i) {
  return progress.done[starKey(i)] || 0;
}

// ---------- Part 4a: sound ----------
let audioCtx = null;

function beep(freq, length, type, delay, volume) {
  if (!soundToggle.checked) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();

    const start = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.15, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + length);
  } catch (e) {}
}

function soundPlace() { beep(330, 0.12, "triangle"); }
function soundPull(n) { beep(500 + Math.min(n, 8) * 40, 0.08, "sine", 0, 0.1); }
function soundDone() {
  [523, 659, 784].forEach(function (f, i) { beep(f, 0.18, "triangle", i * 0.08); });
}
function soundBlocked() { beep(150, 0.2, "sawtooth", 0, 0.08); }
function soundStuck() {
  [400, 300, 200].forEach(function (f, i) { beep(f, 0.25, "sawtooth", i * 0.15, 0.08); });
}
function soundWin() {
  [523, 659, 784, 1047].forEach(function (f, i) { beep(f, 0.3, "triangle", i * 0.12); });
}

// ---------- Part 4b: drawing ----------
function makeSpoolEl(color, number) {
  const el = document.createElement("div");
  el.className = "spool";
  el.style.backgroundColor = colors[color];
  el.textContent = number;
  return el;
}

// Builds the picture squares (once per level)
function buildBoard() {
  boardEl.innerHTML = "";
  boardEl.style.gridTemplateColumns = "repeat(" + state.size + ", 1fr)";
  pixelEls = [];
  for (let i = 0; i < state.cells.length; i++) {
    const el = document.createElement("div");
    el.className = "pixel";
    const letter = state.cells[i];
    if (letter === null) el.classList.add("taken");
    else el.style.backgroundColor = colors[letter];
    boardEl.appendChild(el);
    pixelEls.push(el);
  }
  boardEl.classList.remove("enter");
  void boardEl.offsetWidth;
  boardEl.classList.add("enter");
}

// Makes the squares match the game (used by Undo)
function syncBoard() {
  for (let i = 0; i < pixelEls.length; i++) {
    pixelEls[i].classList.toggle("taken", state.taken[i]);
  }
}

function renderSlots() {
  slotsEl.innerHTML = "";
  // Up to 6 slots in one row. More than that go in two rows.
  const n = state.slots.length;
  const perRow = n <= 6 ? n : Math.ceil(n / 2);
  slotsEl.style.gridTemplateColumns = "repeat(" + perRow + ", minmax(0, 46px))";

  for (const sp of state.slots) {
    const slot = document.createElement("div");
    slot.className = "slot";
    if (sp) slot.appendChild(makeSpoolEl(sp.color, sp.left));
    slotsEl.appendChild(slot);
  }
}

const MAX_VISIBLE_ROWS = 5; // how many spool rows you can see

function visibleRows() {
  return Math.min(state.rows, MAX_VISIBLE_ROWS);
}

// "slideCol" is optional: the column that just lost its top spool slides up
function renderPile(slideCol) {
  pileEl.innerHTML = "";
  // For each column: the spools still left, from top to bottom
  const columns = [];
  for (let c = 0; c < state.cols; c++) {
    const list = [];
    for (let r = 0; r < state.rows; r++) {
      const i = r * state.cols + c;
      if (state.pile[i]) list.push(i);
    }
    columns.push(list);
  }
  for (let r = 0; r < visibleRows(); r++) {
    for (let c = 0; c < state.cols; c++) {
      const i = columns[c][r];
      const cell = document.createElement("div");
      cell.className = "cell";
      if (c === slideCol) cell.classList.add("slide");
      if (i !== undefined) {
        const sp = state.pile[i];
        const el = makeSpoolEl(sp.color, sp.size);
        el.dataset.index = i;
        if (!isOpenSpool(state.pile, state.cols, state.rows, i)) el.classList.add("locked");
        if (i === hintIndex) el.classList.add("hint");
        el.addEventListener("click", function () { tapSpool(i); });
        cell.appendChild(el);
      }
      if (r === visibleRows() - 1 && columns[c].length > visibleRows()) {
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = "+" + (columns[c].length - visibleRows());
        cell.appendChild(badge);
      }
      pileEl.appendChild(cell);
    }
  }
  fitPile();
}

// Picks the biggest spool size that lets the whole pile fit in its space
function fitPile() {
  if (!state) return;
  const gap = 4;
  const w = pileEl.clientWidth - 12;   // minus the padding
  const h = pileEl.clientHeight - 12;
  const shown = visibleRows();
  const size = Math.max(22, Math.min(
    (w - gap * (state.cols - 1)) / state.cols,
    (h - gap * (shown - 1)) / shown,
    64
  ));
  pileEl.style.gridTemplateColumns = "repeat(" + state.cols + ", " + size + "px)";
  pileEl.style.gridAutoRows = size + "px";
  pileEl.style.setProperty("--cell", size + "px");
}

function updateInfo() {
  const done = state.total - state.left;
  fillEl.style.width = (state.total === 0 ? 0 : done / state.total * 100) + "%";
  progressTextEl.textContent = "Collected " + done + " / " + state.total + "  ·  Moves: " + moves;
}

function updateStats() {
  statsEl.textContent = "Levels won: " + wins;
}

function shake(el) {
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}

// A thread line appears between the pixel and the slot,
// and a small yarn dot flies along it
function flyYarn(e, from) {
  const slotEl = slotsEl.children[e.slot];
  if (!slotEl) return;
  const to = slotEl.getBoundingClientRect();

  // Start (middle of the pixel) and end (middle of the slot)
  const x1 = from.left + from.width / 2;
  const y1 = from.top + from.height / 2;
  const x2 = to.left + to.width / 2;
  const y2 = to.top + to.height / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;

  // The thread: a thin bar, turned so it points from the pixel to the slot
  const line = document.createElement("div");
  line.className = "thread";
  line.style.backgroundColor = colors[e.color];
  line.style.left = x1 + "px";
  line.style.top = (y1 - 1.5) + "px";
  line.style.width = Math.sqrt(dx * dx + dy * dy) + "px";
  line.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
  document.body.appendChild(line);

  const dot = document.createElement("div");
  dot.className = "fly";
  dot.style.backgroundColor = colors[e.color];
  dot.style.left = (x1 - 7) + "px";
  dot.style.top = (y1 - 7) + "px";
  document.body.appendChild(dot);

  // Two frames, so both are drawn at the start before they change
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      dot.style.transform = "translate(" + dx + "px," + dy + "px) scale(0.6)";
      line.classList.add("fade");
    });
  });
  setTimeout(function () {
    dot.remove();
    line.remove();
  }, 450);
}

// ---------- Part 4c: saving ----------
const SAVE_KEY = "threadCollectorSave2";

function saveGame() {
  const data = {
    picture: pictureSelect.value,
    slots: slotsSelect.value,
    cap: capSelect.value,
    sound: soundToggle.checked,
    wins: wins,
    progress: progress
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) {}
}

function loadGame() {
  try {
    const text = localStorage.getItem(SAVE_KEY);
    if (!text) return;
    const data = JSON.parse(text);
    if (data.picture !== undefined) pictureSelect.value = data.picture;
    if (data.slots !== undefined) slotsSelect.value = data.slots;
    if (data.cap !== undefined) capSelect.value = data.cap;
    if (data.sound !== undefined) soundToggle.checked = data.sound;
    wins = data.wins || 0;
    if (data.progress) {
      progress.done = data.progress.done || {};
      progress.layouts = data.progress.layouts || {};
    }
  } catch (e) {}
}

// ---------- Part 4d: playing ----------
function tapSpool(i) {
  if (gameOver) return;
  const sp = state.pile[i];
  if (!sp) return;
  const spoolEl = pileEl.querySelector('[data-index="' + i + '"]');

  if (!isOpenSpool(state.pile, state.cols, state.rows, i)) {
    statusEl.textContent = "That spool is covered. Pick one from the edge.";
    soundBlocked();
    shake(spoolEl);
    return;
  }
  if (freeSlotIndex(state) === -1) {
    statusEl.textContent = pulling
      ? "Slots are full! Wait for a spool to finish."
      : "All slots are full!";
    soundBlocked();
    shake(spoolEl);
    return;
  }

  // Save the position first, so Undo can come back to it
  history.push({ state: cloneState(state), moves: moves });
  moves++;
  statusEl.textContent = "";
  hintIndex = -1;

  selectSpool(state, i);
  soundPlace();
  renderSlots();
  renderPile(i % state.cols);
  updateInfo();
  startPulling();
}

// Pulls yarn one piece at a time. If it is already running,
// it simply carries on and also uses the newly picked spool.
function startPulling() {
  if (pulling) return;
  pulling = true;
  const myToken = ++pullToken;
  let count = 0;

  function tick() {
    if (myToken !== pullToken) return; // Undo or Restart stopped this loop

    const e = pullOne(state);
    if (e === null) {
      pulling = false;
      afterPulls();
      return;
    }

    count++;
    const from = pixelEls[e.pixel].getBoundingClientRect();
    pixelEls[e.pixel].classList.add("taken");
    flyYarn(e, from);
    if (e.finished) soundDone();
    else soundPull(count);
    renderSlots();
    updateInfo();
    setTimeout(tick, PULL_DELAY);
  }

  setTimeout(tick, 60);
}

function afterPulls() {
  if (state.left === 0) {
    win();
  } else if (freeSlotIndex(state) === -1) {
    gameOver = true;
    statusEl.textContent = "All slots are full and nothing can be pulled. Try Undo or Restart.";
    soundStuck();
  }
}

function win() {
  gameOver = true;
  wins++;

  const used = undosUsed + hintsUsed;
  const stars = used === 0 ? 3 : (used <= 3 ? 2 : 1);
  if (currentLevel >= 0 && stars > starsOf(currentLevel)) {
    progress.done[starKey(currentLevel)] = stars;
  }

  saveGame();
  updateStats();
  soundWin();
  const myLevel = levelId;
  setTimeout(function () {
    if (myLevel !== levelId || !gameOver) return;
    winStarsEl.textContent = currentLevel >= 0
      ? "★".repeat(stars) + "☆".repeat(3 - stars)
      : "";
    winMovesEl.textContent = "Undos used: " + undosUsed + " · Hints used: " + hintsUsed;
    if (currentLevel < 0) winNextBtn.textContent = "Next picture";
    else if (currentLevel + 1 < levels.length) winNextBtn.textContent = "Next level";
    else winNextBtn.textContent = "All levels";
    winEl.classList.remove("hidden");
  }, 600);
}

function undo() {
  if (history.length === 0 || state.left === 0) return;
  const snap = history.pop();
  state = snap.state;
  moves = snap.moves;
  gameOver = false;
  hintIndex = -1;
  statusEl.textContent = "";
  undosUsed++;

  pulling = false;
  pullToken++;      // stops the old pulling loop
  syncBoard();
  renderSlots();
  renderPile();
  updateInfo();
  startPulling();   // carries on from the restored position
}

function showHint(r) {
  if (r.result === "yes" && r.move !== null) {
    hintsUsed++;
    hintIndex = r.move;
    renderPile();
    statusEl.textContent = "Try the glowing spool.";
  } else if (r.result === "no") {
    statusEl.textContent = "No winning order exists from here. Try Undo.";
  } else {
    statusEl.textContent = "I can't find a win from here. It is probably lost. Try Undo.";
  }
}

function hint() {
  if (gameOver) return;
  statusEl.textContent = "Thinking...";
  setTimeout(function () {
    const copy = cloneState(state);
    settle(copy);
    if (copy.left === 0) {
      statusEl.textContent = "You are about to win!";
      return;
    }
    const r = solve(copy, 4000, 1500);
    if (r.result !== "unknown") {
      showHint(r);
      return;
    }
    statusEl.textContent = "Thinking harder...";
    setTimeout(function () {
      showHint(solve(copy, 40000, 4000));
    }, 30);
  }, 30);
}

// Plays the current layout from the beginning
function startPlay() {
  levelId++;
  state = cloneState(initial);
  history = [];
  moves = 0;
  pulling = false;
  pullToken++;
  gameOver = false;
  hintIndex = -1;
  winEl.classList.add("hidden");
  undosUsed = 0;
  hintsUsed = 0;
  levelInfoEl.textContent = currentLevel >= 0
    ? "Level " + (currentLevel + 1) + " of " + levels.length +
      (levels[currentLevel].pattern ? " · Pattern" : "")
    : "Free play (no stars)";
  statusEl.textContent = "";
  noteEl.textContent = proven
    ? "Checked: this layout can be won ✓"
    : "No winning order found in time. It may be impossible. Press New layout.";
  if (!proven) statusEl.textContent = "May be impossible. Open ⚙ and press New layout.";
  buildBoard();
  renderSlots();
  renderPile();
  updateInfo();
}

// Makes a spool layout for the chosen picture (or loads the level's layout)
function newLayout() {
  slotCount = Number(slotsSelect.value);
  capacity = Number(capSelect.value);
  if (currentLevel < 0) currentPic = pictures[Number(pictureSelect.value)];

  let made = generateState();
  // A pattern level that cannot be solved gets one more slot and tries again
  let extra = 0;
  while (!made.proven && currentLevel >= 0 && levels[currentLevel].pattern &&
         slotCount < 12 && extra < 2) {
    extra++;
    slotCount++;
    setSelect(slotsSelect, slotCount);
    retryBase = 0;
    made = generateState();
  }
  initial = made.state;
  proven = made.proven;
  if (currentLevel >= 0 && made.proven && made.attempt !== null) {
    progress.layouts[layoutKey()] = made.attempt;
  }
  saveGame();
  startPlay();
}

// Used when the player changes a setting: leave level mode
function freePlay() {
  currentLevel = -1;
  newLayout();
}

function nextPicture() {
  currentLevel = -1;
  pictureSelect.value = String((Number(pictureSelect.value) + 1) % pictures.length);
  newLayout();
}

// The "New layout" button
function shuffleButton() {
  if (currentLevel >= 0 && proven) {
    statusEl.textContent = "Levels have a fixed layout. Use Restart to try again.";
    return;
  }
  newLayout();
}

// Chooses a value in a drop-down list. If the list does not have it yet, it is added.
function setSelect(select, value) {
  const text = String(value);
  const has = Array.prototype.some.call(select.options, function (o) { return o.value === text; });
  if (!has) {
    const opt = document.createElement("option");
    opt.textContent = text;
    select.appendChild(opt);
  }
  select.value = text;
}

function startLevelNumber(i) {
  currentLevel = i;
  retryBase = 0;
  const lv = levels[i];
  if (lv.pattern) {
    // A pattern level: make the pattern, then measure how many slots it needs
    currentPic = makePattern(i + 1, lv.size);
    if (!lv.slots) lv.slots = testSlots(currentPic.rows, [0.6])[0];
    setSelect(slotsSelect, lv.slots);
    setSelect(capSelect, 4);
  } else {
    const picNo = pictures.findIndex(function (p) { return p.name === lv.pic; });
    pictureSelect.value = String(picNo);
    currentPic = pictures[picNo];
    setSelect(slotsSelect, lv.slots);
    setSelect(capSelect, lv.cap);
  }
  closeLevels();
  newLayout();
}

// ---------- Level list ----------
// A level is open if it is the first one, already won, or the one before it is won
function isUnlocked(i) {
  return i === 0 || starsOf(i) > 0 || starsOf(i - 1) > 0;
}

function openLevels() {
  levelsGrid.innerHTML = "";
  let totalStars = 0;

  levels.forEach(function (lv, i) {
    const stars = starsOf(i);
    totalStars += stars;
    const unlocked = isUnlocked(i);

    const b = document.createElement("button");
    b.className = "lvl";
    if (!unlocked) b.classList.add("locked");
    if (i === currentLevel) b.classList.add("current");
    if (lv.pattern) b.classList.add("pattern");
    b.textContent = unlocked ? String(i + 1) : "🔒";

    const small = document.createElement("small");
    small.textContent = "★".repeat(stars) || "\u00a0";
    b.appendChild(small);

    b.addEventListener("click", function () {
      if (unlocked) startLevelNumber(i);
    });
    levelsGrid.appendChild(b);
  });

  levelsTotalEl.textContent = "Stars: " + totalStars + " / " + levels.length * 3;
  levelsMenu.classList.remove("hidden");
}

function closeLevels() {
  levelsMenu.classList.add("hidden");
}

function resetProgress() {
  if (!confirm("Reset all level progress?")) return;
  progress = { done: {}, layouts: {} };
  saveGame();
  openLevels();
}

// The win card's button: next level, or next picture in free play
function nextAfterWin() {
  if (currentLevel < 0) {
    nextPicture();
  } else if (currentLevel + 1 < levels.length) {
    startLevelNumber(currentLevel + 1);
  } else {
    winEl.classList.add("hidden");
    openLevels();
  }
}

// ---------- Start ----------
pictures.forEach(function (p, i) {
  const opt = document.createElement("option");
  opt.value = i;
  opt.textContent = p.name;
  pictureSelect.appendChild(opt);
});

document.getElementById("undo").addEventListener("click", undo);
document.getElementById("hint").addEventListener("click", hint);
document.getElementById("restart").addEventListener("click", startPlay);
document.getElementById("shuffle").addEventListener("click", shuffleButton);
document.getElementById("nextPic").addEventListener("click", nextPicture);
document.getElementById("winNext").addEventListener("click", nextAfterWin);
document.getElementById("levelsBtn").addEventListener("click", openLevels);
document.getElementById("levelsClose").addEventListener("click", closeLevels);
document.getElementById("levelsReset").addEventListener("click", resetProgress);
pictureSelect.addEventListener("change", freePlay);
slotsSelect.addEventListener("change", freePlay);
capSelect.addEventListener("change", freePlay);

// The first level you haven't won yet
function firstUnfinishedLevel() {
  for (let i = 0; i < levels.length; i++) {
    if (!(starsOf(i) > 0)) return i;
  }
  return levels.length - 1;
}

function closeSettings() {
  settingsMenu.classList.add("hidden");
}

document.getElementById("settingsBtn").addEventListener("click", function () {
  settingsMenu.classList.remove("hidden");
});
document.getElementById("settingsClose").addEventListener("click", closeSettings);
document.getElementById("shuffle").addEventListener("click", closeSettings);
document.getElementById("nextPic").addEventListener("click", closeSettings);

// Fit the spool pile again if the screen changes (rotating, browser bars)
window.addEventListener("resize", fitPile);

levels = buildLevels();
loadGame();
updateStats();
startLevelNumber(firstUnfinishedLevel());