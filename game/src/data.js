// All of Emberline Ascent's content tables: cards, wraiths, relics, potions
// and landing events. Effects are plain descriptors that combat.js interprets,
// so balancing a card is editing a number here, never touching engine code.
//
// Card effect fields (all optional):
//   dmg/hits   damage per hit and how many hits
//   block      Ward gained        draw     cards drawn
//   energy     energy gained      burn     Burn applied to the target
//   chill      Chill applied      surge    Surge gained (adds to every hit)
//   heal       health restored    exhaust  the card burns away after use
//   doubleBurn double the target's Burn
//   power      a lasting combat power, by kind
// `up` holds the upgraded overrides; `text` is written with the base numbers
// and re-derived for upgrades by the renderer from the same descriptors.

export const CARDS = {
  // ---- starter deck -------------------------------------------------------
  spark_strike: {
    name: 'Spark Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    motif: 'spark', fx: { dmg: 6 }, up: { dmg: 9 },
  },
  hold_fast: {
    name: 'Hold Fast', cost: 1, type: 'skill', rarity: 'starter', target: 'self',
    motif: 'shield', fx: { block: 5 }, up: { block: 8 },
  },

  // ---- commons ------------------------------------------------------------
  cinder_jab: {
    name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'common', target: 'enemy',
    motif: 'jab', fx: { dmg: 4 }, up: { dmg: 6 },
  },
  ember_arc: {
    name: 'Ember Arc', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    motif: 'arc', fx: { dmg: 6, burn: 2 }, up: { dmg: 8, burn: 3 },
  },
  twin_flares: {
    name: 'Twin Flares', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    motif: 'twin', fx: { dmg: 4, hits: 2 }, up: { dmg: 5, hits: 2 },
  },
  lantern_swing: {
    name: 'Lantern Swing', cost: 2, type: 'attack', rarity: 'common', target: 'enemy',
    motif: 'lantern', fx: { dmg: 13 }, up: { dmg: 17 },
  },
  wick_cutter: {
    name: 'Wick Cutter', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    motif: 'blade', fx: { dmg: 5, draw: 1 }, up: { dmg: 7, draw: 1 },
  },
  sweeping_coals: {
    name: 'Sweeping Coals', cost: 1, type: 'attack', rarity: 'common', target: 'all',
    motif: 'sweep', fx: { dmg: 5 }, up: { dmg: 7 },
  },
  brine_guard: {
    name: 'Brine Guard', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    motif: 'wave', fx: { block: 7 }, up: { block: 10 },
  },
  catch_breath: {
    name: 'Catch Breath', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    motif: 'breath', fx: { block: 4, draw: 1 }, up: { block: 6, draw: 1 },
  },
  stoke_the_wick: {
    name: 'Stoke the Wick', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    motif: 'stoke', fx: { surge: 2 }, up: { surge: 3 },
  },
  cold_shoulder: {
    name: 'Cold Shoulder', cost: 1, type: 'skill', rarity: 'common', target: 'enemy',
    motif: 'frost', fx: { chill: 2, block: 3 }, up: { chill: 3, block: 5 },
  },
  kindle: {
    name: 'Kindle', cost: 0, type: 'skill', rarity: 'common', target: 'self',
    motif: 'kindle', fx: { energy: 1, exhaust: true }, up: { energy: 1, draw: 1, exhaust: true },
  },

  // ---- uncommons ----------------------------------------------------------
  flare_burst: {
    name: 'Flare Burst', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all',
    motif: 'burst', fx: { dmg: 8, burn: 2 }, up: { dmg: 10, burn: 3 },
  },
  bell_ringer: {
    name: 'Bell Ringer', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    motif: 'bell', fx: { dmg: 9, chill: 2 }, up: { dmg: 12, chill: 2 },
  },
  oil_and_flame: {
    name: 'Oil and Flame', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy',
    motif: 'oil', fx: { burn: 5 }, up: { burn: 7 },
  },
  fan_the_coals: {
    name: 'Fan the Coals', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy',
    motif: 'fan', fx: { doubleBurn: true }, up: { doubleBurn: true, draw: 1 },
  },
  iron_railing: {
    name: 'Iron Railing', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    motif: 'railing', fx: { block: 14 }, up: { block: 18 },
  },
  second_wind: {
    name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    motif: 'wind', fx: { draw: 2 }, up: { draw: 3 },
  },
  keepers_oath: {
    name: "Keeper's Oath", cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    motif: 'oath', fx: { power: 'tidewall' }, up: { power: 'tidewall+' },
  },
  smoulder: {
    name: 'Smoulder', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    motif: 'smoulder', fx: { power: 'kindling' }, up: { power: 'kindling+' },
  },
  gull_strike: {
    name: 'Gull Strike', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    motif: 'gull', fx: { dmg: 3, hits: 3 }, up: { dmg: 4, hits: 3 },
  },
  salt_and_cinder: {
    name: 'Salt and Cinder', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    motif: 'salt', fx: { dmg: 7, heal: 2 }, up: { dmg: 9, heal: 3 },
  },

  // ---- rares --------------------------------------------------------------
  dawn_breaker: {
    name: 'Dawn Breaker', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy',
    motif: 'dawn', fx: { dmg: 24, burn: 3 }, up: { dmg: 30, burn: 4 },
  },
  the_bright_wick: {
    name: 'The Bright Wick', cost: 2, type: 'power', rarity: 'rare', target: 'self',
    motif: 'brightwick', fx: { power: 'brightwick' }, up: { power: 'brightwick', draw: 1 },
  },
  heart_of_the_lamp: {
    name: 'Heart of the Lamp', cost: 3, type: 'power', rarity: 'rare', target: 'self',
    motif: 'heart', fx: { power: 'emberheart' }, up: { power: 'emberheart', surge: 1 },
  },
  pyre_of_tides: {
    name: 'Pyre of Tides', cost: 2, type: 'attack', rarity: 'rare', target: 'all',
    motif: 'pyre', fx: { dmg: 11, burn: 3, exhaust: true }, up: { dmg: 14, burn: 4, exhaust: true },
  },
  keepers_last_light: {
    name: "Keeper's Last Light", cost: 2, type: 'skill', rarity: 'rare', target: 'self',
    motif: 'lastlight', fx: { block: 10, heal: 6, exhaust: true }, up: { block: 13, heal: 9, exhaust: true },
  },
  storm_of_sparks: {
    name: 'Storm of Sparks', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy',
    motif: 'storm', fx: { dmg: 2, hits: 6 }, up: { dmg: 3, hits: 6 },
  },
};

