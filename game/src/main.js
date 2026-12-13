// Emberline Ascent — boot, screen flow and input. The engine modules hold
// the rules; this file holds the keeper's journey between screens and turns
// clicks and keys into engine calls. `?shot=<scene>&seed=<n>` renders a
// fixed mid-run moment for screenshots; `?seed=<n>` starts a seeded climb.

import { ENCOUNTERS, POTIONS } from './data.js';
import {
  applyEventFx, gainRelic, makeCard, makeShop, newRun, pickEvent,
  relicHook, rollDraft, rollPotion, rollRelic,
} from './state.js';
import { endTurn, fightGold, needsTarget, playCard, startCombat, usePotion } from './combat.js';
import {
  combatScreen, deckOverlay, endScreen, eventScreen, mapScreen,
  restScreen, rewardScreen, shopScreen, titleScreen, topBar,
} from './render.js';
import { isMuted, sfx, toggleMute } from './audio.js';

const stage = document.getElementById('stage');

const ui = {
  screen: 'title',
  run: null,
  combat: null,
  selectedCard: null,
  selectedPotion: null,
  reward: null,
  shop: null,
  event: null,
  eventResult: null,
  restMode: null,
  overlay: null,
  muted: false,
  shot: null,
};

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function render() {
  let html = '';
  if (ui.screen === 'title') html = titleScreen();
  else {
    html = topBar(ui.run, ui);
    if (ui.screen === 'map') html += mapScreen(ui.run);
    else if (ui.screen === 'combat') html += combatScreen(ui.run, ui.combat, ui);
    else if (ui.screen === 'reward') html += rewardScreen(ui.run, ui.reward);
    else if (ui.screen === 'shop') html += shopScreen(ui.run, ui.shop);
    else if (ui.screen === 'rest') html += restScreen(ui.run, ui);
    else if (ui.screen === 'event') html += eventScreen(ui.run, ui.event, ui.eventResult);
    else if (ui.screen === 'end') html += endScreen(ui.run, ui.run.won);
    if (ui.overlay) html += deckOverlay(ui.run, ui);
  }
  stage.innerHTML = html;
}

// ---- fx floaters ---------------------------------------------------------------

function showFx(events) {
  for (const ev of events) {
    const anchor = ev.who === 'player'
      ? stage.querySelector('[data-anchor="player"]')
      : stage.querySelector(`[data-anchor="enemy-${ev.uid}"]`);
    if (!anchor) continue;
    if (ev.type === 'hit' || ev.type === 'burnTick') {
      anchor.classList.add('shaking');
      setTimeout(() => anchor.classList.remove('shaking'), 380);
      if (ev.amount > 0) floatText(anchor, `-${ev.amount}`, ev.type === 'burnTick' ? 'fx-burn' : 'fx-dmg');
      else if (ev.blocked > 0) floatText(anchor, 'Blocked', 'fx-block');
      if (ev.who === 'player' && ev.amount > 0) sfx.hurt(); else sfx.hit();
    } else if (ev.type === 'block') {
      floatText(anchor, `+${ev.amount} Ward`, 'fx-block');
      sfx.block();
    } else if (ev.type === 'burn' && ev.amount > 0) {
      floatText(anchor, `Burn +${ev.amount}`, 'fx-burn');
      sfx.burn();
    } else if (ev.type === 'chill') {
      floatText(anchor, `Chill +${ev.amount}`, 'fx-chill');
    } else if (ev.type === 'surge') {
      floatText(anchor, `Surge +${ev.amount}`, 'fx-surge');
    } else if (ev.type === 'heal' && ev.amount > 0) {
      floatText(anchor, `+${ev.amount}`, 'fx-heal');
    } else if (ev.type === 'die') {
      sfx.die();
    } else if (ev.type === 'power') {
      floatText(anchor, 'Power!', 'fx-surge');
      sfx.power();
    }
  }
}

