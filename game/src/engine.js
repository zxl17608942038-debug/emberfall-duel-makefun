// Emberfall Duel — rules engine. Pure state + moves; rendering lives elsewhere.
import { BY_ID, buildDeck } from "./cards.js";

let uid = 1;

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(ids, rand) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function side(name, hero, life, rand) {
  return {
    name, hero, life, maxLife: life, shield: 0,
    deck: shuffled(buildDeck(), rand).slice(0, 30),
    hand: [], board: [], discard: 0, fatigue: 0,
    lanterns: 0, maxLanterns: 0,
  };
}

export function newGame(seed = Date.now(), difficulty = "standard") {
  const rand = mulberry(seed);
  const foeLife = difficulty === "casual" ? 24 : difficulty === "fierce" ? 34 : 30;
  const g = {
    seed, difficulty, rand, turn: 1, phase: "title", // title | play | foe | over
    you: side("You", "Lantern Keeper", 30, rand),
    foe: side("Ash Warden", "Keeper of Cinders", foeLife, rand),
    winner: null, log: [], lastEvent: "",
  };
  draw(g, g.you, 4);
  draw(g, g.foe, difficulty === "fierce" ? 5 : 4);
  return g;
}

export function startDuel(g) {
  g.phase = "play";
  beginTurn(g, g.you);
  note(g, "Your lanterns flare. Play a card, then end your turn.");
}

function note(g, text) {
  g.lastEvent = text;
  g.log.unshift(text);
  g.log = g.log.slice(0, 6);
}

export function draw(g, s, n) {
  for (let i = 0; i < n; i++) {
    if (s.deck.length === 0) {
      s.fatigue += 1;
      hurtHero(g, s, s.fatigue);
      note(g, `${s.name} reach${s === g.you ? "" : "es"} into an empty deck — ${s.fatigue} fatigue.`);
      continue;
    }
    if (s.hand.length >= 8) { s.discard += 1; continue; }
    s.hand.push(s.deck.pop());
  }
}

function beginTurn(g, s) {
  s.maxLanterns = Math.min(3 + g.turn - 1, 8);
  s.lanterns = s.maxLanterns;
  for (const b of s.board) b.ready = true;
}

export function hurtHero(g, s, amount) {
  const blocked = Math.min(s.shield, amount);
  s.shield -= blocked;
  s.life -= amount - blocked;
  if (s.life <= 0 && !g.winner) {
    g.winner = s === g.you ? "foe" : "you";
    g.phase = "over";
  }
  return amount - blocked;
}

function applyKeywords(g, me, enemy, card) {
  for (const kw of card.kw) {
    const [word, num] = kw.split(" ");
    const n = Number(num || 0);
    if (word === "spark") hurtHero(g, enemy, n);
    if (word === "mend") me.life = Math.min(me.maxLife, me.life + n);
    if (word === "shield") me.shield += n;
    if (word === "draw") draw(g, me, n);
  }
}

// Play hand[index] for side `me`. Returns an error string, or null on success.
export function playCard(g, me, index) {
  const enemy = me === g.you ? g.foe : g.you;
  const card = BY_ID[me.hand[index]];
  if (!card) return "No card there.";
  if (card.cost > me.lanterns) return `Needs ${card.cost} lanterns — you have ${me.lanterns}.`;
  if (card.kind === "beast" && me.board.length >= 4) return "Your table is full (4 beasts).";
  me.hand.splice(index, 1);
  me.lanterns -= card.cost;
  if (card.kind === "beast") {
    me.board.push({
      uid: uid++, id: card.id, atk: card.atk, hp: card.hp, maxHp: card.hp,
      ready: card.kw.includes("swift"),
    });
  } else {
    me.discard += 1;
  }
  applyKeywords(g, me, enemy, card);
  note(g, `${me.name} play${me === g.you ? "" : "s"} ${card.name}.`);
  return null;
}

export function hasGuard(s) {
  return s.board.some((b) => BY_ID[b.id].kw.includes("guard"));
}

// Attacker beast uid (on me.board) strikes target: "hero" or a beast uid.
export function attack(g, me, attackerUid, target) {
  const enemy = me === g.you ? g.foe : g.you;
  const atk = me.board.find((b) => b.uid === attackerUid);
  if (!atk || !atk.ready) return "That beast cannot attack yet.";
  if (target === "hero") {
    if (hasGuard(enemy)) return "A Guard beast blocks the way — strike it first.";
    atk.ready = false;
    const dealt = hurtHero(g, enemy, atk.atk);
    note(g, `${BY_ID[atk.id].name} hits ${enemy.hero} for ${dealt}.`);
    return null;
  }
  const def = enemy.board.find((b) => b.uid === target);
  if (!def) return "That target is gone.";
  if (hasGuard(enemy) && !BY_ID[def.id].kw.includes("guard"))
    return "A Guard beast blocks the way — strike it first.";
  atk.ready = false;
  def.hp -= atk.atk;
  atk.hp -= def.atk;
  note(g, `${BY_ID[atk.id].name} clashes with ${BY_ID[def.id].name}.`);
  for (const s of [me, enemy]) {
    const dead = s.board.filter((b) => b.hp <= 0);
    s.discard += dead.length;
    s.board = s.board.filter((b) => b.hp > 0);
  }
  return null;
}

export function endTurn(g) {
  if (g.phase !== "play") return;
  g.phase = "foe";
  beginTurn(g, g.foe);
  draw(g, g.foe, 1);
}

// One AI decision per call so the UI can animate the Warden's turn step by step.
// Returns true while the foe still has moves.
export function foeStep(g) {
  const foe = g.foe, you = g.you;
  if (g.phase !== "foe" || g.winner) return false;
  // 1) Play the most expensive affordable card (spells when they finish or heal).
  let best = -1, bestCost = -1;
  foe.hand.forEach((id, i) => {
    const c = BY_ID[id];
    if (c.cost > foe.lanterns) return;
    if (c.kind === "beast" && foe.board.length >= 4) return;
    if (c.kind === "spell" && c.kw.some((k) => k.startsWith("mend")) && foe.life > foe.maxLife - 4) return;
    if (c.cost > bestCost) { bestCost = c.cost; best = i; }
  });
  if (best >= 0) { playCard(g, foe, best); return true; }
  // 2) Attack: trade into guards / killable beasts, otherwise go for the hero.
  const ready = foe.board.find((b) => b.ready);
  if (ready) {
    const guards = you.board.filter((b) => BY_ID[b.id].kw.includes("guard"));
    const pool = guards.length ? guards : you.board;
    const killable = pool.filter((b) => b.hp <= ready.atk)
      .sort((a, b) => b.atk - a.atk)[0];
    if (killable && (guards.length || killable.atk >= 3 || you.life > 12)) {
      attack(g, foe, ready.uid, killable.uid);
    } else if (guards.length) {
      attack(g, foe, ready.uid, guards[0].uid);
    } else {
      attack(g, foe, ready.uid, "hero");
    }
    return true;
  }
  // 3) Done: hand the lanterns back.
  g.turn += 1;
  g.phase = "play";
  beginTurn(g, you);
  draw(g, you, 1);
  note(g, `Turn ${g.turn}. Your move, Keeper.`);
  return false;
}
