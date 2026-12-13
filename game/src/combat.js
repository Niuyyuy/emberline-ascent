// Combat engine. Everything resolves instantly and returns a list of fx
// events (damage numbers, blocks, deaths) that the renderer floats over the
// stage; the logic never waits on animation, so a turn is always consistent.
//
// Status rules, kept deliberately legible:
//   Burn   ticks for its stacks at the start of the bearer's turn, then -1.
//   Chill  cuts the bearer's attack damage by a quarter, -1 each round.
//   Surge  adds to every hit the bearer deals; it does not decay.
//   Ward   (block) absorbs damage and falls away at the start of your turn.

import { ENEMIES, POTIONS } from './data.js';
import { cardDef, cardFx, cardName, relicHook } from './state.js';

export function startCombat(run, enemyIds) {
  const enemies = enemyIds.map((id, i) => {
    const def = ENEMIES[id];
    const hp = run.rng.int(def.hp[0], def.hp[1]);
    return {
      uid: `e${i}`,
      defId: id,
      name: def.name,
      art: def.art,
      tier: def.tier,
      hp,
      maxHp: hp,
      block: 0,
      burn: 0,
      chill: 0,
      surge: 0,
      moveIdx: run.rng.int(0, def.moves.length - 1),
      intent: null,
    };
  });
  const combat = {
    enemies,
    drawPile: run.rng.shuffle(run.deck),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3,
    block: relicHook(run, 'startBlock'),
    surge: relicHook(run, 'startSurge'),
    chill: 0,
    powers: [],
    turn: 0,
    log: [],
    over: null,
  };
  for (const enemy of enemies) rollIntent(combat, enemy);
  beginPlayerTurn(run, combat, true);
  return combat;
}

function rollIntent(combat, enemy) {
  const def = ENEMIES[enemy.defId];
  enemy.intent = def.moves[enemy.moveIdx % def.moves.length];
  enemy.moveIdx++;
}

// Damage after Surge and Chill, before Ward. Shared by engine and renderer
// so the number on an intent bubble is the number that lands.
export function modifiedDamage(base, surge, chill) {
  let dmg = base + surge;
  if (chill > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function intentDamage(enemy) {
  const move = enemy.intent;
  if (!move || !move.dmg) return 0;
  return modifiedDamage(move.dmg, enemy.surge, enemy.chill);
}

function hurtEnemy(combat, enemy, amount, fx, source = 'hit') {
  if (enemy.hp <= 0) return;
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  fx.push({ type: source, who: 'enemy', uid: enemy.uid, amount: dealt, blocked });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    fx.push({ type: 'die', who: 'enemy', uid: enemy.uid, name: enemy.name });
    combat.log.push(`${enemy.name} unravels into steam.`);
  }
}

function hurtPlayer(run, combat, amount, fx) {
  const blocked = Math.min(combat.block, amount);
  combat.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  fx.push({ type: 'hit', who: 'player', amount: dealt, blocked });
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = 'lost';
  }
}

function drawCards(combat, count, fx) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffleInPlace(combat.discardPile.splice(0));
      fx.push({ type: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
    fx.push({ type: 'draw' });
  }
}