function floatText(anchor, text, cls) {
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${38 + Math.random() * 24}%`;
  anchor.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

// ---- run flow --------------------------------------------------------------------

function startRun(seed) {
  ui.run = newRun(seed);
  ui.combat = null;
  ui.screen = 'map';
  ui.overlay = null;
  render();
}

function encounterFor(node) {
  const run = ui.run;
  if (node.kind === 'boss') return ENCOUNTERS.boss[0];
  if (node.kind === 'elite') return run.rng.pick(ENCOUNTERS.elite);
  const band = node.row <= 2 ? 'early' : node.row <= 5 ? 'mid' : 'late';
  return run.rng.pick(ENCOUNTERS[band]);
}

function enterNode(node) {
  const run = ui.run;
  run.position = node.id;
  run.floor = node.row;
  run.visited.push(node.id);
  ui.selectedCard = null;
  ui.selectedPotion = null;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    ui.combat = startCombat(run, encounterFor(node));
    ui.screen = 'combat';
    if (node.kind === 'boss') sfx.bell();
  } else if (node.kind === 'rest') {
    ui.restMode = null;
    ui.screen = 'rest';
  } else if (node.kind === 'shop') {
    ui.shop = makeShop(run);
    ui.screen = 'shop';
  } else if (node.kind === 'event') {
    ui.event = pickEvent(run);
    ui.eventResult = null;
    ui.screen = 'event';
  } else if (node.kind === 'treasure') {
    const gold = 45 + run.rng.int(0, 35);
    run.gold += gold;
    const relic = rollRelic(run);
    if (relic) gainRelic(run, relic);
    ui.reward = {
      title: 'A Keeper\'s Cache',
      sub: 'Oilcloth, twine, and things the last keeper meant to come back for.',
      gold, relic, draft: null,
    };
    ui.screen = 'reward';
    sfx.coin();
  }
  render();
}

function afterCombat() {
  const run = ui.run;
  const combat = ui.combat;
  if (combat.over === 'lost') {
    run.over = true;
    run.won = false;
    ui.screen = 'end';
    sfx.lose();
    render();
    return;
  }
  run.fightsWon++;
  const wasBoss = combat.enemies.some((e) => e.tier === 'boss');
  const wasElite = combat.enemies.some((e) => e.tier === 'elite');
  if (wasElite) run.elitesWon++;
  if (wasBoss) {
    run.over = true;
    run.won = true;
    ui.screen = 'end';
    sfx.win();
    render();
    return;
  }
  const gold = fightGold(run, combat);
  run.gold += gold;
  const healed = Math.min(run.maxHp - run.hp, relicHook(run, 'healAfterFight'));
  run.hp += healed;
  let relic = null;
  if (wasElite) {
    relic = rollRelic(run);
    if (relic) gainRelic(run, relic);
  }
  let potion = null;
  if (run.potions.length < 2 && run.rng.chance(0.35)) {
    potion = rollPotion(run);
    run.potions.push(potion);
  }
  ui.reward = {
    title: wasElite ? 'The elite unravels' : 'The way up is clear',
    sub: wasElite
      ? 'It guarded its hoard to the last wisp. The hoard is yours now.'
      : 'Steam, silence, and whatever the wraiths were guarding.',
    gold,
    relic,
    potion,
    healed: healed || null,
    draft: rollDraft(run, 3, wasElite ? 14 : 0),
  };
  ui.screen = 'reward';
  sfx.coin();
  render();
}

function resolveCombatEnd() {
  if (ui.combat?.over) setTimeout(afterCombat, 950);
}

// ---- actions -----------------------------------------------------------------------

const actions = {
  start() {
    sfx.click();
    startRun((Date.now() % 2147483647) || 1);
  },
  restart() {
    sfx.click();
    startRun((Date.now() % 2147483647) || 1);
  },
  node(el) {
    sfx.click();
    enterNode(ui.run.map.byId[el.dataset.id]);
  },
  card(el) {
    const idx = Number(el.dataset.index);
    const card = ui.combat.hand[idx];
    if (!card || ui.combat.over) return;
    if (ui.selectedCard === idx) {
      ui.selectedCard = null;
      render();
      return;
    }
    ui.selectedPotion = null;
    if (needsTarget(card)) {
      ui.selectedCard = idx;
      sfx.select();
      render();
    } else {
      playSelected(idx, -1);
    }
  },
  target(el) {
    const targetIdx = Number(el.dataset.index);
    if (ui.selectedCard !== null) playSelected(ui.selectedCard, targetIdx);
    else if (ui.selectedPotion !== null) drinkPotion(ui.selectedPotion, targetIdx);
  },
  potion(el) {
    const idx = Number(el.dataset.index);
    const id = ui.run.potions[idx];
    if (!id || ui.screen !== 'combat' || ui.combat.over) return;
    ui.selectedCard = null;
    if (POTIONS[id].target === 'enemy') {
      ui.selectedPotion = ui.selectedPotion === idx ? null : idx;
      sfx.click();
      render();
    } else {
      drinkPotion(idx, -1);
    }
  },
  'end-turn'() {
    if (ui.combat.over || ui.busy) return;
    ui.busy = true;
    ui.selectedCard = null;
    ui.selectedPotion = null;
    const fx = endTurn(ui.run, ui.combat);
    render();
    showFx(fx);
    sfx.draw();
    // Brief lock so a double-tap cannot skip the wraiths' whole turn.
    setTimeout(() => { ui.busy = false; }, 420);
    resolveCombatEnd();
  },
  draft(el) {
    const id = ui.reward.draft[Number(el.dataset.index)];
    ui.run.deck.push(makeCard(id));
    ui.run.cardsDrafted++;
    ui.reward = null;
    ui.screen = 'map';
    sfx.play();
    render();
  },
  'skip-draft'() {
    ui.reward = null;
    ui.screen = 'map';
    sfx.click();
    render();
  },
  continue() {
    // Event drafts/relics ride along on the reward screen when present.
    if (ui.reward?.draft) return;
    ui.reward = null;
    ui.event = null;
    ui.eventResult = null;
    ui.shop = null;
    ui.screen = 'map';
    sfx.click();
    render();
  },
  'buy-card'(el) {
    const slot = ui.shop.cards[Number(el.dataset.index)];
    if (slot.sold || ui.run.gold < slot.price) return;
    ui.run.gold -= slot.price;
    slot.sold = true;
    ui.run.deck.push(makeCard(slot.id));
    ui.run.cardsDrafted++;
    sfx.coin();
    render();
  },
  'buy-relic'() {
    const slot = ui.shop.relic;
    if (!slot || slot.sold || ui.run.gold < slot.price) return;
    ui.run.gold -= slot.price;
    slot.sold = true;
    gainRelic(ui.run, slot.id);
    sfx.coin();
    render();
  },
  'buy-potion'() {
    const slot = ui.shop.potion;
    if (slot.sold || ui.run.gold < slot.price || ui.run.potions.length >= 2) return;
    ui.run.gold -= slot.price;
    slot.sold = true;
    ui.run.potions.push(slot.id);
    sfx.coin();
    render();
  },
  'buy-removal'() {
    if (ui.shop.removed || ui.run.gold < ui.shop.removalPrice) return;
    ui.overlay = 'remove';
    sfx.click();
    render();
  },
  'remove-card'(el) {
    ui.run.deck.splice(Number(el.dataset.index), 1);
    ui.run.gold -= ui.shop.removalPrice;
    ui.shop.removed = true;
    ui.overlay = null;
    sfx.burn();
    render();
  },
  'rest-heal'() {
    const healed = Math.min(ui.run.maxHp - ui.run.hp, Math.floor(ui.run.maxHp * 0.3));
    ui.run.hp += healed;
    ui.screen = 'map';
    sfx.power();
    render();
  },
  'rest-upgrade'() {
    ui.restMode = 'upgrade';
    sfx.click();
    render();
  },
  'rest-back'() {
    ui.restMode = null;
    render();
  },
  'upgrade-card'(el) {
    ui.run.deck[Number(el.dataset.index)].upgraded = true;
    ui.restMode = null;
    ui.screen = 'map';
    sfx.power();
    render();
  },
  'event-choice'(el) {
    const choice = ui.event.choices[Number(el.dataset.index)];
    const { lines, flags } = applyEventFx(ui.run, choice.fx);
    if (flags.relic) gainRelic(ui.run, flags.relic);
    ui.eventResult = { then: choice.then, lines };
    if (flags.draft || flags.relic) {
      ui.reward = {
        title: ui.event.title,
        sub: choice.then,
        gold: 0,
        relic: flags.relic ?? null,
        draft: flags.draft ? rollDraft(ui.run, 3, 8) : null,
      };
      ui.screen = 'reward';
    } else {
      ui.screen = 'event';
    }
    sfx.click();
    render();
  },
  deck() {
    ui.overlay = ui.overlay === 'deck' ? null : 'deck';
    sfx.click();
    render();
  },
  'close-overlay'() {
    ui.overlay = null;
    render();
  },
  mute() {
    ui.muted = toggleMute();
    render();
  },
};

function playSelected(handIdx, targetIdx) {
  const fx = playCard(ui.run, ui.combat, handIdx, targetIdx);
  ui.selectedCard = null;
  sfx.play();
  render();
  showFx(fx);
  resolveCombatEnd();
}

function drinkPotion(potionIdx, targetIdx) {
  const fx = usePotion(ui.run, ui.combat, potionIdx, targetIdx);
  ui.selectedPotion = null;
  sfx.power();
  render();
  showFx(fx);
  resolveCombatEnd();
}

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.action];
  if (action) action(el);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    actions.mute();
    return;
  }
  if (ui.screen !== 'combat' || ui.overlay) return;
  if (event.key === 'Escape') {
    ui.selectedCard = null;
    ui.selectedPotion = null;
    render();
  } else if (event.key === 'e' || event.key === 'E') {
    actions['end-turn']();
  } else if (/^[1-9]$/.test(event.key)) {
    const idx = Number(event.key) - 1;
    if (ui.combat.hand[idx]) actions.card({ dataset: { index: String(idx) } });
  }
});

// ---- screenshot scenes -------------------------------------------------------------
// Fixed mid-run moments, built from the same state constructors as a real
// climb so the stills show the actual game. Seed only shuffles the details.

function shotRun(seed) {
  const run = newRun(seed);
  run.hp = 54;
  run.maxHp = 86;
  run.gold = 187;
  run.floor = 5;
  run.fightsWon = 6;
  run.elitesWon = 1;
  run.deck = [
    ...run.deck,
    makeCard('ember_arc', true), makeCard('twin_flares'), makeCard('flare_burst'),
    makeCard('stoke_the_wick'), makeCard('smoulder'), makeCard('iron_railing'),
    makeCard('gull_strike'), makeCard('second_wind'),
  ];
  run.relics = ['brass_wick', 'ember_lens', 'keepers_kettle'];
  run.potions = ['ward_tonic', 'surge_phial'];
  return run;
}

function shotScene(name, seed) {
  ui.shot = name;
  const run = shotRun(seed);
  ui.run = run;
  if (name === 'combat') {
    ui.combat = startCombat(run, ['brine_husk', 'gull_revenant']);
    const c = ui.combat;
    c.turn = 3;
    c.energy = 3;
    c.block = 9;
    c.surge = 2;
    c.powers = ['kindling'];
    c.enemies[0].hp = 31;
    c.enemies[0].burn = 4;
    c.enemies[0].block = 6;
    c.enemies[1].hp = 22;
    c.enemies[1].chill = 2;
    c.hand = [
      makeCard('ember_arc', true), makeCard('twin_flares'), makeCard('flare_burst'),
      makeCard('hold_fast'), makeCard('stoke_the_wick'), makeCard('lantern_swing'),
    ];
    c.drawPile = run.deck.slice(0, 8);
    c.discardPile = run.deck.slice(8, 13);
    c.log = ['Played Ember Arc+.', 'Brine Husk is burning.'];
    ui.screen = 'combat';
  } else if (name === 'map') {
    // Walk a plausible path to the sixth floor.
    let node = run.map.rows[0][1];
    run.visited.push(node.id);
    for (let r = 1; r <= 5; r++) {
      node = run.map.byId[node.next[0]];
      run.visited.push(node.id);
    }
    run.position = node.id;
    run.floor = node.row;
    ui.screen = 'map';
  } else if (name === 'reward') {
    ui.reward = {
      title: 'The elite unravels',
      sub: 'It guarded its hoard to the last wisp. The hoard is yours now.',
      gold: 64,
      relic: 'storm_glass',
      potion: 'bright_elixir',
      healed: 4,
      draft: ['dawn_breaker', 'the_bright_wick', 'pyre_of_tides'],
    };
    ui.screen = 'reward';
  } else if (name === 'shop') {
    run.gold = 214;
    ui.shop = makeShop(run);
    ui.shop.cards = [
      { kind: 'card', id: 'bell_ringer', price: 72, sold: false },
      { kind: 'card', id: 'oil_and_flame', price: 68, sold: false },
      { kind: 'card', id: 'keepers_oath', price: 79, sold: false },
      { kind: 'card', id: 'storm_of_sparks', price: 148, sold: false },
      { kind: 'card', id: 'catch_breath', price: 41, sold: false },
    ];
    ui.shop.relic = { kind: 'relic', id: 'gull_feather', price: 158, sold: false };
    ui.shop.potion = { kind: 'potion', id: 'ember_draught', price: 47, sold: false };
    ui.screen = 'shop';
  } else {
    ui.screen = 'title';
  }
  render();
}

// ---- boot ----------------------------------------------------------------------------

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 7;
if (params.has('shot')) shotScene(params.get('shot'), seed);
else if (params.has('seed')) startRun(seed);
else render();

export { ui };
