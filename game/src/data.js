const RARITY = {
    COMMON: 'common',
    UNCOMMON: 'uncommon',
    RARE: 'rare'
};

const TYPE = {
    ATTACK: 'attack',
    SKILL: 'skill',
    POWER: 'power'
};

const CARDS = [
    // Starting Deck
    { id: 'shear', name: 'Pruning Shear', type: TYPE.ATTACK, rarity: RARITY.COMMON, cost: 1, damage: 6, emoji: '✂️', desc: 'Deal 6 damage.' },
    { id: 'bark', name: 'Bark Plating', type: TYPE.SKILL, rarity: RARITY.COMMON, cost: 1, block: 5, emoji: '🛡️', desc: 'Gain 5 block.' },
    { id: 'seed', name: 'Seed Burst', type: TYPE.ATTACK, rarity: RARITY.UNCOMMON, cost: 1, damage: 7, aoe: true, emoji: '🌱', desc: 'Deal 7 damage to ALL enemies.' },
    { id: 'photo', name: 'Photosynthesize', type: TYPE.SKILL, rarity: RARITY.UNCOMMON, cost: 1, draw: 2, energy: 1, emoji: '☀️', desc: 'Draw 2 cards. Gain 1 Energy.' },

    // Common
    { id: 'steam', name: 'Steam Blast', type: TYPE.ATTACK, rarity: RARITY.COMMON, cost: 1, damage: 9, weak: 1, emoji: '💨', desc: 'Deal 9 damage. Apply 1 Weak.' },
    { id: 'oil', name: 'Oil Spray', type: TYPE.SKILL, rarity: RARITY.COMMON, cost: 0, vulnerable: 2, emoji: '🛢️', desc: 'Apply 2 Vulnerable.' },
    { id: 'thorn_whip', name: 'Thorn Whip', type: TYPE.ATTACK, rarity: RARITY.COMMON, cost: 1, damage: 5, poison: 3, emoji: '🌿', desc: 'Deal 5 damage. Apply 3 Poison.' },
    { id: 'reinforce', name: 'Reinforce', type: TYPE.SKILL, rarity: RARITY.COMMON, cost: 2, block: 12, emoji: '🏗️', desc: 'Gain 12 block.' },
    { id: 'quick_snip', name: 'Quick Snip', type: TYPE.ATTACK, rarity: RARITY.COMMON, cost: 0, damage: 4, draw: 1, emoji: '✂️', desc: 'Deal 4 damage. Draw 1 card.' },

    // Uncommon
    { id: 'overclock', name: 'Overclock', type: TYPE.SKILL, rarity: RARITY.UNCOMMON, cost: 0, energy: 2, draw: 1, weak: 1, self_weak: true, emoji: '⚡', desc: 'Gain 2 Energy. Draw 1 card. Gain 1 Weak.' },
    { id: 'poison_ivy', name: 'Poison Ivy', type: TYPE.SKILL, rarity: RARITY.UNCOMMON, cost: 1, poison: 7, emoji: '🍃', desc: 'Apply 7 Poison.' },
    { id: 'gear_grind', name: 'Gear Grind', type: TYPE.ATTACK, rarity: RARITY.UNCOMMON, cost: 2, damage: 7, hits: 2, emoji: '⚙️', desc: 'Deal 7 damage twice.' },
    { id: 'compost', name: 'Compost', type: TYPE.SKILL, rarity: RARITY.UNCOMMON, cost: 1, discard_draw: true, emoji: '🍂', desc: 'Discard any number of cards, draw that many.' },
    { id: 'battery', name: 'Reserve Battery', type: TYPE.POWER, rarity: RARITY.UNCOMMON, cost: 1, strength: 2, emoji: '🔋', desc: 'Power: Gain 2 Strength.' },

    // Rare
    { id: 'solar_flare', name: 'Solar Flare', type: TYPE.ATTACK, rarity: RARITY.RARE, cost: 3, damage: 25, exhaust: true, emoji: '🔥', desc: 'Deal 25 damage. Exhaust.' },
    { id: 'regrowth', name: 'Rapid Regrowth', type: TYPE.SKILL, rarity: RARITY.RARE, cost: 2, heal: 8, exhaust: true, emoji: '♻️', desc: 'Heal 8 HP. Exhaust.' },
    { id: 'thorns', name: 'Brass Thorns', type: TYPE.POWER, rarity: RARITY.RARE, cost: 1, thorns: 3, emoji: '🌵', desc: 'Power: Whenever you are hit, deal 3 damage back.' },
    { id: 'storm', name: 'Pollen Storm', type: TYPE.SKILL, rarity: RARITY.RARE, cost: 2, poison_aoe: 6, weak_aoe: 2, emoji: '🌪️', desc: 'Apply 6 Poison and 2 Weak to ALL enemies.' },
    { id: 'reboot', name: 'System Reboot', type: TYPE.SKILL, rarity: RARITY.RARE, cost: 0, energy: 3, exhaust: true, emoji: '🔄', desc: 'Gain 3 Energy. Exhaust.' },
    { id: 'mega_drill', name: 'Mega Drill', type: TYPE.ATTACK, rarity: RARITY.RARE, cost: 2, damage: 15, vulnerable: 2, emoji: '🔩', desc: 'Deal 15 damage. Apply 2 Vulnerable.' },
    { id: 'wildfire', name: 'Garden Wildfire', type: TYPE.ATTACK, rarity: RARITY.RARE, cost: 2, damage: 10, hits: 3, exhaust: true, emoji: '🎆', desc: 'Deal 10 damage 3 times. Exhaust.' },
    { id: 'ancient_bark', name: 'Ancient Bark', type: TYPE.POWER, rarity: RARITY.RARE, cost: 2, metallicize: 4, emoji: '🌳', desc: 'Power: Gain 4 Block at the end of your turn.' },
    { id: 'spore_cloud', name: 'Spore Cloud', type: TYPE.SKILL, rarity: RARITY.RARE, cost: 1, poison: 10, emoji: '🍄', desc: 'Apply 10 Poison.' },
    { id: 'efficiency', name: 'Clockwork Logic', type: TYPE.POWER, rarity: RARITY.RARE, cost: 2, draw_turn: 1, emoji: '🧠', desc: 'Power: Draw 1 additional card each turn.' }
];

