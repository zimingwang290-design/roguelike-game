/**
 * Clockwork Garden - Core Game Logic
 */

class Game {
    constructor() {
        // Run State
        this.hp = 50;
        this.maxHp = 50;
        this.gold = 100;
        this.floor = 0; // Current row (0-8)
        this.deck = [];
        this.relics = [];
        this.map = [];
        this.currentNode = null;
        this.seed = 7;
        
        // Combat State
        this.energy = 3;
        this.maxEnergy = 3;
        this.hand = [];
        this.drawPile = [];
        this.discardPile = [];
        this.enemies = [];
        this.block = 0;
        this.statuses = { vulnerable: 0, weak: 0, poison: 0, strength: 0, thorns: 0, metallicize: 0 };
        this.turn = 0;
        this.isPlayerTurn = true;
        this.selectedCard = null;
        this.selectedCardIndex = -1;

        // Audio
        this.audioCtx = null;
        this.isMuted = false;

        // UI
        this.screens = ['title', 'map', 'combat', 'reward', 'shop', 'rest', 'event', 'gameover'];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkURLParams();
        this.updateHUD();
        this.initParticles();
    }

    initParticles() {
        const container = document.getElementById('particles-container');
        for (let i = 0; i < 30; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.style.left = Math.random() * 100 + '%';
            p.style.top = Math.random() * 100 + '%';
            p.style.animationDelay = Math.random() * 5 + 's';
            p.style.opacity = Math.random() * 0.5 + 0.1;
            container.appendChild(p);
        }
    }

    setupEventListeners() {
        document.getElementById('start-btn').onclick = () => this.startRun();
        document.getElementById('how-to-btn').onclick = () => alert("CLOCKWORK GARDEN - HOW TO PLAY:\n\n1. Use Energy (3 per turn) to play cards.\n2. Defeat all enemies to win a battle.\n3. Damage is reduced by Block. Block resets each turn.\n4. Vulnerable: +50% damage taken. Weak: -25% damage dealt. Poison: Damage at start of turn.\n5. Click a card to select, then click an enemy to target (or auto-targets if AoE/Self).\n6. 1-9 keys for card shortcuts, E or Space to End Turn.\n7. Choose your path on the map: Battle, Elite (harder, gives relic), Rest (heal/upgrade), Shop (buy/remove), Event (?).\n8. Defeat the Boss at the top to win!");
        document.getElementById('end-turn-btn').onclick = () => this.endPlayerTurn();
        document.getElementById('mute-btn').onclick = () => this.toggleMute();
        document.getElementById('hud-deck-btn').onclick = () => this.showDeck();
        document.getElementById('modal-close').onclick = () => this.closeModal();
        document.getElementById('restart-btn').onclick = () => location.reload();
        
        window.onkeydown = (e) => {
            if (e.key >= '1' && e.key <= '9') {
                const idx = parseInt(e.key) - 1;
                if (this.hand[idx]) this.selectCard(this.hand[idx], idx);
            }
            if (e.key.toLowerCase() === 'e' || e.key === ' ') {
                if (this.isPlayerTurn && this.currentNode?.type === 'battle') this.endPlayerTurn();
            }
            if (e.key.toLowerCase() === 'm') this.toggleMute();
        };
    }

    checkURLParams() {
        const params = new URLSearchParams(window.location.search);
        const shot = params.get('shot');
        if (shot) {
            this.seed = 7;
            this.startRun(true); // Silent start
            if (shot === 'cover') this.showScreen('title');
            else if (shot === 'map') {
                this.generateMap();
                this.currentNode = this.map[0][1];
                this.currentNode.visited = true;
                this.floor = 3; this.gold = 164; this.hp = 41;
                this.relics = [RELICS[1], RELICS[6]]; this.updateHUD();
                this.showScreen('map');
            } else if (shot === 'battle') {
                this.generateMap();
                this.currentNode = this.map[1][1]; // A battle node
                this.startCombat();
                // Manipulate combat state for a "rich" screenshot
                this.hp = 35;
                this.block = 8;
                this.statuses.vulnerable = 1;
                this.energy = 1;
                this.enemies[0].hp = 15;
                this.enemies[0].block = 5;
                this.floor = 4; this.gold = 187;
                this.relics = [RELICS[0], RELICS[2], RELICS[5]];
                const byId = id => ({...CARDS.find(c => c.id === id)});
                this.hand = [byId('wildfire'), byId('seed'), byId('bark'), byId('gear_grind'), byId('photo')];
                this.energy = 3;
                this.updateHUD();
                this.updateCombatUI();
                this.showScreen('combat');
            } else if (shot === 'reward') {
                this.showRewardScreen('Card Reward');
                this.showScreen('reward');
            }
        }
    }

