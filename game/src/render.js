// Rendering: every screen is a function from game state to an HTML string.
// main.js owns the state, swaps the stage contents, and binds clicks through
// data-action attributes, so this module stays free of event wiring.

import { CARDS, POTIONS, POWER_TEXT, RELICS } from './data.js';
import { backdropSvg, iconSvg, keeperSvg, motifSvg, relicSvg, wraithSvg } from './art.js';
import { cardDef, cardFx, cardName, reachableNodes } from './state.js';
import { intentDamage } from './combat.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Rules text is derived from the same effect descriptor the engine runs, so
// a card can never promise something it does not do.
export function cardText(card) {
  const def = cardDef(card);
  const fx = cardFx(card);
  const parts = [];
  const all = def.target === 'all';
  if (fx.dmg) {
    const hits = fx.hits ?? 1;
    parts.push(hits > 1
      ? `Deal ${fx.dmg} damage ${hits} times${all ? ' to ALL enemies' : ''}.`
      : `Deal ${fx.dmg} damage${all ? ' to ALL enemies' : ''}.`);
  }
  if (fx.burn) parts.push(`Apply ${fx.burn} Burn${all ? ' to ALL enemies' : ''}.`);
  if (fx.chill) parts.push(`Apply ${fx.chill} Chill.`);
  if (fx.doubleBurn) parts.push("Double the target's Burn.");
  if (fx.block) parts.push(`Gain ${fx.block} Ward.`);
  if (fx.surge) parts.push(`Gain ${fx.surge} Surge.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} health.`);
  if (fx.power) parts.push(POWER_TEXT[fx.power] ?? '');
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const classes = ['card', `rarity-${def.rarity}`, `type-${def.type}`];
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.small) classes.push('card-small');
  const action = opts.action ? `data-action="${opts.action}" data-index="${opts.index ?? ''}"` : '';
  return `
  <div class="${classes.join(' ')}" ${action} ${opts.style ? `style="${opts.style}"` : ''} title="${esc(cardName(card))} — ${esc(cardText(card))}">
    <div class="card-cost">${def.cost}</div>
    <div class="card-name">${esc(cardName(card))}</div>
    <div class="card-art">${motifSvg(def.motif)}</div>
    <div class="card-type">${def.type}</div>
    <div class="card-text">${esc(cardText(card))}</div>
    ${opts.price !== undefined ? `<div class="card-price">${iconSvg('coin', 'mini-icon')} ${opts.price}</div>` : ''}
    ${opts.keyHint ? `<div class="card-key">${opts.keyHint}</div>` : ''}
  </div>`;
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>`;
}

function statusPips(enemy) {
  const pips = [];
  if (enemy.block > 0) pips.push(`<span class="pip pip-ward" title="Ward absorbs damage">${iconSvg('ward', 'pip-icon')}${enemy.block}</span>`);
  if (enemy.burn > 0) pips.push(`<span class="pip pip-burn" title="Burn: takes this much damage at the start of its turn">${iconSvg('burn', 'pip-icon')}${enemy.burn}</span>`);
  if (enemy.chill > 0) pips.push(`<span class="pip pip-chill" title="Chill: attacks deal a quarter less damage">${iconSvg('chill', 'pip-icon')}${enemy.chill}</span>`);
  if (enemy.surge > 0) pips.push(`<span class="pip pip-surge" title="Surge: +${enemy.surge} damage on every hit">${iconSvg('surge', 'pip-icon')}${enemy.surge}</span>`);
  return pips.length ? `<div class="pips">${pips.join('')}</div>` : '';
}

function intentHtml(enemy) {
  const move = enemy.intent;
  if (!move) return '';
  let icon = 'intentBuff';
  let label = '';
  if (move.kind === 'attack') {
    icon = 'intentAttack';
    label = `Attack ${intentDamage(enemy)}`;
  } else if (move.kind === 'drain') {
    icon = 'intentDrain';
    label = `Drain ${intentDamage(enemy)}`;
  } else if (move.kind === 'multi') {
    icon = 'intentMulti';
    label = `Attack ${intentDamage(enemy)}×${move.hits}`;
  } else if (move.kind === 'block') {
    icon = 'intentBlock';
    label = `Block ${move.block}`;
  } else if (move.kind === 'buff') {
    icon = 'intentBuff';
    label = `Surge +${move.surge}`;
  } else if (move.kind === 'hex') {
    icon = 'intentHex';
    label = move.dmg ? `Hex ${intentDamage(enemy)} · Chill ${move.chill}` : `Chill ${move.chill}`;
  }
  const titles = {
    attack: 'Intends to attack', multi: 'Intends to attack several times',
    block: 'Intends to gain Ward', buff: 'Intends to gain Surge',
    hex: 'Intends to hex you with Chill', drain: 'Intends to drain your health',
  };
  return `<div class="intent" title="${titles[move.kind] ?? ''}">${iconSvg(icon, 'intent-icon')}<span>${label}</span></div>`;
}

export function topBar(run, ui) {
  const relics = run.relics
    .map((id) => `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${relicSvg(RELICS[id].icon)}</span>`)
    .join('');
  const potions = [0, 1].map((i) => {
    const id = run.potions[i];
    if (!id) return '<span class="potion-slot empty" title="Empty potion slot"></span>';
    const selected = ui.selectedPotion === i ? ' selected' : '';
    const usable = ui.screen === 'combat' && !ui.combat?.over;
    return `<button class="potion-slot${selected}" ${usable ? `data-action="potion" data-index="${i}"` : 'disabled'} title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}${usable ? ' (click to use)' : ''}">${relicSvg(POTIONS[id].icon, 'potion-icon')}</button>`;
  }).join('');
  return `
  <header class="topbar">
    <div class="topbar-left">
      <span class="brand">EMBERLINE ASCENT</span>
      <span class="top-stat" title="Health">${iconSvg('heart', 'mini-icon')} ${run.hp}/${run.maxHp}</span>
      <span class="top-stat" title="Gold">${iconSvg('coin', 'mini-icon')} ${run.gold}</span>
      <span class="top-stat" title="Floor">Floor ${Math.max(1, run.floor + 1)} / 10</span>
    </div>
    <div class="topbar-mid">${relics}</div>
    <div class="topbar-right">
      <span class="potions">${potions}</span>
      <button class="top-btn" data-action="deck" title="View your deck">${iconSvg('deck', 'mini-icon')} Deck ${run.deck.length}</button>
      <button class="top-btn" data-action="mute" title="Toggle sound (M)">${ui.muted ? 'Muted' : 'Sound'}</button>
    </div>
  </header>`;
}