const ENEMIES = {
    BATTLE: [
        { name: 'Rust Mite', hp: 40, emoji: '🕷️', intents: ['attack', 'defend'] },
        { name: 'Oil Leech', hp: 35, emoji: '🦟', intents: ['attack', 'debuff'] },
        { name: 'Scrap Hornet', hp: 45, emoji: '🐝', intents: ['multi_attack', 'attack'] },
        { name: 'Gear Beetle', hp: 55, emoji: '🪲', intents: ['defend', 'attack', 'buff'] }
    ],
    ELITE: [
        { name: 'Steam Golem', hp: 120, emoji: '🤖', intents: ['big_attack', 'attack_defend', 'debuff'] },
        { name: 'Thorn Reaver', hp: 100, emoji: '🦖', intents: ['multi_attack', 'debuff_attack'] }
    ],
    BOSS: [
        { name: 'The Overgrown Core', hp: 350, emoji: '🌋', intents: ['boss_pattern'] }
    ]
};

const RELICS = [
    { id: 'brass_gear', name: 'Brass Gear', desc: 'Start each combat with 1 Strength.', emoji: '⚙️' },
    { id: 'rusty_can', name: 'Rusty Watering Can', desc: 'Heal 5 HP after each battle.', emoji: '🚿' },
    { id: 'glass_lens', name: 'Magnifying Lens', desc: 'Start each combat with 10 Block.', emoji: '🔍' },
    { id: 'clockwork_heart', name: 'Clockwork Heart', desc: 'Max HP increased by 10.', emoji: '❤️' },
    { id: 'oiled_spring', name: 'Oiled Spring', desc: 'Draw 1 additional card on turn 1.', emoji: '🌀' },
    { id: 'lead_weight', name: 'Lead Weight', desc: 'Enemies start with 1 Weak.', emoji: '⚖️' },
    { id: 'golden_leaf', name: 'Golden Leaf', desc: 'Gain 20% more gold from battles.', emoji: '🍂' },
    { id: 'sharp_thorn', name: 'Sharp Thorn', desc: 'Deal 4 damage to all enemies at the start of combat.', emoji: '🌵' }
];

const EVENTS = [
    {
        title: 'Mysterious Fountain',
        text: 'You find a fountain of coolant. It smells sweet.',
        choices: [
            { text: 'Drink (Heal 15 HP)', action: 'heal', value: 15 },
            { text: 'Wash (Remove a card)', action: 'remove' }
        ]
    },
    {
        title: 'Ancient Automaton',
        text: 'A broken robot lies here, clutching a shiny object.',
        choices: [
            { text: 'Salvage (Gain 75 Gold)', action: 'gold', value: 75 },
            { text: 'Repair (Gain a random Relic, Lose 15 HP)', action: 'relic_damage', value: 15 }
        ]
    }
];

if (typeof module !== 'undefined') {
    module.exports = { CARDS, ENEMIES, RELICS, EVENTS, RARITY, TYPE };
}