    // --- Core Run Logic ---

    startRun(silent = false) {
        this.hp = 50;
        this.maxHp = 50;
        this.gold = 100;
        this.floor = 0;
        this.relics = [];
        this.deck = this.getStartingDeck();
        this.generateMap();
        this.updateHUD();
        if (!silent) {
            this.showScreen('map');
            this.playSound('start');
        }
        document.getElementById('hud').classList.remove('hidden');
    }

    getStartingDeck() {
        const deck = [];
        for (let i = 0; i < 4; i++) deck.push({...CARDS.find(c => c.id === 'shear')});
        for (let i = 0; i < 4; i++) deck.push({...CARDS.find(c => c.id === 'bark')});
        deck.push({...CARDS.find(c => c.id === 'seed')});
        deck.push({...CARDS.find(c => c.id === 'photo')});
        return deck.map((c, i) => ({...c, instanceId: i}));
    }

    generateMap() {
        // Simple deterministic grid-based map
        this.map = [];
        const types = ['battle', 'battle', 'elite', 'rest', 'shop', 'event'];
        for (let r = 0; r < 8; r++) {
            const row = [];
            const numNodes = r === 0 ? 3 : (r === 7 ? 1 : 3);
            for (let i = 0; i < numNodes; i++) {
                let type = types[Math.floor(this.random() * types.length)];
                if (r === 0) type = 'battle';
                if (r === 7) type = 'boss';
                if (r === 3) type = 'rest';
                row.push({
                    id: `node-${r}-${i}`,
                    row: r,
                    col: i,
                    type: type,
                    visited: false,
                    reachable: r === 0
                });
            }
            this.map.push(row);
        }
        this.renderMap();
    }

    renderMap() {
        const container = document.getElementById('map-nodes');
        const svg = document.getElementById('map-svg');
        container.innerHTML = '';
        svg.innerHTML = '';
        
        const rowHeight = 76;
        const colWidth = 250;

        this.map.forEach((row, r) => {
            row.forEach((node, i) => {
                const el = document.createElement('div');
                el.className = `node ${node.type} ${node.reachable ? 'reachable' : ''} ${node.visited ? 'visited' : ''} ${this.currentNode === node ? 'current' : ''}`;
                el.innerHTML = this.getNodeIcon(node.type);
                el.style.left = (500 + (i - (row.length - 1) / 2) * colWidth) + 'px';
                el.style.top = (600 - r * rowHeight) + 'px';
                el.onclick = () => { if (node.reachable) this.visitNode(node); };
                container.appendChild(el);

                // Draw lines to next row
                if (r < 7) {
                    const nextRow = this.map[r + 1];
                    nextRow.forEach(nextNode => {
                        // Logic for connectivity: center nodes connect broadly, side nodes connect to center/same side
                        let connect = false;
                        if (row.length === 1 || nextRow.length === 1) connect = true;
                        else if (Math.abs(node.col - nextNode.col) <= 1) connect = true;
                        
                        if (connect) {
                            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                            line.setAttribute("x1", (500 + (i - (row.length - 1) / 2) * colWidth));
                            line.setAttribute("y1", (600 - r * rowHeight));
                            line.setAttribute("x2", (500 + (nextNode.col - (nextRow.length - 1) / 2) * colWidth));
                            line.setAttribute("y2", (600 - (r + 1) * rowHeight));
                            line.setAttribute("class", `map-line ${node.visited && nextNode.visited ? 'visited' : ''}`);
                            svg.appendChild(line);
                            
                            if (node.visited) nextNode.reachable = true;
                        }
                    });
                }
            });
        });
    }

    getNodeIcon(type) {
        switch(type) {
            case 'battle': return '⚔️';
            case 'elite': return '💀';
            case 'rest': return '🔥';
            case 'shop': return '💰';
            case 'event': return '❓';
            case 'boss': return '👺';
            default: return '📍';
        }
    }