export function titleScreen() {
  return `
  ${backdropSvg('warm')}
  <div class="title-wrap">
    <div class="title-keeper">${keeperSvg('title-keeper-art')}</div>
    <h1 class="game-title">EMBERLINE<br>ASCENT</h1>
    <p class="title-sub">The lamp went out. The tide came in. Climb the drowned
    lighthouse with a deck of ember-cards, read the wraiths' intents, and
    relight the light — or join the choir below.</p>
    <button class="big-btn" data-action="start">Begin the climb</button>
    <div class="title-how">
      <span>${iconSvg('deck', 'mini-icon')} Draft cards after every victory</span>
      <span>${iconSvg('intentAttack', 'mini-icon')} Enemies telegraph their next move</span>
      <span>${iconSvg('boss', 'mini-icon')} Nine floors, then the Drowned Bell</span>
    </div>
    <p class="title-keys">Mouse, or keys 1–9 to pick a card · E ends the turn · M mutes</p>
  </div>`;
}

const NODE_LABELS = {
  battle: 'Wraiths', elite: 'Elite', rest: 'Rest landing', shop: 'Merchant',
  event: 'Strange landing', treasure: 'Cache', boss: 'The Drowned Bell',
};

export function mapScreen(run) {
  const reachable = new Set(reachableNodes(run));
  const visited = new Set(run.visited);
  const W = 760;
  const H = 530;
  const pos = (node) => ({ x: node.x * W, y: 48 + node.y * (H - 92) });
  let edges = '';
  for (const node of run.map.rows.flat()) {
    for (const nextId of node.next) {
      const a = pos(node);
      const b = pos(run.map.byId[nextId]);
      const taken = visited.has(node.id) && visited.has(nextId);
      const open = run.position === node.id || (!run.position && node.row === 0);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge${taken ? ' taken' : ''}${open && reachable.has(nextId) ? ' open' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const node of run.map.rows.flat()) {
    const p = pos(node);
    const isReachable = reachable.has(node.id);
    const isHere = run.position === node.id;
    const wasVisited = visited.has(node.id);
    nodes += `
    <button class="map-node kind-${node.kind}${isReachable ? ' reachable' : ''}${isHere ? ' here' : ''}${wasVisited ? ' visited' : ''}"
      style="left:${p.x}px;top:${p.y}px" ${isReachable ? `data-action="node" data-id="${node.id}"` : 'disabled'}
      title="${NODE_LABELS[node.kind]} — floor ${node.row + 1}">
      ${iconSvg(node.kind, 'node-icon')}
      ${node.kind === 'boss' ? '<span class="boss-label">THE DROWNED BELL</span>' : ''}
    </button>`;
  }
  return `
  ${backdropSvg('map')}
  <div class="screen map-screen">
    <div class="map-panel">
      <h2 class="screen-title">The Drowned Lighthouse</h2>
      <p class="screen-sub">${run.position ? 'Glowing rooms are reachable — choose the next stair up.' : 'The water is at your ankles. Choose a glowing room to climb.'}</p>
      <div class="map-field" style="width:${W}px;height:${H}px">
        <svg class="map-edges" viewBox="0 0 ${W} ${H}">${edges}</svg>
        ${nodes}
      </div>
      <div class="map-legend">
        ${Object.entries(NODE_LABELS).map(([kind, label]) => `<span>${iconSvg(kind, 'mini-icon')} ${label}</span>`).join('')}
      </div>
    </div>
    <aside class="map-side">
      <div class="side-keeper">${keeperSvg('side-keeper-art')}</div>
      <div class="side-stats">
        <div>${iconSvg('heart', 'mini-icon')} Health <b>${run.hp} / ${run.maxHp}</b></div>
        <div>${iconSvg('coin', 'mini-icon')} Gold <b>${run.gold}</b></div>
        <div>${iconSvg('deck', 'mini-icon')} Deck <b>${run.deck.length} cards</b></div>
        <div>${iconSvg('elite', 'mini-icon')} Elites felled <b>${run.elitesWon}</b></div>
      </div>
      <p class="side-note">Rest landings heal or upgrade a card. Elites guard relics.
      The merchant buys nothing and sells everything.</p>
    </aside>
  </div>`;
}

export function combatScreen(run, combat, ui) {
  const mood = combat.enemies.some((e) => e.tier === 'boss') ? 'boss' : 'combat';
  const targeting = ui.selectedCard !== null || ui.selectedPotion !== null;
  const enemies = combat.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return `<div class="enemy dead" data-anchor="enemy-${enemy.uid}"></div>`;
    return `
    <div class="enemy tier-${enemy.tier}${targeting ? ' targetable' : ''}" data-anchor="enemy-${enemy.uid}"
      ${targeting ? `data-action="target" data-index="${i}"` : ''}>
      ${intentHtml(enemy)}
      <div class="enemy-art">${wraithSvg(enemy.art)}</div>
      <div class="enemy-name">${esc(enemy.name)}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      ${statusPips(enemy)}
    </div>`;
  }).join('');

  const hand = combat.hand.map((card, i) => {
    const def = cardDef(card);
    const n = combat.hand.length;
    const spread = Math.min(5, 34 / Math.max(1, n));
    const angle = (i - (n - 1) / 2) * spread;
    const lift = Math.abs(i - (n - 1) / 2) * 3;
    return cardHtml(card, {
      action: 'card',
      index: i,
      selected: ui.selectedCard === i,
      unplayable: def.cost > combat.energy || !!combat.over,
      keyHint: i + 1,
      style: `transform: rotate(${angle}deg) translateY(${lift}px); z-index:${i + 1}`,
    });
  }).join('');

  const playerPips = [];
  if (combat.block > 0) playerPips.push(`<span class="pip pip-ward" title="Ward absorbs damage; it falls away next turn">${iconSvg('ward', 'pip-icon')}${combat.block}</span>`);
  if (combat.surge > 0) playerPips.push(`<span class="pip pip-surge" title="Surge: +${combat.surge} damage on every hit">${iconSvg('surge', 'pip-icon')}${combat.surge}</span>`);
  if (combat.chill > 0) playerPips.push(`<span class="pip pip-chill" title="Chill: your attacks deal a quarter less damage">${iconSvg('chill', 'pip-icon')}${combat.chill}</span>`);
  const powerIcons = { tidewall: 'ward', 'tidewall+': 'ward', kindling: 'burn', 'kindling+': 'burn', brightwick: 'surge', emberheart: 'heart' };
  for (const power of combat.powers) {
    playerPips.push(`<span class="pip pip-power" title="${esc(POWER_TEXT[power] ?? power)}">${iconSvg(powerIcons[power] ?? 'elite', 'pip-icon')}${esc(power.replace('+', ' +'))}</span>`);
  }

  const energyPips = Array.from({ length: Math.max(combat.maxEnergy, combat.energy) }, (_, i) =>
    `<span class="energy-pip${i < combat.energy ? ' lit' : ''}"></span>`).join('');

  return `
  ${backdropSvg(mood)}
  <div class="screen combat-screen">
    <div class="combat-field">
      <div class="keeper-side" data-anchor="player">
        <div class="keeper-art-wrap">${keeperSvg('combat-keeper-art')}</div>
        <div class="enemy-name">Wren, the Keeper</div>
        ${hpBar(run.hp, run.maxHp, 'player-hp')}
        ${playerPips.length ? `<div class="pips">${playerPips.join('')}</div>` : ''}
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    ${targeting ? '<div class="target-hint">Choose a target — Esc to cancel</div>' : ''}
    <div class="combat-bottom">
      <div class="pile draw-pile" title="Draw pile">
        <div class="pile-cards">${iconSvg('deck', 'pile-icon')}</div>
        <span>${combat.drawPile.length}</span><label>Draw</label>
      </div>
      <div class="energy-orb" title="Energy: spend it on cards, refills each turn">
        <div class="energy-num">${combat.energy}<small>/${combat.maxEnergy}</small></div>
        <div class="energy-pips">${energyPips}</div>
        <div class="energy-label">ENERGY</div>
      </div>
      <div class="hand${combat.hand.length >= 9 ? ' hand-crowded' : combat.hand.length >= 7 ? ' hand-many' : ''}">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="combat-actions">
        <button class="end-turn" data-action="end-turn" ${combat.over ? 'disabled' : ''}>End Turn<span>E</span></button>
        <div class="pile discard-pile" title="Discard pile">
          <div class="pile-cards discard">${iconSvg('deck', 'pile-icon')}</div>
          <span>${combat.discardPile.length}</span><label>Discard</label>
        </div>
      </div>
    </div>
    <div class="combat-log">${combat.log.slice(-3).map((line) => `<div>${esc(line)}</div>`).join('')}</div>
  </div>`;
}

