// Emberfall Duel — input, turn flow and screenshot states.
import { BY_ID } from "./cards.js";
import { newGame, startDuel, playCard, attack, endTurn, foeStep } from "./engine.js";
import { render } from "./render.js";
import { sfx, toggleMute } from "./audio.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const ui = { selected: null, message: "", difficulty: "standard", muted: false };
let g = newGame(Number(params.get("seed") || Date.now()), ui.difficulty);
let foeTimer = null;

function show(message = "") {
  ui.message = message;
  render(app, g, ui);
}

function fresh(difficulty = ui.difficulty) {
  clearTimeout(foeTimer);
  ui.difficulty = difficulty;
  ui.selected = null;
  g = newGame(Date.now(), difficulty);
  show();
}

function begin() {
  startDuel(g);
  sfx.turn();
  show();
}

function afterMove() {
  ui.selected = null;
  if (g.phase === "over") (g.winner === "you" ? sfx.win : sfx.lose)();
  show();
}

function tryPlay(index) {
  if (g.phase !== "play") return;
  const card = BY_ID[g.you.hand[index]];
  const err = playCard(g, g.you, index);
  if (err) { show(err); return; }
  (card.kind === "spell" ? sfx.spell : sfx.play)();
  afterMove();
}

function tryAttack(target) {
  if (ui.selected == null) return;
  const err = attack(g, g.you, ui.selected, target);
  if (err) { show(err); return; }
  sfx.hit();
  afterMove();
}

function runFoe() {
  foeTimer = setTimeout(() => {
    const more = foeStep(g);
    sfx.draw();
    if (g.phase === "over") { afterMove(); return; }
    show();
    if (more) runFoe();
    else sfx.turn();
  }, 780);
}

function doEndTurn() {
  if (g.phase !== "play") return;
  ui.selected = null;
  endTurn(g);
  show("The Ash Warden stirs…");
  runFoe();
}

app.addEventListener("click", (e) => {
  const diff = e.target.closest("[data-diff]");
  if (diff) { fresh(diff.dataset.diff); return; }
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (act === "start") return begin();
  if (act === "again" || act === "restart") { fresh(); return; }
  if (act === "end") return doEndTurn();
  if (act === "mute") { ui.muted = toggleMute(); show(); return; }
  if (act === "attack-hero") return tryAttack("hero");
  const handEl = e.target.closest("[data-hand]");
  if (handEl) return tryPlay(Number(handEl.dataset.hand));
  const beastEl = e.target.closest("[data-beast]");
  if (!beastEl || g.phase !== "play") return;
  const uid = Number(beastEl.dataset.beast);
  if (g.you.board.some((b) => b.uid === uid)) {
    const beast = g.you.board.find((b) => b.uid === uid);
    ui.selected = beast.ready ? (ui.selected === uid ? null : uid) : null;
    show(beast.ready
      ? `${BY_ID[beast.id].name} is ready — click an enemy beast or the Warden.`
      : `${BY_ID[beast.id].name} is still gathering light.`);
  } else if (ui.selected != null) {
    tryAttack(uid);
  }
});

document.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "m") { ui.muted = toggleMute(); show(); return; }
  if (k === "r" && g.phase !== "title") { fresh(); return; }
  if (g.phase === "title" && (k === "enter" || k === " ")) { begin(); return; }
  if (g.phase === "over" && k === "enter") { fresh(); return; }
  if (g.phase !== "play") return;
  if (k === "e" || k === "enter") return doEndTurn();
  if (k === "escape") { ui.selected = null; show(); return; }
  const n = Number(k);
  if (n >= 1 && n <= 8) tryPlay(n - 1);
});

// Screenshot states (?shot=title|table|win|loss): real game states, seeded,
// arranged mid-duel so every required element is on the table at once.
function shotState(kind) {
  g = newGame(20261218, "standard");
  if (kind === "title") { show(); return; }
  startDuel(g);
  g.turn = 5;
  g.you.life = 21; g.you.shield = 3; g.you.lanterns = 5; g.you.maxLanterns = 7;
  g.foe.life = 16; g.foe.shield = 2; g.foe.lanterns = 2; g.foe.maxLanterns = 7;
  const beast = (id, hp, ready) => ({ uid: Math.floor(Math.random() * 1e9), id, atk: BY_ID[id].atk, hp, maxHp: BY_ID[id].hp, ready });
  g.you.board = [beast("ashwarden", 4, true), beast("pyrefox", 3, true), beast("stargazer", 2, false)];
  g.foe.board = [beast("reefknight", 3, false), beast("briarwolf", 2, false), beast("cometcat", 1, false)];
  g.you.hand = ["magmagolem", "flareup", "tidecaller", "thornstag", "aegis"];
  g.foe.hand = ["kindle", "mossbear", "nova", "undertow"];
  g.you.deck = g.you.deck.slice(0, 14);
  g.foe.deck = g.foe.deck.slice(0, 15);
  g.lastEvent = "Pyre Fox is ready — a Guard Reef Knight blocks the Warden.";
  ui.selected = g.you.board[1].uid;
  if (kind === "win") { g.phase = "over"; g.winner = "you"; g.foe.life = 0; g.you.life = 14; }
  if (kind === "loss") { g.phase = "over"; g.winner = "foe"; g.you.life = 0; g.foe.life = 9; }
  show();
}

if (params.get("shot")) shotState(params.get("shot"));
else show();