    visitNode(node) {
        this.currentNode = node;
        node.visited = true;
        node.reachable = false;
        this.floor = node.row + 1;
        this.updateHUD();
        
        // Mark others in row unreachable
        this.map[node.row].forEach(n => n.reachable = false);
        
        // Set next row reachable
        if (node.row < 7) {
            const nextRow = this.map[node.row + 1];
            nextRow.forEach(next => {
                if (Math.abs(node.col - next.col) <= 1 || nextRow.length === 1) {
                    next.reachable = true;
                }
            });
        }

        this.renderMap();
        
        setTimeout(() => {
            switch(node.type) {
                case 'battle': this.startCombat(); break;
                case 'elite': this.startCombat(true); break;
                case 'boss': this.startCombat(false, true); break;
                case 'rest': this.showRestScreen(); break;
                case 'shop': this.showShopScreen(); break;
                case 'event': this.showEventScreen(); break;
            }
        }, 300);
    }

    // --- Combat Logic ---

    startCombat(isElite = false, isBoss = false) {
        this.showScreen('combat');
        this.isPlayerTurn = true;
        this.turn = 1;
        this.energy = this.maxEnergy;
        this.block = 0;
        this.statuses = { vulnerable: 0, weak: 0, poison: 0, strength: 0, thorns: 0, metallicize: 0 };
        
        // Apply relics
        if (this.hasRelic('brass_gear')) this.statuses.strength += 1;
        if (this.hasRelic('glass_lens')) this.block += 10;
        if (this.hasRelic('clockwork_heart')) this.maxHp = 60; // Should be handled on gain, but for safety

        // Setup deck
        this.drawPile = this.shuffle([...this.deck]);
        this.discardPile = [];
        this.hand = [];

        // Setup enemies
        this.enemies = [];
        let enemyPool = ENEMIES.BATTLE;
        let count = Math.floor(this.random() * 2) + 1;
        if (isElite) { enemyPool = ENEMIES.ELITE; count = 1; }
        if (isBoss) { enemyPool = ENEMIES.BOSS; count = 1; }

        for (let i = 0; i < count; i++) {
            const proto = enemyPool[Math.floor(this.random() * enemyPool.length)];
            this.enemies.push({
                ...proto,
                id: i,
                hp: proto.hp,
                maxHp: proto.hp,
                block: 0,
                status: { weak: 0, vulnerable: 0, poison: 0 },
                intent: this.rollIntent(proto)
            });
        }
        
        if (this.hasRelic('lead_weight')) this.enemies.forEach(e => e.status.weak = 1);
        if (this.hasRelic('sharp_thorn')) this.enemies.forEach(e => this.damageEnemy(e, 4, true));

        this.startPlayerTurn();
    }

    startPlayerTurn() {
        this.isPlayerTurn = true;
        this.turn++;
        this.energy = this.maxEnergy;
        this.block = this.statuses.metallicize || 0;
        
        // Process poison
        if (this.statuses.poison > 0) {
            this.damagePlayer(this.statuses.poison);
            this.statuses.poison--;
        }

        const drawCount = 5 + (this.statuses.draw_turn || 0) + (this.turn === 1 && this.hasRelic('oiled_spring') ? 1 : 0);
        this.drawCards(drawCount);
        this.updateCombatUI();
        this.playSound('turn_start');
    }

    drawCards(count) {
        for (let i = 0; i < count; i++) {
            if (this.drawPile.length === 0) {
                if (this.discardPile.length === 0) break;
                this.drawPile = this.shuffle([...this.discardPile]);
                this.discardPile = [];
            }
            this.hand.push(this.drawPile.pop());
        }
    }

    endPlayerTurn() {
        if (!this.isPlayerTurn) return;
        this.isPlayerTurn = false;
        this.selectedCard = null;
        
        // Discard hand
        this.discardPile.push(...this.hand);
        this.hand = [];
        
        this.updateCombatUI();
        setTimeout(() => this.enemyTurn(), 500);
    }