export function rewardScreen(run, reward) {
  const draft = reward.draft
    ? `<h3 class="reward-head">Draft a card into your deck</h3>
       <div class="draft-row">${reward.draft.map((id, i) => cardHtml({ id, upgraded: false }, { action: 'draft', index: i })).join('')}</div>
       <button class="ghost-btn" data-action="skip-draft">Skip the card</button>`
    : '';
  const extras = [];
  if (reward.gold) extras.push(`<span class="reward-chip">${iconSvg('coin', 'mini-icon')} +${reward.gold} gold</span>`);
  if (reward.relic) extras.push(`<span class="reward-chip relic-chip" title="${esc(RELICS[reward.relic].text)}">${relicSvg(RELICS[reward.relic].icon, 'mini-icon')} ${esc(RELICS[reward.relic].name)}</span>`);
  if (reward.potion) extras.push(`<span class="reward-chip">${relicSvg(POTIONS[reward.potion].icon, 'mini-icon')} ${esc(POTIONS[reward.potion].name)}</span>`);
  if (reward.healed) extras.push(`<span class="reward-chip">${iconSvg('heart', 'mini-icon')} +${reward.healed} health</span>`);
  return `
  ${backdropSvg('warm')}
  <div class="screen center-screen">
    <h2 class="screen-title">${esc(reward.title ?? 'The way up is clear')}</h2>
    <p class="screen-sub">${esc(reward.sub ?? 'Steam, silence, and whatever the wraiths were guarding.')}</p>
    <div class="reward-chips">${extras.join('')}</div>
    ${draft}
    ${reward.draft ? '' : '<button class="big-btn" data-action="continue">Climb on</button>'}
  </div>`;
}