function shuffleInPlace(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function applyBurn(run, enemy, stacks, fx) {
  const total = stacks + relicHook(run, 'burnBonus');
  enemy.burn += total;
  fx.push({ type: 'burn', who: 'enemy', uid: enemy.uid, amount: total });
}

// Resolve an effect descriptor (from a card or potion) against a target.
// targetIdx indexes combat.enemies for single-target effects; 'all' and
// 'self' descriptors ignore it.
function resolveFx(run, combat, fxDesc, targetIdx, fx) {
  const living = combat.enemies.filter((e) => e.hp > 0);
  const target = combat.enemies[targetIdx];
  const targets = fxDesc.all ? living : target && target.hp > 0 ? [target] : [];

  if (fxDesc.dmg) {
    const hits = fxDesc.hits ?? 1;
    for (const enemy of targets) {
      for (let h = 0; h < hits; h++) {
        hurtEnemy(combat, enemy, modifiedDamage(fxDesc.dmg, combat.surge, combat.chill), fx);
      }
    }
  }
  if (fxDesc.burn) for (const enemy of targets) applyBurn(run, enemy, fxDesc.burn, fx);
  if (fxDesc.chill) {
    for (const enemy of targets) {
      enemy.chill += fxDesc.chill;
      fx.push({ type: 'chill', who: 'enemy', uid: enemy.uid, amount: fxDesc.chill });
    }
  }
  if (fxDesc.doubleBurn) {
    for (const enemy of targets) {
      const extra = enemy.burn;
      enemy.burn += extra;
      fx.push({ type: 'burn', who: 'enemy', uid: enemy.uid, amount: extra });
    }
  }
  if (fxDesc.block) {
    combat.block += fxDesc.block;
    fx.push({ type: 'block', who: 'player', amount: fxDesc.block });
  }
  if (fxDesc.surge) {
    combat.surge += fxDesc.surge;
    fx.push({ type: 'surge', who: 'player', amount: fxDesc.surge });
  }
  if (fxDesc.heal) {
    const healed = Math.min(run.maxHp - run.hp, fxDesc.heal);
    run.hp += healed;
    if (healed > 0) fx.push({ type: 'heal', who: 'player', amount: healed });
  }
  if (fxDesc.energy) combat.energy += fxDesc.energy;
  if (fxDesc.draw) drawCards(combat, fxDesc.draw, fx);
  if (fxDesc.power) {
    combat.powers.push(fxDesc.power);
    fx.push({ type: 'power', who: 'player', kind: fxDesc.power });
  }
  checkOver(combat);
}

function checkOver(combat) {
  if (!combat.over && combat.enemies.every((e) => e.hp <= 0)) combat.over = 'won';
}

export function canPlay(combat, handIndex) {
  const card = combat.hand[handIndex];
  return !!card && !combat.over && cardDef(card).cost <= combat.energy;
}

export function needsTarget(card) {
  return cardDef(card).target === 'enemy';
}

export function playCard(run, combat, handIndex, targetIdx = -1) {
  const fx = [];
  const card = combat.hand[handIndex];
  if (!card || combat.over) return fx;
  const def = cardDef(card);
  if (def.cost > combat.energy) return fx;
  combat.hand.splice(handIndex, 1);
  combat.energy -= def.cost;
  const desc = { ...cardFx(card) };
  if (def.target === 'all') desc.all = true;
  combat.log.push(`Played ${cardName(card)}.`);
  resolveFx(run, combat, desc, targetIdx, fx);
  if (desc.exhaust || def.type === 'power') combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  return fx;
}

export function usePotion(run, combat, potionIndex, targetIdx = -1) {
  const fx = [];
  const id = run.potions[potionIndex];
  if (!id || combat.over) return fx;
  run.potions.splice(potionIndex, 1);
  combat.log.push(`Drank ${POTIONS[id].name}.`);
  resolveFx(run, combat, { ...POTIONS[id].fx }, targetIdx, fx);
  return fx;
}

function beginPlayerTurn(run, combat, first = false) {
  combat.turn++;
  combat.block = first ? combat.block : 0;
  combat.energy = combat.maxEnergy;
  if (first) combat.energy += relicHook(run, 'firstTurnEnergy');

  // Powers tick before the draw so Bright Wick's extra card is in hand.
  let draw = 5 + (first ? relicHook(run, 'firstTurnDraw') : 0);
  const fx = [];
  for (const power of combat.powers) {
    if (power === 'tidewall') combat.block += 4;
    if (power === 'tidewall+') combat.block += 6;
    if (power === 'kindling' || power === 'kindling+') {
      const stacks = power === 'kindling+' ? 3 : 2;
      for (const enemy of combat.enemies) {
        if (enemy.hp > 0) applyBurn(run, enemy, stacks, fx);
      }
    }
    if (power === 'brightwick') draw += 1;
    if (power === 'emberheart') combat.surge += 1;
  }
  drawCards(combat, draw, fx);
  return fx;
}

export function endTurn(run, combat) {
  const fx = [];
  if (combat.over) return fx;
  // Unplayed cards go to the discard; Chill on the keeper thaws a little.
  combat.discardPile.push(...combat.hand.splice(0));
  if (combat.chill > 0) combat.chill--;

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || combat.over) continue;
    // Burn ticks before the wraith acts.
    if (enemy.burn > 0) {
      hurtEnemy(combat, enemy, enemy.burn, fx, 'burnTick');
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const move = enemy.intent;
    if (move.dmg) combat.log.push(`${enemy.name} strikes for ${intentDamage(enemy)}${move.hits > 1 ? ` ×${move.hits}` : ''}.`);
    else if (move.block) combat.log.push(`${enemy.name} gathers Ward.`);
    else if (move.surge) combat.log.push(`${enemy.name} swells with Surge.`);
    else if (move.chill) combat.log.push(`${enemy.name} breathes Chill over you.`);
    if (move.dmg) {
      const hits = move.hits ?? 1;
      for (let h = 0; h < hits; h++) {
        hurtPlayer(run, combat, modifiedDamage(move.dmg, enemy.surge, enemy.chill), fx);
        if (combat.over) break;
      }
      if (move.kind === 'drain' && move.heal) {
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
        fx.push({ type: 'heal', who: 'enemy', uid: enemy.uid, amount: move.heal });
      }
    }
    if (move.block) {
      enemy.block += move.block;
      fx.push({ type: 'block', who: 'enemy', uid: enemy.uid, amount: move.block });
    }
    if (move.surge) {
      enemy.surge += move.surge;
      fx.push({ type: 'surge', who: 'enemy', uid: enemy.uid, amount: move.surge });
    }
    if (move.chill) {
      combat.chill += move.chill;
      fx.push({ type: 'chill', who: 'player', amount: move.chill });
    }
    if (enemy.chill > 0) enemy.chill--;
    rollIntent(combat, enemy);
  }

  checkOver(combat);
  if (!combat.over) fx.push(...beginPlayerTurn(run, combat));
  return fx;
}

// Gold for a won fight, by the toughest thing in it.
export function fightGold(run, combat) {
  const tiers = combat.enemies.map((e) => e.tier);
  let gold = 14 + run.rng.int(0, 12);
  if (tiers.includes('elite')) gold += 38;
  if (tiers.includes('boss')) gold += 90;
  return gold + relicHook(run, 'goldBonus');
}