    async enemyTurn() {
        for (const enemy of this.enemies) {
            if (enemy.hp <= 0) continue;
            
            // Highlight active enemy
            const el = document.getElementById(`enemy-${enemy.id}`);
            el.classList.add('shake');
            
            await this.executeIntent(enemy);
            
            // Tick poison
            if (enemy.status.poison > 0) {
                this.damageEnemy(enemy, enemy.status.poison, true);
                enemy.status.poison--;
            }
            
            await new Promise(r => setTimeout(r, 600));
            el.classList.remove('shake');
        }
        
        // Tick player statuses
        if (this.statuses.weak > 0) this.statuses.weak--;
        if (this.statuses.vulnerable > 0) this.statuses.vulnerable--;
        
        this.enemies.forEach(e => {
            if (e.status.weak > 0) e.status.weak--;
            if (e.status.vulnerable > 0) e.status.vulnerable--;
            e.intent = this.rollIntent(e);
        });

        this.startPlayerTurn();
    }

    rollIntent(enemy) {
        const i = enemy.intents[Math.floor(this.random() * enemy.intents.length)];
        switch(i) {
            case 'attack': return { type: 'attack', value: 6 + this.floor };
            case 'defend': return { type: 'defend', value: 6 + this.floor };
            case 'debuff': return { type: 'debuff', value: 2, effect: 'weak' };
            case 'multi_attack': return { type: 'attack', value: 3 + Math.floor(this.floor/2), hits: 3 };
            case 'big_attack': return { type: 'attack', value: 15 + this.floor * 2 };
            case 'buff': return { type: 'buff', effect: 'strength', value: 2 };
            case 'boss_pattern': return { type: 'attack', value: 10 + this.turn * 2, hits: 2 };
            default: return { type: 'attack', value: 5 };
        }
    }

    async executeIntent(enemy) {
        const intent = enemy.intent;
        let dmg = intent.value || 0;
        if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (this.statuses.vulnerable > 0) dmg = Math.floor(dmg * 1.5);

        switch(intent.type) {
            case 'attack':
                const hits = intent.hits || 1;
                for(let h=0; h<hits; h++) {
                    this.damagePlayer(dmg);
                    if (this.statuses.thorns > 0) this.damageEnemy(enemy, this.statuses.thorns, true);
                    await new Promise(r => setTimeout(r, 200));
                }
                break;
            case 'defend':
                enemy.block += intent.value;
                this.playSound('block');
                break;
            case 'debuff':
                this.statuses[intent.effect] += intent.value;
                break;
            case 'buff':
                enemy.strength = (enemy.strength || 0) + intent.value;
                break;
        }
        this.updateCombatUI();
    }

    damagePlayer(amt) {
        if (amt <= 0) return;
        if (this.block >= amt) {
            this.block -= amt;
            this.playSound('block');
        } else {
            const actual = amt - this.block;
            this.block = 0;
            this.hp -= actual;
            this.playSound('hit');
            document.getElementById('player-area').classList.add('shake');
            setTimeout(() => document.getElementById('player-area').classList.remove('shake'), 300);
        }
        this.createFloaty(amt, 'player-stats', '#ef4444');
        if (this.hp <= 0) this.gameOver(false);
        this.updateHUD();
        this.updateCombatUI();
    }

    damageEnemy(enemy, amt, isPure = false) {
        let actualAmt = amt;
        if (!isPure) {
            if (this.statuses.strength > 0) actualAmt += this.statuses.strength;
            if (this.statuses.weak > 0) actualAmt = Math.floor(actualAmt * 0.75);
            if (enemy.status.vulnerable > 0) actualAmt = Math.floor(actualAmt * 1.5);
        }

        if (enemy.block >= actualAmt) {
            enemy.block -= actualAmt;
            this.playSound('block');
        } else {
            const hpDmg = actualAmt - enemy.block;
            enemy.block = 0;
            enemy.hp -= hpDmg;
            this.playSound('hit');
        }
        
        this.createFloaty(actualAmt, `enemy-${enemy.id}`, '#f87171');
        if (enemy.hp <= 0) {
            enemy.hp = 0;
            if (this.enemies.every(e => e.hp <= 0)) this.winCombat();
        }
        this.updateCombatUI();
    }

    selectCard(card, index) {
        if (!this.isPlayerTurn || this.energy < card.cost) return;
        if (this.selectedCardIndex === index) {
            this.selectedCard = null;
            this.selectedCardIndex = -1;
        } else {
            this.selectedCard = card;
            this.selectedCardIndex = index;
        }
        this.updateCombatUI();
    }