export function shopScreen(run, shop) {
  const cardSlots = shop.cards.map((slot, i) => slot.sold
    ? '<div class="shop-sold">Sold</div>'
    : `<div class="shop-slot">${cardHtml({ id: slot.id, upgraded: false }, {})}
         <button class="buy-btn" data-action="buy-card" data-index="${i}" ${run.gold < slot.price ? 'disabled' : ''}>${iconSvg('coin', 'mini-icon')} ${slot.price}</button></div>`
  ).join('');
  const relicSlot = shop.relic
    ? (shop.relic.sold
      ? '<div class="shop-sold">Sold</div>'
      : `<div class="shop-item" title="${esc(RELICS[shop.relic.id].text)}">${relicSvg(RELICS[shop.relic.id].icon, 'shop-item-icon')}
           <div class="shop-item-name">${esc(RELICS[shop.relic.id].name)}</div>
           <div class="shop-item-text">${esc(RELICS[shop.relic.id].text)}</div>
           <button class="buy-btn" data-action="buy-relic" ${run.gold < shop.relic.price ? 'disabled' : ''}>${iconSvg('coin', 'mini-icon')} ${shop.relic.price}</button></div>`)
    : '';
  const potionSlot = shop.potion.sold
    ? '<div class="shop-sold">Sold</div>'
    : `<div class="shop-item" title="${esc(POTIONS[shop.potion.id].text)}">${relicSvg(POTIONS[shop.potion.id].icon, 'shop-item-icon')}
         <div class="shop-item-name">${esc(POTIONS[shop.potion.id].name)}</div>
         <div class="shop-item-text">${esc(POTIONS[shop.potion.id].text)}</div>
         <button class="buy-btn" data-action="buy-potion" ${run.gold < shop.potion.price || run.potions.length >= 2 ? 'disabled' : ''}>${iconSvg('coin', 'mini-icon')} ${shop.potion.price}</button></div>`;
  return `
  ${backdropSvg('warm')}
  <div class="screen shop-screen">
    <h2 class="screen-title">The Merchant of Low Water</h2>
    <p class="screen-sub">"Everything washed up eventually, keeper. Even you." &nbsp;·&nbsp; You carry ${iconSvg('coin', 'mini-icon')} <b>${run.gold}</b></p>
    <div class="shop-cards">${cardSlots}</div>
    <div class="shop-row">
      ${relicSlot}${potionSlot}
      <div class="shop-item">
        ${iconSvg('deck', 'shop-item-icon')}
        <div class="shop-item-name">Card removal</div>
        <div class="shop-item-text">${shop.removed ? 'Done for this visit.' : 'The merchant burns one card from your deck, your choice.'}</div>
        <button class="buy-btn" data-action="buy-removal" ${shop.removed || run.gold < shop.removalPrice ? 'disabled' : ''}>${iconSvg('coin', 'mini-icon')} ${shop.removalPrice}</button>
      </div>
      <button class="big-btn shop-leave" data-action="continue">Leave the stall</button>
    </div>
  </div>`;
}