export const POWER_TEXT = {
  tidewall: 'At the start of your turn, gain 4 Ward.',
  'tidewall+': 'At the start of your turn, gain 6 Ward.',
  kindling: 'At the start of your turn, apply 2 Burn to ALL enemies.',
  'kindling+': 'At the start of your turn, apply 3 Burn to ALL enemies.',
  brightwick: 'Draw 1 extra card each turn.',
  emberheart: 'At the start of your turn, gain 1 Surge.',
};

export const STARTER_DECK = [
  'spark_strike', 'spark_strike', 'spark_strike', 'spark_strike', 'spark_strike',
  'hold_fast', 'hold_fast', 'hold_fast', 'hold_fast',
  'ember_arc',
];

// Draft pools by rarity (starters never offered).
export const DRAFT_POOL = Object.entries(CARDS)
  .filter(([, c]) => c.rarity !== 'starter')
  .map(([id]) => id);

// ---- wraiths ---------------------------------------------------------------
// moves cycle in order (starting offset is rolled per fight). Intent kinds:
// attack, multi, block, buff (gain Surge), hex (apply Chill to the keeper),
// drain (attack and heal), summon is deliberately absent — the tower is
// crowded enough.

export const ENEMIES = {
  drip_imp: {
    name: 'Drip Imp', hp: [24, 30], art: 'imp', tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 6 },
      { kind: 'attack', dmg: 8 },
      { kind: 'block', block: 6 },
    ],
  },
  silt_crawler: {
    name: 'Silt Crawler', hp: [34, 42], art: 'crawler', tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 7 },
      { kind: 'hex', chill: 1, dmg: 4 },
      { kind: 'attack', dmg: 10 },
    ],
  },
  brine_husk: {
    name: 'Brine Husk', hp: [42, 50], art: 'husk', tier: 'normal',
    moves: [
      { kind: 'block', block: 9 },
      { kind: 'attack', dmg: 11 },
      { kind: 'buff', surge: 2 },
      { kind: 'attack', dmg: 9 },
    ],
  },
  gull_revenant: {
    name: 'Gull Revenant', hp: [30, 38], art: 'gull', tier: 'normal',
    moves: [
      { kind: 'multi', dmg: 3, hits: 3 },
      { kind: 'attack', dmg: 9 },
      { kind: 'multi', dmg: 4, hits: 2 },
    ],
  },
  fog_nun: {
    name: 'Fog Nun', hp: [38, 46], art: 'nun', tier: 'normal',
    moves: [
      { kind: 'hex', chill: 2 },
      { kind: 'drain', dmg: 8, heal: 6 },
      { kind: 'attack', dmg: 12 },
    ],
  },
  lantern_eater: {
    name: 'Lantern Eater', hp: [86, 96], art: 'eater', tier: 'elite',
    moves: [
      { kind: 'attack', dmg: 13 },
      { kind: 'multi', dmg: 5, hits: 3 },
      { kind: 'buff', surge: 2 },
      { kind: 'attack', dmg: 16 },
      { kind: 'block', block: 12 },
    ],
  },
  choir_of_bells: {
    name: 'Choir of Bells', hp: [78, 88], art: 'choir', tier: 'elite',
    moves: [
      { kind: 'hex', chill: 2, dmg: 6 },
      { kind: 'attack', dmg: 14 },
      { kind: 'drain', dmg: 10, heal: 8 },
      { kind: 'multi', dmg: 4, hits: 4 },
    ],
  },
  drowned_bell: {
    name: 'The Drowned Bell', hp: [168, 168], art: 'bell', tier: 'boss',
    moves: [
      { kind: 'attack', dmg: 15 },
      { kind: 'hex', chill: 2, dmg: 8 },
      { kind: 'multi', dmg: 6, hits: 3 },
      { kind: 'buff', surge: 2 },
      { kind: 'attack', dmg: 19 },
      { kind: 'block', block: 16 },
    ],
  },
};