    playCard(card, target = null) {
        if (this.energy < card.cost) return;
        this.energy -= card.cost;
        
        // Effects
        if (card.damage) {
            if (card.aoe) this.enemies.forEach(e => this.damageEnemy(e, card.damage));
            else if (target) this.damageEnemy(target, card.damage);
        }
        if (card.block) this.block += card.block;
        if (card.draw) this.drawCards(card.draw);
        if (card.energy) this.energy += card.energy;
        if (card.vulnerable) {
            if (card.aoe) this.enemies.forEach(e => e.status.vulnerable += card.vulnerable);
            else if (target) target.status.vulnerable += card.vulnerable;
        }
        if (card.weak) {
            if (card.aoe) this.enemies.forEach(e => e.status.weak += card.weak);
            else if (target) target.status.weak += card.weak;
            if (card.self_weak) this.statuses.weak += card.weak;
        }
        if (card.poison) {
            if (card.poison_aoe) this.enemies.forEach(e => e.status.poison += card.poison_aoe);
            else if (target) target.status.poison += card.poison;
        }
        if (card.strength) this.statuses.strength += card.strength;
        if (card.thorns) this.statuses.thorns += card.thorns;
        if (card.metallicize) this.statuses.metallicize += card.metallicize;
        if (card.heal) { this.hp = Math.min(this.maxHp, this.hp + card.heal); this.updateHUD(); }
        if (card.discard_draw) {
            const count = this.hand.length - 1; // All except this one
            this.discardPile.push(...this.hand.filter((c, i) => i !== this.selectedCardIndex));
            this.hand = [];
            this.drawCards(count);
        }

        this.playSound('card');

        // Move to discard or exhaust
        if (!card.exhaust) this.discardPile.push(this.hand.splice(this.selectedCardIndex, 1)[0]);
        else this.hand.splice(this.selectedCardIndex, 1);

        this.selectedCard = null;
        this.selectedCardIndex = -1;
        this.updateCombatUI();

        if (this.enemies.every(e => e.hp <= 0)) this.winCombat();
    }

    winCombat() {
        setTimeout(() => {
            if (this.currentNode.type === 'boss') this.gameOver(true);
            else {
                this.showRewardScreen();
                if (this.hasRelic('rusty_can')) { this.hp = Math.min(this.maxHp, this.hp + 5); this.updateHUD(); }
                this.gold += 20 + Math.floor(this.random() * 20);
                if (this.hasRelic('golden_leaf')) this.gold += 15;
                this.updateHUD();
            }
        }, 800);
    }

    // --- UI Rendering ---

    showScreen(id) {
        this.screens.forEach(s => document.getElementById(`screen-${s}`).classList.add('hidden'));
        document.getElementById(`screen-${id}`).classList.remove('hidden');
    }

    updateHUD() {
        document.getElementById('hud-hp').innerText = `❤️ HP: ${this.hp}/${this.maxHp}`;
        document.getElementById('hud-gold').innerText = `💰 Gold: ${this.gold}`;
        document.getElementById('hud-floor').innerText = `🌱 Row: ${this.floor}`;
        document.getElementById('hud-deck-btn').innerText = `🎴 Deck: ${this.deck.length}`;
        
        const relicsCont = document.getElementById('hud-relics');
        relicsCont.innerHTML = '';
        this.relics.forEach(r => {
            const el = document.createElement('span');
            el.className = 'relic-icon';
            el.innerText = r.emoji;
            el.title = `${r.name}: ${r.desc}`;
            relicsCont.appendChild(el);
        });
    }