export function restScreen(run, ui) {
  if (ui.restMode === 'upgrade') {
    const candidates = run.deck.map((card, i) => ({ card, i })).filter(({ card }) => !card.upgraded);
    return `
    ${backdropSvg('warm')}
    <div class="screen center-screen">
      <h2 class="screen-title">Tend the Wick</h2>
      <p class="screen-sub">Choose a card to upgrade for the rest of the climb.</p>
      <div class="deck-grid">${candidates.map(({ card, i }) => cardHtml(card, { action: 'upgrade-card', index: i, small: true })).join('') || '<p>Every card already burns bright.</p>'}</div>
      <button class="ghost-btn" data-action="rest-back">Back</button>
    </div>`;
  }
  const healAmount = Math.floor(run.maxHp * 0.3);
  return `
  ${backdropSvg('warm')}
  <div class="screen center-screen">
    <div class="rest-fire">${iconSvg('rest', 'rest-icon')}</div>
    <h2 class="screen-title">Rest Landing</h2>
    <p class="screen-sub">A dry ledge, a stub of candle, the sound of water far below. Health ${run.hp} / ${run.maxHp}.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">
        ${iconSvg('heart', 'choice-icon')}
        <b>Rest</b><span>Heal ${healAmount} health (30% of max).</span>
      </button>
      <button class="choice-card" data-action="rest-upgrade">
        ${iconSvg('surge', 'choice-icon')}
        <b>Tend the wick</b><span>Upgrade a card in your deck.</span>
      </button>
    </div>
  </div>`;
}