// Which wraiths haunt which floors. Rows are 0-based from the flooded base.
export const ENCOUNTERS = {
  early: [['drip_imp'], ['silt_crawler'], ['drip_imp', 'drip_imp'], ['gull_revenant']],
  mid: [['brine_husk'], ['fog_nun'], ['gull_revenant', 'drip_imp'], ['silt_crawler', 'drip_imp'], ['brine_husk', 'drip_imp']],
  late: [['fog_nun', 'gull_revenant'], ['brine_husk', 'silt_crawler'], ['fog_nun', 'silt_crawler']],
  elite: [['lantern_eater'], ['choir_of_bells']],
  boss: [['drowned_bell']],
};

// ---- relics -----------------------------------------------------------------
// Hooks are flags the engine checks: firstTurnEnergy, firstTurnDraw,
// startBlock, burnBonus, maxHp, healAfterFight, goldBonus.

export const RELICS = {
  brass_wick: { name: 'Brass Wick', icon: 'wick', text: 'Gain 1 extra energy on the first turn of each fight.', hook: { firstTurnEnergy: 1 } },
  gull_feather: { name: 'Gull Feather', icon: 'feather', text: 'Draw 2 extra cards on the first turn of each fight.', hook: { firstTurnDraw: 2 } },
  iron_rainguard: { name: 'Iron Rainguard', icon: 'guard', text: 'Start each fight with 8 Ward.', hook: { startBlock: 8 } },
  ember_lens: { name: 'Ember Lens', icon: 'lens', text: 'Your Burn applies 1 extra stack.', hook: { burnBonus: 1 } },
  salt_heart: { name: 'Salt Heart', icon: 'heart', text: 'Raise max health by 14 and heal 14.', hook: { maxHp: 14 } },
  keepers_kettle: { name: "Keeper's Kettle", icon: 'kettle', text: 'Heal 4 health after every fight.', hook: { healAfterFight: 4 } },
  toll_purse: { name: 'Toll Purse', icon: 'purse', text: 'Wraiths drop 8 extra gold.', hook: { goldBonus: 8 } },
  storm_glass: { name: 'Storm Glass', icon: 'glass', text: 'Start each fight with 1 Surge.', hook: { startSurge: 1 } },
};

// ---- potions ----------------------------------------------------------------