    updateCombatUI() {
        // Enemies
        const row = document.getElementById('enemies-row');
        row.innerHTML = '';
        this.enemies.forEach(e => {
            const div = document.createElement('div');
            div.id = `enemy-${e.id}`;
            div.className = `enemy ${this.selectedCard && this.selectedCard.type === 'attack' && !this.selectedCard.aoe ? 'targetable' : ''} ${e.hp <= 0 ? 'hidden' : ''}`;
            
            let intentStr = '';
            if (e.intent.type === 'attack') intentStr = `⚔️ ${e.intent.value}${e.intent.hits ? 'x'+e.intent.hits : ''}`;
            else if (e.intent.type === 'defend') intentStr = `🛡️ ${e.intent.value}`;
            else intentStr = '✨';

            div.innerHTML = `
                <div class="enemy-intent">${intentStr}</div>
                <div class="enemy-sprite">${e.emoji}</div>
                <div class="stat-bar hp-bar"><div class="hp-fill" style="width: ${(e.hp/e.maxHp)*100}%"></div><span>${e.hp}/${e.maxHp}</span></div>
                ${e.block > 0 ? `<div class="block-icon">${e.block}</div>` : ''}
                <div class="status-list">
                    ${e.status.weak > 0 ? `<div class="status-item">💢 ${e.status.weak}</div>` : ''}
                    ${e.status.vulnerable > 0 ? `<div class="status-item">🎯 ${e.status.vulnerable}</div>` : ''}
                    ${e.status.poison > 0 ? `<div class="status-item">🤢 ${e.status.poison}</div>` : ''}
                </div>
            `;
            div.onclick = () => {
                if (this.selectedCard) {
                    if (this.selectedCard.type === 'attack' && !this.selectedCard.aoe) this.playCard(this.selectedCard, e);
                    else if (this.selectedCard.type === 'skill' && (this.selectedCard.poison || this.selectedCard.weak || this.selectedCard.vulnerable) && !this.selectedCard.aoe) this.playCard(this.selectedCard, e);
                }
            };
            row.appendChild(div);
        });

        // Player Stats
        document.getElementById('player-hp-fill').style.width = `${(this.hp/this.maxHp)*100}%`;
        document.getElementById('player-hp-text').innerText = `${this.hp}/${this.maxHp}`;
        const pBlock = document.getElementById('player-block');
        if (this.block > 0) { pBlock.innerText = this.block; pBlock.classList.remove('hidden'); }
        else pBlock.classList.add('hidden');
        
        const pStatus = document.getElementById('player-statuses');
        pStatus.innerHTML = '';
        Object.entries(this.statuses).forEach(([k, v]) => {
            if (v > 0) {
                const el = document.createElement('div');
                el.className = 'status-item';
                el.innerText = `${k === 'weak' ? '💢' : k === 'vulnerable' ? '🎯' : k === 'poison' ? '🤢' : k === 'strength' ? '💪' : k === 'thorns' ? '🌵' : '🛡️'} ${v}`;
                pStatus.appendChild(el);
            }
        });

        // Hand
        const handDiv = document.getElementById('hand');
        handDiv.innerHTML = '';
        this.hand.forEach((c, i) => {
            const cardEl = this.createCardElement(c);
            if (this.energy < c.cost) cardEl.classList.add('unaffordable');
            if (this.selectedCardIndex === i) cardEl.classList.add('selected');
            cardEl.onclick = (e) => {
                e.stopPropagation();
                if (c.aoe || c.type === 'power' || c.block || c.draw || c.energy || c.heal) {
                    this.selectedCardIndex = i; // Needed for playCard
                    this.playCard(c);
                } else {
                    this.selectCard(c, i);
                }
            };
            handDiv.appendChild(cardEl);
        });

        document.getElementById('energy-text').innerText = `${this.energy}/${this.maxEnergy}`;
        document.getElementById('draw-pile').innerText = `📥 ${this.drawPile.length}`;
        document.getElementById('discard-pile').innerText = `📤 ${this.discardPile.length}`;
        document.getElementById('end-turn-btn').disabled = !this.isPlayerTurn;
    }

    createCardElement(c) {
        const div = document.createElement('div');
        div.className = `card card-rarity-${c.rarity}`;
        div.innerHTML = `
            <div class="card-cost">${c.cost}</div>
            <div class="card-name">${c.name}</div>
            <div class="card-art">${c.emoji}</div>
            <div class="card-desc">${c.desc}</div>
        `;
        return div;
    }

    // --- Screen Handlers ---

