// Run state: the keeper, her deck, the tower map, and everything gathered on
// the climb. Pure data plus small helpers — rendering and combat live in
// their own modules and read from here.

import { CARDS, DRAFT_POOL, EVENTS, POTIONS, RELICS, STARTER_DECK } from './data.js';
import { makeRng } from './rng.js';

export const FLOORS = 9; // climbable rows under the lamp room

let uidCounter = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uidCounter++, id, upgraded };
}

export function cardDef(card) {
  return CARDS[card.id];
}

export function cardFx(card) {
  const def = CARDS[card.id];
  return card.upgraded && def.up ? { ...def.fx, ...def.up } : def.fx;
}

export function cardName(card) {
  return CARDS[card.id].name + (card.upgraded ? '+' : '');
}

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed,
    rng,
    hp: 72,
    maxHp: 72,
    gold: 55,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    potions: ['ember_draught'],
    map: generateMap(rng),
    position: null, // node id the keeper stands on; null = flooded base
    visited: [],
    floor: 0,
    fightsWon: 0,
    elitesWon: 0,
    cardsDrafted: 0,
    startedAt: Date.now(),
    over: false,
    won: false,
  };
  return run;
}

// The tower: FLOORS rows of rooms, each row wired to the next, and one lamp
// room (the boss) above them all. Node kinds are dealt by row so the climb
// has a shape: gentle fights low down, elites and the merchant higher,
// a rest landing just under the boss.
export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < FLOORS; r++) {
    const width = r === 0 ? 3 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({ id: `n${r}-${i}`, row: r, col: i, kind: 'battle', next: [], x: 0, y: 0 });
    }
    rows.push(row);
  }
  const boss = { id: 'boss', row: FLOORS, col: 0, kind: 'boss', next: [], x: 0.5, y: 0 };
  rows.push([boss]);

  // Wire each room upward to one or two rooms in the row above, favouring
  // near neighbours so paths cross without teleporting across the tower.
  for (let r = 0; r < FLOORS; r++) {
    const here = rows[r];
    const above = rows[r + 1];
    for (const node of here) {
      const frac = here.length === 1 ? 0.5 : node.col / (here.length - 1);
      const sorted = above
        .map((n) => ({ n, d: Math.abs((above.length === 1 ? 0.5 : n.col / (above.length - 1)) - frac) }))
        .sort((a, b) => a.d - b.d);
      node.next.push(sorted[0].n.id);
      if (above.length > 1 && rng.chance(0.55)) node.next.push(sorted[1].n.id);
    }
    // No orphan rooms: every room above needs at least one stair up to it.
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        const frac = above.length === 1 ? 0.5 : up.col / (above.length - 1);
        const nearest = here
          .slice()
          .sort((a, b) => Math.abs(a.col / Math.max(1, here.length - 1) - frac) - Math.abs(b.col / Math.max(1, here.length - 1) - frac))[0];
        nearest.next.push(up.id);
      }
    }
    for (const node of here) node.next = [...new Set(node.next)];
  }

  // Deal room kinds.
  for (let r = 0; r < FLOORS; r++) {
    for (const node of rows[r]) {
      if (r === 0) node.kind = 'battle';
      else if (r === FLOORS - 1) node.kind = rng.chance(0.75) ? 'rest' : 'shop';
      else {
        node.kind = rng.weighted([
          ['battle', 46],
          ['event', 16],
          ['rest', 12],
          ['shop', 10],
          ['treasure', 6],
          ['elite', r >= 3 ? 12 : 0],
        ]);
      }
    }
  }
  // Guarantee one merchant and one elite somewhere in the middle floors,
  // but never more than three elites — the tower is cruel, not impossible.
  ensureKind(rows, rng, 'shop', 2, 6);
  ensureKind(rows, rng, 'elite', 3, 7);
  let elites = rows.flat().filter((n) => n.kind === 'elite');
  while (elites.length > 3) {
    elites.pop().kind = 'battle';
    elites = rows.flat().filter((n) => n.kind === 'elite');
  }

  // Layout coordinates as fractions of the map panel; jitter keeps the
  // tower from looking like graph paper.
  for (let r = 0; r <= FLOORS; r++) {
    const row = rows[r];
    row.forEach((node, i) => {
      node.x = row.length === 1 ? 0.5 : 0.14 + (0.72 * i) / (row.length - 1);
      node.x += r === FLOORS ? 0 : (rng.next() - 0.5) * 0.05;
      node.y = 1 - r / FLOORS;
    });
  }
  return { rows, byId: Object.fromEntries(rows.flat().map((n) => [n.id, n])) };
}

