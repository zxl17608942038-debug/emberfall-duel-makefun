// Emberfall Duel — DOM rendering. The table is rebuilt from state each frame;
// cards are real buttons/divs so keyboard and mouse both drive the same duel.
import { BY_ID, SUITS } from "./cards.js";

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function lanternRow(s) {
  let out = "";
  for (let i = 0; i < s.maxLanterns; i++)
    out += `<span class="${i < s.lanterns ? "" : "spent"}">✦</span>`;
  return `<span class="lanterns" title="Lanterns (energy)">${out || "✦"}</span> <b>${s.lanterns}/${s.maxLanterns}</b>`;
}

function heroBar(s, isFoe, targetable) {
  return `<div class="bar">
    <div class="portrait ${isFoe ? "foe" : ""} ${targetable ? "targetable" : ""}"
         ${targetable ? 'data-act="attack-hero" role="button" tabindex="0" aria-label="Attack the Ash Warden"' : ""}
         title="${esc(s.hero)}">${isFoe ? "♟" : "✦"}</div>
    <div class="who"><b>${esc(s.hero)}</b><span>${isFoe ? "the Ash Warden, across the table" : "you, the Lantern Keeper"}</span></div>
    <div class="life">♥ ${s.life}<small> / ${s.maxLife}</small></div>
    ${s.shield ? `<div class="shield">◆ ${s.shield} shield</div>` : ""}
    <div>${lanternRow(s)}</div>
    <div class="piles">deck <b>${s.deck.length}</b> · hand <b>${s.hand.length}</b><br>discard <b>${s.discard}</b></div>
  </div>`;
}

export function cardFace(card, extra = "", inner = "") {
  const suit = SUITS[card.suit];
  const stats = card.kind === "beast"
    ? `<div class="stats"><span class="atk">⚔ ${card.atk}</span><span class="hp">♥ ${card.hp}</span></div>`
    : `<div class="stats"><span style="font-size:15px;color:${suit.color}">✦ SPELL</span></div>`;
  return `<div class="card ${extra}" style="--suit:${suit.color};--deep:${suit.deep}"
      title="${esc(card.name)} — ${esc(card.text)}">
    <div class="cost">${card.cost}</div>${inner}
    <div class="art">${suit.glyph}</div>
    <h3>${esc(card.name)}</h3>
    <div class="suitline">${suit.glyph} ${suit.name} ${card.kind}</div>
    <p>${esc(card.text)}</p>${stats}</div>`;
}

function beastFace(beast, extra) {
  const card = BY_ID[beast.id];
  const suit = SUITS[card.suit];
  const kw = card.kw.filter((k) => k === "guard" || k === "swift")
    .map((k) => `<div class="kw">${k}</div>`).join("");
  return `<div class="card ${extra}" style="--suit:${suit.color};--deep:${suit.deep}"
      data-beast="${beast.uid}" title="${esc(card.name)} — ${esc(card.text)}">
    <div class="cost">${card.cost}</div>
    <div class="art">${suit.glyph}</div>
    <h3>${esc(card.name)}</h3>
    <div class="suitline">${suit.glyph} ${suit.name}</div>${kw}
    <div class="stats"><span class="atk">⚔ ${beast.atk}</span>
    <span class="hp ${beast.hp < beast.maxHp ? "hurt" : ""}">♥ ${beast.hp}</span></div></div>`;
}

function boardRow(s, ui, mine) {
  const cells = s.board.map((b) => {
    let cls = "";
    if (mine && ui.phase === "play" && b.ready) cls = ui.selected === b.uid ? "selected" : "ready";
    if (mine && !b.ready) cls = "sleeping";
    if (!mine && ui.selected != null) cls = "targetable";
    return beastFace(b, cls);
  });
  while (cells.length < 4) cells.push(`<div class="slot">✦</div>`);
  return `<div class="board">${cells.join("")}</div>`;
}