    showRewardScreen(title = 'Battle Victory!') {
        this.showScreen('reward');
        document.getElementById('reward-title').innerText = title;
        const items = document.getElementById('reward-items');
        items.innerHTML = '';
        
        // Card choices
        const choices = [];
        for (let i = 0; i < 3; i++) {
            const r = this.random();
            let pool = CARDS.filter(c => c.rarity === RARITY.COMMON);
            if (r > 0.9) pool = CARDS.filter(c => c.rarity === RARITY.RARE);
            else if (r > 0.7) pool = CARDS.filter(c => c.rarity === RARITY.UNCOMMON);
            choices.push(pool[Math.floor(this.random() * pool.length)]);
        }

        choices.forEach(c => {
            const cont = document.createElement('div');
            cont.className = 'reward-item';
            const cardEl = this.createCardElement(c);
            cardEl.onclick = () => {
                this.deck.push({...c, instanceId: Date.now() + Math.random()});
                this.showScreen('map');
                this.updateHUD();
            };
            cont.appendChild(cardEl);
            items.appendChild(cont);
        });

        // Relic if Elite
        if (this.currentNode?.type === 'elite') {
            const relic = RELICS[Math.floor(this.random() * RELICS.length)];
            const rDiv = document.createElement('div');
            rDiv.className = 'relic-reward glass-panel';
            rDiv.style.padding = '20px';
            rDiv.innerHTML = `<div>Relic: ${relic.emoji} ${relic.name}</div><div style="font-size: 0.8rem">${relic.desc}</div>`;
            rDiv.onclick = () => {
                this.gainRelic(relic);
                rDiv.remove();
            };
            items.appendChild(rDiv);
        }

        const skip = document.createElement('button');
        skip.className = 'secondary-btn';
        skip.innerText = 'Skip Rewards';
        skip.onclick = () => this.showScreen('map');
        items.appendChild(skip);
    }

    gainRelic(relic) {
        if (this.hasRelic(relic.id)) return;
        this.relics.push(relic);
        if (relic.id === 'clockwork_heart') { this.maxHp += 10; this.hp += 10; }
        this.updateHUD();
        this.playSound('coin');
    }

    hasRelic(id) { return this.relics.some(r => r.id === id); }

    showShopScreen() {
        this.showScreen('shop');
        const items = document.getElementById('shop-items');
        items.innerHTML = '';
        
        // 3 Cards, 1 Relic
        for (let i = 0; i < 3; i++) {
            const c = CARDS[Math.floor(this.random() * CARDS.length)];
            const price = c.rarity === 'rare' ? 150 : (c.rarity === 'uncommon' ? 100 : 50);
            const cont = document.createElement('div');
            cont.className = 'shop-item';
            const cardEl = this.createCardElement(c);
            const btn = document.createElement('button');
            btn.className = 'primary-btn';
            btn.innerHTML = `🛒 Buy (${price}G)`;
            btn.disabled = this.gold < price;
            btn.onclick = () => {
                this.gold -= price;
                this.deck.push({...c, instanceId: Date.now()});
                cont.style.opacity = '0.5';
                btn.disabled = true;
                this.updateHUD();
                this.playSound('coin');
            };
            cont.appendChild(cardEl);
            cont.appendChild(btn);
            items.appendChild(cont);
        }

        document.getElementById('shop-leave-btn').onclick = () => this.showScreen('map');
    }

    showRestScreen() {
        this.showScreen('rest');
        document.getElementById('rest-heal-btn').onclick = () => {
            this.hp = Math.min(this.maxHp, this.hp + Math.floor(this.maxHp * 0.3));
            this.updateHUD();
            this.showScreen('map');
        };
        document.getElementById('rest-upgrade-btn').onclick = () => {
            this.showDeck(true); // Upgrade mode
        };
    }

    showEventScreen() {
        const ev = EVENTS[Math.floor(this.random() * EVENTS.length)];
        this.showScreen('event');
        document.getElementById('event-title').innerText = ev.title;
        document.getElementById('event-text').innerText = ev.text;
        const choices = document.getElementById('event-choices');
        choices.innerHTML = '';
        ev.choices.forEach(c => {
            const btn = document.createElement('button');
            btn.className = 'primary-btn';
            btn.innerText = c.text;
            btn.onclick = () => {
                if (c.action === 'heal') this.hp = Math.min(this.maxHp, this.hp + c.value);
                if (c.action === 'gold') this.gold += c.value;
                if (c.action === 'remove') this.showDeck(false, true);
                if (c.action === 'relic_damage') {
                    this.hp -= c.value;
                    this.gainRelic(RELICS[Math.floor(this.random() * RELICS.length)]);
                }
                this.updateHUD();
                if (c.action !== 'remove') this.showScreen('map');
            };
            choices.appendChild(btn);
        });
    }