function ensureKind(rows, rng, kind, loRow, hiRow) {
  const band = rows.slice(loRow, hiRow + 1).flat();
  if (band.some((n) => n.kind === kind)) return;
  const candidates = band.filter((n) => n.kind === 'battle' || n.kind === 'event');
  if (candidates.length) rng.pick(candidates).kind = kind;
}

export function reachableNodes(run) {
  if (!run.position) return run.map.rows[0].map((n) => n.id);
  return run.map.byId[run.position].next;
}

// ---- rewards and shops ---------------------------------------------------------

export function rollDraft(run, count = 3, rareBoost = 0) {
  const picks = [];
  const pool = DRAFT_POOL.slice();
  while (picks.length < count && pool.length) {
    const rarity = run.rng.weighted([
      ['common', 58],
      ['uncommon', 32],
      ['rare', 10 + rareBoost],
    ]);
    const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity);
    const id = run.rng.pick(ofRarity.length ? ofRarity : pool);
    picks.push(id);
    pool.splice(pool.indexOf(id), 1);
  }
  return picks;
}

export function rollRelic(run) {
  const owned = new Set(run.relics);
  const left = Object.keys(RELICS).filter((id) => !owned.has(id));
  return left.length ? run.rng.pick(left) : null;
}

export function rollPotion(run) {
  return run.rng.pick(Object.keys(POTIONS));
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  const hook = RELICS[id].hook;
  if (hook.maxHp) {
    run.maxHp += hook.maxHp;
    run.hp += hook.maxHp;
  }
}

export function relicHook(run, key) {
  let total = 0;
  for (const id of run.relics) total += RELICS[id].hook[key] ?? 0;
  return total;
}

export function makeShop(run) {
  const cards = rollDraft(run, 5, 6).map((id) => ({
    kind: 'card',
    id,
    price: { common: 45, uncommon: 75, rare: 150 }[CARDS[id].rarity] + run.rng.int(-6, 10),
    sold: false,
  }));
  const relicId = rollRelic(run);
  const potionId = rollPotion(run);
  return {
    cards,
    relic: relicId ? { kind: 'relic', id: relicId, price: 165 + run.rng.int(-15, 25), sold: false } : null,
    potion: { kind: 'potion', id: potionId, price: 48 + run.rng.int(-6, 10), sold: false },
    removalPrice: 75,
    removed: false,
  };
}

export function pickEvent(run) {
  return run.rng.pick(EVENTS);
}

// Apply an event outcome descriptor; returns a list of human-readable lines
// for the result panel. Card drafts and relics are handed back as flags for
// the caller to present, since they need a choice screen.
export function applyEventFx(run, fx) {
  const lines = [];
  const flags = {};
  if (fx.hurt) {
    run.hp = Math.max(1, run.hp - fx.hurt);
    lines.push(`Lost ${fx.hurt} health.`);
  }
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed;
    lines.push(`Healed ${healed} health.`);
  }
  if (fx.maxHp) {
    run.maxHp += fx.maxHp;
    run.hp += fx.maxHp;
    lines.push(`Max health +${fx.maxHp}.`);
  }
  if (fx.gold) {
    run.gold += fx.gold;
    lines.push(`Gained ${fx.gold} gold.`);
  }
  if (fx.potion) {
    if (run.potions.length < 2) {
      const id = rollPotion(run);
      run.potions.push(id);
      lines.push(`Gained ${POTIONS[id].name}.`);
    } else {
      run.gold += 30;
      lines.push('Potion belt full — took 30 gold instead.');
    }
  }
  if (fx.upgradeRandom) {
    const candidates = run.deck.filter((c) => !c.upgraded);
    if (candidates.length) {
      const card = run.rng.pick(candidates);
      card.upgraded = true;
      lines.push(`Upgraded ${cardName(card)}.`);
    }
  }
  if (fx.removeRandom && run.deck.length > 5) {
    const idx = run.rng.int(0, run.deck.length - 1);
    const [gone] = run.deck.splice(idx, 1);
    lines.push(`Gave up ${cardName(gone)}.`);
  }
  if (fx.card) flags.draft = true;
  if (fx.relic) flags.relic = rollRelic(run);
  return { lines, flags };
}