export function eventScreen(run, event, result) {
  if (result) {
    return `
    ${backdropSvg('map')}
    <div class="screen center-screen">
      <h2 class="screen-title">${esc(event.title)}</h2>
      <p class="event-body">${esc(result.then)}</p>
      <div class="reward-chips">${result.lines.map((line) => `<span class="reward-chip">${esc(line)}</span>`).join('')}</div>
      <button class="big-btn" data-action="continue">Climb on</button>
    </div>`;
  }
  return `
  ${backdropSvg('map')}
  <div class="screen center-screen">
    <h2 class="screen-title">${esc(event.title)}</h2>
    <p class="event-body">${esc(event.body)}</p>
    <div class="choice-col">
      ${event.choices.map((choice, i) => `
        <button class="choice-wide" data-action="event-choice" data-index="${i}">
          <b>${esc(choice.label)}</b><span>${esc(choice.hint)}</span>
        </button>`).join('')}
    </div>
  </div>`;
}

export function deckOverlay(run, ui) {
  const sorted = run.deck
    .map((card, i) => ({ card, i }))
    .sort((a, b) => cardName(a.card).localeCompare(cardName(b.card)));
  const removing = ui.overlay === 'remove';
  return `
  <div class="overlay">
    <div class="overlay-panel">
      <h2 class="screen-title">${removing ? 'Choose a card to remove' : `Your Deck — ${run.deck.length} cards`}</h2>
      <div class="deck-grid">
        ${sorted.map(({ card, i }) => cardHtml(card, removing ? { action: 'remove-card', index: i, small: true } : { small: true })).join('')}
      </div>
      <button class="big-btn" data-action="close-overlay">${removing ? 'Cancel' : 'Close'}</button>
    </div>
  </div>`;
}

export function endScreen(run, won) {
  const minutes = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return `
  ${backdropSvg(won ? 'warm' : 'boss')}
  <div class="screen center-screen end-screen">
    <div class="end-keeper">${keeperSvg('end-keeper-art')}</div>
    <h2 class="screen-title end-title">${won ? 'The Lamp Is Lit' : 'The Tide Keeps You'}</h2>
    <p class="event-body">${won
      ? 'The bell cracks, the fog tears, and light rolls out over the water like a held breath released. Ships you will never see turn for home.'
      : 'The water closes over the stair. Somewhere above, a lamp waits for the next keeper — and the wraiths settle back into the walls.'}</p>
    <div class="end-stats">
      <span>Floors climbed <b>${run.floor + (won ? 1 : 0)} / 10</b></span>
      <span>Fights won <b>${run.fightsWon}</b></span>
      <span>Elites felled <b>${run.elitesWon}</b></span>
      <span>Cards drafted <b>${run.cardsDrafted}</b></span>
      <span>Relics <b>${run.relics.length}</b></span>
      <span>Time <b>${minutes} min</b></span>
    </div>
    <button class="big-btn" data-action="restart">Climb again</button>
  </div>`;
}

export { CARDS };