    showDeck(upgradeMode = false, removeMode = false) {
        document.getElementById('modal-container').classList.remove('hidden');
        document.getElementById('modal-title').innerText = upgradeMode ? 'Choose a card to Upgrade' : (removeMode ? 'Choose a card to Remove' : 'Your Deck');
        const body = document.getElementById('modal-body');
        body.innerHTML = '';
        this.deck.forEach((c, i) => {
            const el = this.createCardElement(c);
            if (upgradeMode || removeMode) {
                el.style.cursor = 'pointer';
                el.onclick = () => {
                    if (upgradeMode) {
                        c.name += '+';
                        if (c.damage) c.damage += 3;
                        if (c.block) c.block += 3;
                        if (c.cost > 0 && this.random() > 0.5) c.cost--;
                        c.desc = c.desc.replace(/\d+/, (m) => parseInt(m) + 3);
                    } else if (removeMode) {
                        this.deck.splice(i, 1);
                    }
                    this.closeModal();
                    this.showScreen('map');
                    this.updateHUD();
                };
            }
            body.appendChild(el);
        });
    }

    closeModal() {
        document.getElementById('modal-container').classList.add('hidden');
    }

    gameOver(victory) {
        this.showScreen('gameover');
        document.getElementById('gameover-title').innerText = victory ? 'Victory!' : 'Garden Overrun...';
        document.getElementById('run-stats').innerHTML = `
            <p>Floors Reached: ${this.floor}</p>
            <p>Gold Collected: ${this.gold}</p>
            <p>Cards in Deck: ${this.deck.length}</p>
        `;
        this.playSound(victory ? 'victory' : 'hit');
    }

    // --- Helpers ---

    random() {
        this.seed = (this.seed * 16807) % 2147483647;
        return (this.seed - 1) / 2147483646;
    }

    shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(this.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    createFloaty(text, parentId, color) {
        const parent = document.getElementById(parentId);
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const el = document.createElement('div');
        el.className = 'floaty';
        el.innerText = text;
        el.style.color = color;
        el.style.left = (rect.left + rect.width/2) + 'px';
        el.style.top = rect.top + 'px';
        document.getElementById('floaty-container').appendChild(el);
        setTimeout(() => el.remove(), 1000);
    }

    // --- Audio ---

    toggleMute() {
        this.isMuted = !this.isMuted;
        document.getElementById('mute-btn').innerText = this.isMuted ? '🔇' : '🔊';
    }

    playSound(type) {
        if (this.isMuted) return;
        if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        const now = this.audioCtx.currentTime;

        switch(type) {
            case 'start':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.2);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                osc.start();
                osc.stop(now + 0.2);
                break;
            case 'card':
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                osc.start();
                osc.stop(now + 0.1);
                break;
            case 'hit':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(100, now);
                osc.frequency.linearRampToValueAtTime(50, now + 0.2);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
                osc.start();
                osc.stop(now + 0.2);
                break;
            case 'block':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, now);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
                osc.start();
                osc.stop(now + 0.1);
                break;
            case 'coin':
                osc.type = 'square';
                osc.frequency.setValueAtTime(987, now);
                osc.frequency.setValueAtTime(1318, now + 0.05);
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                osc.start();
                osc.stop(now + 0.2);
                break;
            case 'turn_start':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(220, now);
                osc.frequency.exponentialRampToValueAtTime(440, now + 0.2);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                osc.start();
                osc.stop(now + 0.3);
                break;
            case 'victory':
                [523, 659, 783, 1046].forEach((f, i) => {
                    const o = this.audioCtx.createOscillator();
                    const g = this.audioCtx.createGain();
                    o.connect(g); g.connect(this.audioCtx.destination);
                    o.frequency.setValueAtTime(f, now + i * 0.1);
                    g.gain.setValueAtTime(0.1, now + i * 0.1);
                    g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.4);
                    o.start(now + i * 0.1);
                    o.stop(now + i * 0.1 + 0.4);
                });
                break;
        }
    }
}

const game = new Game();