export const POTIONS = {
  ember_draught: { name: 'Ember Draught', icon: 'flask-red', target: 'enemy', text: 'Deal 14 damage.', fx: { dmg: 14 } },
  ward_tonic: { name: 'Ward Tonic', icon: 'flask-blue', target: 'self', text: 'Gain 14 Ward.', fx: { block: 14 } },
  surge_phial: { name: 'Surge Phial', icon: 'flask-amber', target: 'self', text: 'Gain 2 Surge.', fx: { surge: 2 } },
  bright_elixir: { name: 'Bright Elixir', icon: 'flask-white', target: 'self', text: 'Gain 2 energy and draw 2 cards.', fx: { energy: 2, draw: 2 } },
};

// ---- landing events ----------------------------------------------------------
// Outcome descriptors: gold, heal, hurt, maxHp, card (draft 1 of 3), relic,
// upgradeRandom, removeRandom, potion. `then` is the line shown afterwards.

export const EVENTS = [
  {
    id: 'drowned_logbook',
    title: 'The Drowned Logbook',
    body: 'A keeper\'s logbook floats in a sealed tin, its last page dated the night the lamp went out. The handwriting is yours. You do not remember writing it.',
    choices: [
      { label: 'Read the last page', hint: 'Lose 6 health. Draft a card.', fx: { hurt: 6, card: true }, then: 'The last line reads: "It tolls when it is hungry." Your hands shake, but a new ember settles into your deck.' },
      { label: 'Burn it unread', hint: 'Gain 40 gold.', fx: { gold: 40 }, then: 'The tin held coins sewn into the binding. The pages curl, and for a moment the stairwell smells of summer.' },
      { label: 'Leave it floating', hint: 'Heal 8 health.', fx: { heal: 8 }, then: 'You rest on the landing and watch it bob away into the dark below.' },
    ],
  },
  {
    id: 'gull_choir',
    title: 'A Choir of Gulls',
    body: 'A dozen gulls roost on the railing, all facing the wall, all silent. One wears a brass key on a ribbon of kelp.',
    choices: [
      { label: 'Trade a card for the key', hint: 'Remove a random card. Gain a relic.', fx: { removeRandom: true, relic: true }, then: 'The gull considers your offering, nods once, and drops the key into your palm.' },
      { label: 'Shoo them off', hint: 'Lose 5 health. Gain 55 gold.', fx: { hurt: 5, gold: 55 }, then: 'They object with beaks. Under the roost: a hoard of bright, stolen things.' },
      { label: 'Sit with them a while', hint: 'Upgrade a random card.', fx: { upgradeRandom: true }, then: 'An hour of stillness. When you stand, one of your embers burns cleaner than before.' },
    ],
  },
  {
    id: 'tide_shrine',
    title: 'Shrine of the Low Tide',
    body: 'Someone built a shrine from wreckwood and candle stubs. The tide left offerings: a kettle, a knife, a bowl of black water that reflects a lit lamp.',
    choices: [
      { label: 'Drink from the bowl', hint: 'Gain 6 max health.', fx: { maxHp: 6 }, then: 'It tastes of salt and woodsmoke. The reflection stays lit a moment longer than it should.' },
      { label: 'Take the knife', hint: 'Draft a card.', fx: { card: true }, then: 'The blade is warm. It wants to be used, and now it is yours.' },
      { label: 'Light a candle stub', hint: 'Heal 14 health.', fx: { heal: 14 }, then: 'The small flame steadies your breathing. The tower feels, briefly, like home.' },
    ],
  },
  {
    id: 'bell_rope',
    title: 'The Bell Rope',
    body: 'A rope drops through a hole in the ceiling, swaying though the air is still. Somewhere above, something heavy shifts its weight.',
    choices: [
      { label: 'Pull it', hint: 'Lose 8 health. Gain a relic.', fx: { hurt: 8, relic: true }, then: 'The toll rolls down the tower like weather. When your ears stop ringing, something gleams at your feet.' },
      { label: 'Climb it a little', hint: 'Gain 35 gold and a potion.', fx: { gold: 35, potion: true }, then: 'A keeper\'s cache, tied off generations ago: coins and a stoppered flask.' },
      { label: 'Tie it off and rest', hint: 'Heal 10 health.', fx: { heal: 10 }, then: 'The swaying stops. So, for a while, does the dread.' },
    ],
  },
];