export function render(app, g, ui) {
  const foeTargetable = ui.selected != null && g.phase === "play";
  const hand = g.you.hand.map((id, i) => {
    const card = BY_ID[id];
    const afford = card.cost <= g.you.lanterns && g.phase === "play";
    return `<div data-hand="${i}" role="button" tabindex="0" aria-label="Play ${esc(card.name)}">
      ${cardFace(card, afford ? "" : "unaffordable", `<div class="key">${i + 1}</div>`)}</div>`;
  }).join("");
  const backs = g.foe.hand.map(() => `<div class="back">✦</div>`).join("");

  let overlay = "";
  if (g.phase === "title") {
    overlay = `<div class="overlay"><div class="panel">
      <div class="flames">▲ ● ◆ ✦</div>
      <h1>EMBERFALL</h1><h2>a lantern duel in four suits</h2>
      <div class="suitsrow">${Object.values(SUITS).map((s) =>
        `<span style="color:${s.color};border-color:${s.color}">${s.glyph} ${s.name}</span>`).join("")}</div>
      <div class="rules">
        <b>Light your lanterns</b> — each turn they refill and grow (up to 8).
        Spend them on beasts and spells from your hand.<br>
        <b>Strike</b> — a beast attacks from the turn after it lands
        (<b>Swift</b> beasts strike at once); <b>Guard</b> beasts must be fought first.
        Beasts trade damage when they clash.<br>
        <b>Win</b> by bringing the Ash Warden's ♥ life to zero — before yours goes out.
      </div>
      <div class="diffs">${["casual", "standard", "fierce"].map((d) =>
        `<button class="ghost" data-diff="${d}" aria-pressed="${ui.difficulty === d}">${d[0].toUpperCase() + d.slice(1)}</button>`).join("")}</div>
      <button class="big" data-act="start">✦ Begin the duel</button>
      <p style="margin-top:14px;color:var(--dim);font-size:13.5px">Mouse or keys 1–8 to play · click a glowing beast, then its target · E ends turn · M mutes</p>
    </div></div>`;
  } else if (g.phase === "over") {
    const won = g.winner === "you";
    overlay = `<div class="overlay"><div class="panel">
      <div class="flames">${won ? "✦ ▲ ✦" : "● ◆ ●"}</div>
      <h1 class="verdict">${won ? "DAWN BREAKS" : "THE LANTERNS DIM"}</h1>
      <h2>${won ? "You win — the Ash Warden bows out." : "You lose — the Warden keeps the ashes."}</h2>
      <div class="score">Final life — You ♥ ${Math.max(0, g.you.life)} · Ash Warden ♥ ${Math.max(0, g.foe.life)}<br>
      Duel lasted ${g.turn} turns on ${g.difficulty}.</div>
      <button class="big" data-act="again">↻ Duel again</button>
    </div></div>`;
  }

  app.innerHTML = `
    ${heroBar(g.foe, true, foeTargetable)}
    <div class="hand foehand" aria-label="Opponent hand">${backs}</div>
    ${boardRow(g.foe, ui, false)}
    <div class="strip">
      <div class="turn">${g.phase === "foe" ? "Warden's turn" : `Turn ${g.turn} — your move`}</div>
      <div class="event">${esc(ui.message || g.lastEvent)}</div>
      <button data-act="end" ${g.phase === "play" ? "" : "disabled"}>End turn</button>
    </div>
    ${boardRow(g.you, ui, true)}
    <div class="hand" aria-label="Your hand">${hand || '<div class="slot" style="width:118px;height:120px">no cards</div>'}</div>
    ${heroBar(g.you, false, false)}
    <div class="footer">
      <div class="hint"><b>1–8</b> play a card · click a <b style="color:#7dff8a">glowing beast</b> then a target · <b>E</b> end turn · <b>R</b> restart · <b>M</b> ${ui.muted ? "unmute" : "mute"}</div>
      <button class="ghost" data-act="mute">${ui.muted ? "🔇 sound off" : "🔊 sound on"}</button>
      <button class="ghost" data-act="restart">↻ restart</button>
    </div>${overlay}`;
}
