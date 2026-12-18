// Emberfall Duel — the card pool.
// Four suits, told apart by colour AND shape: Ember (flame), Tide (drop),
// Thorn (leaf) and Star (spark). Every card is original to this game.

export const SUITS = {
  ember: { name: "Ember", glyph: "▲", color: "#ff7a3c", deep: "#7a2d10" },
  tide:  { name: "Tide",  glyph: "●", color: "#3cb6ff", deep: "#0d3f63" },
  thorn: { name: "Thorn", glyph: "◆", color: "#63d97a", deep: "#174d28" },
  star:  { name: "Star",  glyph: "✦", color: "#c39bff", deep: "#3d2366" },
};

// kind: "beast" (stays on the table) or "spell" (one bright moment).
// kw: guard = enemies must strike it first; swift = may attack at once;
// spark N = deal N to the enemy hero when played; mend N = heal your hero;
// draw N = draw N cards; shield N = your hero gains N shield.
export const CARDS = [
  { id: "cinderpup",   name: "Cinder Pup",      suit: "ember", cost: 1, kind: "beast", atk: 2, hp: 1, kw: ["swift"],        text: "Swift. First to the fire." },
  { id: "lanternimp",  name: "Lantern Imp",     suit: "ember", cost: 2, kind: "beast", atk: 2, hp: 3, kw: ["spark 1"],      text: "Spark 1: singe the enemy hero." },
  { id: "ashwarden",   name: "Ash Warden",      suit: "ember", cost: 3, kind: "beast", atk: 2, hp: 5, kw: ["guard"],        text: "Guard. It holds the gate." },
  { id: "pyrefox",     name: "Pyre Fox",        suit: "ember", cost: 4, kind: "beast", atk: 5, hp: 3, kw: ["swift"],        text: "Swift. Nine tails, one match." },
  { id: "magmagolem",  name: "Magma Golem",     suit: "ember", cost: 6, kind: "beast", atk: 6, hp: 7, kw: ["guard"],        text: "Guard. Slow river of stone." },
  { id: "kindle",      name: "Kindle",          suit: "ember", cost: 1, kind: "spell", kw: ["spark 2"],                    text: "Deal 2 to the enemy hero." },
  { id: "flareup",     name: "Flare Up",        suit: "ember", cost: 3, kind: "spell", kw: ["spark 4"],                    text: "Deal 4 to the enemy hero." },
  { id: "tidecaller",  name: "Tide Caller",     suit: "tide",  cost: 2, kind: "beast", atk: 1, hp: 4, kw: ["draw 1"],       text: "Draw a card when played." },
  { id: "reefknight",  name: "Reef Knight",     suit: "tide",  cost: 3, kind: "beast", atk: 3, hp: 4, kw: ["guard"],        text: "Guard. Coral plate, salt oath." },
  { id: "mistserpent", name: "Mist Serpent",    suit: "tide",  cost: 5, kind: "beast", atk: 5, hp: 5, kw: ["swift"],        text: "Swift. It arrives as weather." },
  { id: "deepwhale",   name: "Deep Lantern Whale", suit: "tide", cost: 7, kind: "beast", atk: 7, hp: 8, kw: ["draw 1"],    text: "Draw a card when played." },
  { id: "undertow",    name: "Undertow",        suit: "tide",  cost: 2, kind: "spell", kw: ["draw 2"],                     text: "Draw 2 cards." },
  { id: "secondwind",  name: "Second Wind",    suit: "tide",  cost: 2, kind: "spell", kw: ["mend 5"],                     text: "Heal your hero for 5." },
  { id: "briarwolf",   name: "Briar Wolf",      suit: "thorn", cost: 2, kind: "beast", atk: 3, hp: 2, kw: [],               text: "It hunts by moonlight." },
  { id: "mossbear",    name: "Moss Bear",       suit: "thorn", cost: 4, kind: "beast", atk: 3, hp: 6, kw: ["guard", "mend 2"], text: "Guard. Heal 2 when played." },
  { id: "thornstag",   name: "Thorn Stag",      suit: "thorn", cost: 5, kind: "beast", atk: 6, hp: 4, kw: [],               text: "Antlers full of spring." },
  { id: "elderpine",   name: "Elder Pine",      suit: "thorn", cost: 6, kind: "beast", atk: 4, hp: 9, kw: ["guard"],        text: "Guard. Older than the road." },
  { id: "regrowth",    name: "Regrowth",        suit: "thorn", cost: 3, kind: "spell", kw: ["mend 7"],                     text: "Heal your hero for 7." },
  { id: "stargazer",   name: "Star Gazer",      suit: "star",  cost: 2, kind: "beast", atk: 2, hp: 2, kw: ["shield 3"],     text: "Gain 3 shield when played." },
  { id: "cometcat",    name: "Comet Cat",      suit: "star",  cost: 3, kind: "beast", atk: 4, hp: 2, kw: ["swift"],        text: "Swift. It chases its own tail of light." },
  { id: "voidoracle",  name: "Void Oracle",     suit: "star",  cost: 5, kind: "beast", atk: 4, hp: 6, kw: ["draw 1", "shield 2"], text: "Draw 1. Gain 2 shield." },
  { id: "nova",        name: "Nova Bloom",      suit: "star",  cost: 5, kind: "spell", kw: ["spark 6"],                    text: "Deal 6 to the enemy hero." },
  { id: "aegis",       name: "Aegis of Dawn",   suit: "star",  cost: 2, kind: "spell", kw: ["shield 6"],                   text: "Gain 6 shield." },
];

export const BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// A 26-card deck: two copies of most cards, one of the giants.
export function buildDeck() {
  const deck = [];
  for (const card of CARDS) {
    deck.push(card.id);
    if (card.cost <= 5) deck.push(card.id);
  }
  return deck; // 23 + 18 = 41 -> trimmed by the engine to a shuffled 30
}
