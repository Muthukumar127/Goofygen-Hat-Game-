// Hat Hunt: Goofygen vs Asro - Game Code (Campaign, Mobile & Flow Edition)
// Core engine, physics, AI system, procedural parallax, sound synthesizer, and UI manager.

// --- MOBILE DEVICE DETECTION ---
const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 800;

// --- AUDIO SYNTHESIZER ---
const Sound = {
    ctx: null,
    enabled: true,

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },

    playJump() {
        if (!this.enabled) return;
        this.init();
        const ctx = this.ctx;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(650, ctx.currentTime + 0.15);

        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.15);

        osc.start();
        osc.stop(ctx.currentTime + 0.15);
    },

    playCollect() {
        if (!this.enabled) return;
        this.init();
        const ctx = this.ctx;
        if (ctx.state === 'suspended') ctx.resume();

        const now = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio
        notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.05);

            gain.gain.setValueAtTime(0.1, now + idx * 0.05);
            gain.gain.linearRampToValueAtTime(0.01, now + idx * 0.05 + 0.1);

            osc.start(now + idx * 0.05);
            osc.stop(now + idx * 0.05 + 0.1);
        });
    },

    playHurt() {
        if (!this.enabled) return;
        this.init();
        const ctx = this.ctx;
        if (ctx.state === 'suspended') ctx.resume();

        const now = ctx.currentTime;

        const bufferSize = ctx.sampleRate * 0.22;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now);
        filter.frequency.exponentialRampToValueAtTime(80, now + 0.22);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.22);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(30, now + 0.18);
        
        oscGain.gain.setValueAtTime(0.15, now);
        oscGain.gain.linearRampToValueAtTime(0.01, now + 0.18);

        osc.connect(oscGain);
        oscGain.connect(ctx.destination);

        noise.start(now);
        noise.stop(now + 0.22);
        osc.start(now);
        osc.stop(now + 0.18);
    },

    playSpeedBoost() {
        if (!this.enabled) return;
        this.init();
        const ctx = this.ctx;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(250, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.35);

        filter.type = 'highpass';
        filter.frequency.setValueAtTime(350, ctx.currentTime);

        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.005, ctx.currentTime + 0.35);

        osc.start();
        osc.stop(ctx.currentTime + 0.35);
    },

    playWarningBeep() {
        if (!this.enabled) return;
        this.init();
        const ctx = this.ctx;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.005, ctx.currentTime + 0.12);

        osc.start();
        osc.stop(ctx.currentTime + 0.12);
    },

    playWin() {
        if (!this.enabled) return;
        this.init();
        const ctx = this.ctx;
        if (ctx.state === 'suspended') ctx.resume();

        const now = ctx.currentTime;
        const melody = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50, 1318.51, 1046.50];
        const durations = [0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.15, 0.15, 0.3];

        let time = now;
        melody.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, time);

            gain.gain.setValueAtTime(0.08, time);
            gain.gain.linearRampToValueAtTime(0.01, time + durations[idx]);

            osc.start(time);
            osc.stop(time + durations[idx]);
            time += durations[idx] * 0.85;
        });
    },

    playLose() {
        if (!this.enabled) return;
        this.init();
        const ctx = this.ctx;
        if (ctx.state === 'suspended') ctx.resume();

        const now = ctx.currentTime;
        const melody = [392.00, 349.23, 311.13, 261.63, 196.00];
        const durations = [0.18, 0.18, 0.18, 0.3, 0.5];

        let time = now;
        melody.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, time);

            gain.gain.setValueAtTime(0.12, time);

            if (idx === 4) {
                const lfo = ctx.createOscillator();
                const lfoGain = ctx.createGain();
                lfo.frequency.value = 6;
                lfoGain.gain.value = 8;
                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);
                lfo.start(time);
                lfo.stop(time + durations[idx]);
            }

            gain.gain.linearRampToValueAtTime(0.01, time + durations[idx]);

            osc.start(time);
            osc.stop(time + durations[idx]);
            time += durations[idx] * 0.9;
        });
    },

    playCountdownBeep(isStart) {
        if (!this.enabled) return;
        this.init();
        const ctx = this.ctx;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        if (isStart) {
            osc.type = 'square';
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            gain.gain.setValueAtTime(0.12, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            osc.start();
            osc.stop(ctx.currentTime + 0.3);
        } else {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, ctx.currentTime);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.12);
            osc.start();
            osc.stop(ctx.currentTime + 0.12);
        }
    }
};

const Music = {
    osc: null,
    gain: null,
    isPlaying: false,
    tempo: 130, // BPM
    step: 0,
    nextNoteTime: 0,
    
    // retro bassline loop: 8 steps
    melodyNormal: [110, 110, 130, 110, 146, 110, 165, 110], 
    melodyIntense: [110, 165, 130, 196, 146, 220, 165, 246], 
    
    start() {
        if (!Sound.enabled) return;
        Sound.init();
        if (this.isPlaying) return;
        this.isPlaying = true;
        this.step = 0;
        this.nextNoteTime = Sound.ctx.currentTime;
        this.scheduler();
    },
    
    stop() {
        this.isPlaying = false;
    },
    
    scheduler() {
        if (!this.isPlaying) return;
        
        while (this.nextNoteTime < Sound.ctx.currentTime + 0.1) {
            this.playStep(this.step, this.nextNoteTime);
            
            const secondsPerBeat = 60.0 / (finalChaseMode ? 180 : this.tempo); 
            const stepDuration = secondsPerBeat / 2; // eighth notes
            
            this.nextNoteTime += stepDuration;
            this.step = (this.step + 1) % 8;
        }
        
        setTimeout(() => this.scheduler(), 25);
    },
    
    playStep(step, time) {
        if (!Sound.enabled) return;
        const ctx = Sound.ctx;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        const note = finalChaseMode ? this.melodyIntense[step] : this.melodyNormal[step];
        osc.type = finalChaseMode ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(note, time);
        
        gain.gain.setValueAtTime(0.04, time);
        gain.gain.linearRampToValueAtTime(0.001, time + 0.15);
        
        osc.start(time);
        osc.stop(time + 0.18);
        
        if (finalChaseMode && step % 2 === 1) {
            const noiseOsc = ctx.createOscillator();
            const noiseGain = ctx.createGain();
            noiseOsc.connect(noiseGain);
            noiseGain.connect(ctx.destination);
            
            noiseOsc.type = 'triangle';
            noiseOsc.frequency.setValueAtTime(8000, time);
            
            noiseGain.gain.setValueAtTime(0.005, time);
            noiseGain.gain.linearRampToValueAtTime(0.0001, time + 0.04);
            
            noiseOsc.start(time);
            noiseOsc.stop(time + 0.05);
        }
    }
};

function playCountdownSound(val) {
    if (val === 0) {
        Sound.playCountdownBeep(true);
    } else {
        Sound.playCountdownBeep(false);
    }
}

// --- SPRITE IMAGE AUTO-TRIMMER ---
function trimSprite(img) {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    let imgData;
    try {
        imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } catch (e) {
        return img;
    }
    
    const data = imgData.data;

    let minX = canvas.width, maxX = 0;
    let minY = canvas.height, maxY = 0;
    let found = false;

    for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
            const alpha = data[(y * canvas.width + x) * 4 + 3];
            if (alpha > 5) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
                found = true;
            }
        }
    }

    if (!found) return img;

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;

    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = cropW;
    cropCanvas.height = cropH;
    const cropCtx = cropCanvas.getContext('2d');
    cropCtx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

    cropCanvas.offsetX = minX;
    cropCanvas.offsetY = minY;
    cropCanvas.origW = img.width;
    cropCanvas.origH = img.height;

    return cropCanvas;
}

// --- SPRITE REGISTRY ---
const SpriteAssets = {
    // Goofy sprites
    goofy_idle: 'Assets/Goofy idle.png',
    goofy_run1: 'Assets/Goofy Run 1.png',
    goofy_run2: 'Assets/Goofy Run 2.png',
    goofy_jump: 'Assets/Goofy jump.png',
    goofy_win: 'Assets/Goofy win.png',
    goofy_lose: 'Assets/Goofy Lose.png',

    // Asro sprites
    asro_idle: 'Assets/Asro idle.png',
    asro_run1: 'Assets/Asro run 1.png',
    asro_run2: 'Assets/Asro run 2.png',
    asro_jump: 'Assets/Asro jump.png',
    asro_win1: 'Assets/Asro win pose 1.png',
    asro_win2: 'Assets/Asro win pose 2.png',

    // Collectibles
    chess1: 'Assets/Chess Pices 1.png', 
    chess2: 'Assets/Chess Pices 3.png', 
    chess3: 'Assets/Chess Pices 4.png', 
    chess4: 'Assets/Chess Pices 2.png', 
    chess5: 'Assets/Chess Pices 5.png', 
    chess6: 'Assets/Chess Pices 6.png', 

    // Obstacles
    ob_box: 'Assets/box ob.png',
    ob_fire: 'Assets/fire ob.png',
    ob_fire_large: 'Assets/Fire_Ob.png',
    ob_barrier: 'Assets/Barrier ob.png',
    ob_barrier2: 'Assets/Barrier 2 Ob.png',
    ob_hole: 'Assets/Hole ob.png'
};

const Sprites = {}; 
let assetsLoaded = 0;
const totalAssets = Object.keys(SpriteAssets).length;

function loadAssets(callback) {
    let loadedCount = 0;
    const keys = Object.keys(SpriteAssets);
    
    keys.forEach(key => {
        const img = new Image();
        img.src = SpriteAssets[key];
        img.onload = () => {
            Sprites[key] = trimSprite(img);
            loadedCount++;
            assetsLoaded = loadedCount;
            if (loadedCount === totalAssets) callback();
        };
        img.onerror = () => {
            console.error('Failed to load asset: ', SpriteAssets[key]);
            loadedCount++;
            if (loadedCount === totalAssets) callback();
        };
    });
}

// --- PROCEDURAL PARALLAX MAPS ---
const MAPS = {
    dubai: {
        name: "Dubai Streetz",
        skyGrad: ["#090525", "#1c0d45"],
        floorColor: "#1d1933",
        floorLineColor: "#00ffff",
        bgColor: "#080420",
        ambientParticleColor: "rgba(0, 255, 255, 0.4)",
        drawLayers(ctx, camX, w, h) {
            ctx.fillStyle = "#0a0624";
            this.drawSkyscrapers(ctx, camX * 0.05, w, h, 280, 220, 1);
            ctx.fillStyle = "#140e3d";
            this.drawSkyscrapers(ctx, camX * 0.15, w, h, 180, 140, 2);
            this.drawDubaiProps(ctx, camX * 0.4, w, h);
        },
        drawSkyscrapers(ctx, scrollX, w, h, baseH, spacing, seedMultiplier) {
            const startIdx = Math.floor(scrollX / spacing) - 1;
            const endIdx = startIdx + Math.ceil(w / spacing) + 2;
            const groundY = h - 100;

            for (let i = startIdx; i <= endIdx; i++) {
                const seed = (i * 9301 + 49297 * seedMultiplier) % 233280;
                const x = i * spacing - (scrollX % spacing);
                const height = baseH + (seed % 150);
                const width = 80 + (seed % 60);

                ctx.fillRect(x, groundY - height, width, height);

                if (i % 4 === 0) {
                    ctx.fillStyle = ctx.fillStyle;
                    ctx.fillRect(x + width/2 - 4, groundY - height - 40, 8, 40);
                    ctx.fillRect(x + width/2 - 1, groundY - height - 80, 2, 40);
                    ctx.fillStyle = "#ff0000";
                    ctx.fillRect(x + width/2 - 2, groundY - height - 82, 4, 4);
                    ctx.fillStyle = "#0a0624";
                }

                ctx.fillStyle = (seed % 2 === 0) ? "rgba(0, 255, 255, 0.2)" : "rgba(255, 0, 127, 0.2)";
                const stepX = isMobileDevice ? 24 : 16;
                const stepY = isMobileDevice ? 35 : 25;
                const rows = Math.floor(height / stepY);
                const cols = Math.floor(width / stepX);
                for (let r = 1; r < rows - 1; r++) {
                    for (let c = 1; c < cols - 1; c++) {
                        if ((seed + r * 7 + c * 13) % 4 === 0) {
                            ctx.fillRect(x + c * stepX + 2, groundY - height + r * stepY, 4, 6);
                        }
                    }
                }
                ctx.fillStyle = "#140e3d";
            }
        },
        drawDubaiProps(ctx, scrollX, w, h) {
            const spacing = 320;
            const startIdx = Math.floor(scrollX / spacing) - 1;
            const endIdx = startIdx + Math.ceil(w / spacing) + 2;
            const groundY = h - 100;

            for (let i = startIdx; i <= endIdx; i++) {
                const x = i * spacing - (scrollX % spacing);
                ctx.fillStyle = "#0f0b24";
                ctx.fillRect(x, groundY - 70, 8, 70);

                ctx.strokeStyle = "#00ffcc";
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(x + 4, groundY - 70, 20, Math.PI, 1.8 * Math.PI);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(x + 4, groundY - 70, 20, 1.2 * Math.PI, 2.0 * Math.PI);
                ctx.stroke();
                
                ctx.fillStyle = "#ff007f";
                ctx.fillRect(x + 140, groundY - 90, 4, 90);
                ctx.fillStyle = "#ffff00";
                ctx.beginPath();
                ctx.arc(x + 142, groundY - 90, 8, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
};

// --- CAMPAIGN CONFIG ---
const LEVELS = [
    { num: 0, key: 'dubai', name: "Follow Leon_Gx" }
];

// --- GAME CONFIG & CONSTANTS ---
const GAME_WIDTH = 1200;
const GAME_HEIGHT = 675;
const GROUND_Y = GAME_HEIGHT - 100;
const PHYSICS = {
    gravity: 0.75,
    baseSpeed: 6.0,
    speedPerChess: 0.5,
    speedDropPerMiss: 1.2,
    minSpeed: 2.2,
    maxSpeed: 14.0,
    drag: 0.98,
    knockback: -6.5
};

// --- GAME STATE ---
let currentLevel = 1;
let currentGameState = 'MENU'; // States: MENU, CHARSELECT, INTRO, PLAYING, PAUSED, GAMEOVER
let selectedCharacter = 'goofy'; 
let currentMapKey = 'dubai';
let gameTimer = 60;
let lastTime = 0;
let countdownTimerId = null;
let overdriveActive = false;
let finalChaseMode = false;
let gameMode = 'story'; // 'story' or 'endless'
let survivalTime = 0;
let distanceCovered = 0;
let totalChessCollected = 0;
let catchCount = 0;

// --- COUNTDOWN & OBSTACLE LIMIT STATE ---
let startCountdownActive = false;
let startCountdownVal = 3;
let goofyChaseDelayActive = false;
let goofyChaseDelayTimer = 0;
let playerObstacleHits = 0;

// --- DYNAMIC CAMERA & VIEWPORT ZOOM ---
let cameraX = 0;
let cameraZoom = 1.0;
let targetZoom = 1.0;
let baseZoom = 1.0;

// --- SMART SPANNING DISTANCES ---
const OBSTACLE_GAPS = {
    'box': 220,
    'fire': 280,
    'electric': 330,
    'hole': 310,
    'barrier': 250
};

// --- OBJECT POOLS ---
const particlePool = [];
const obstaclePool = [];
const chessPiecePool = [];

function initObjectPools() {
    const pLength = isMobileDevice ? 80 : 180;
    const oLength = isMobileDevice ? 15 : 25;
    const cLength = isMobileDevice ? 10 : 15;

    particlePool.length = 0;
    for (let i = 0; i < pLength; i++) {
        particlePool.push({
            active: false,
            x: 0, y: 0, vx: 0, vy: 0, color: '', size: 0, life: 0, maxLife: 0, type: ''
        });
    }

    obstaclePool.length = 0;
    for (let i = 0; i < oLength; i++) {
        obstaclePool.push({
            active: false,
            type: '', x: 0, y: 0, w: 0, h: 0, spriteKey: '', passed: false, animTimer: 0
        });
    }

    chessPiecePool.length = 0;
    for (let i = 0; i < cLength; i++) {
        chessPiecePool.push({
            active: false,
            index: 0, x: 0, y: 0, w: 0, h: 0, spriteKey: '', collected: false, passed: false, floatOffset: 0
        });
    }
}

// Spawner Helpers
function spawnParticle(x, y, vx, vy, color, size, maxLife, type = 'spark') {
    let p = particlePool.find(item => !item.active);
    if (!p) {
        p = particlePool.reduce((oldest, current) => current.life < oldest.life ? current : oldest, particlePool[0]);
    }
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.color = color;
    p.size = size;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.type = type;
}

function spawnObstacleFromPool(type, x, y, w, h, spriteKey) {
    let ob = obstaclePool.find(item => !item.active);
    if (!ob) {
        ob = { active: true };
        obstaclePool.push(ob);
    }
    ob.active = true;
    ob.type = type;
    ob.x = x;
    ob.y = y;
    ob.w = w;
    ob.h = h;
    ob.spriteKey = spriteKey;
    ob.passed = false;
    ob.animTimer = 0;
    return ob;
}

function spawnChessPieceFromPool(index, x, y) {
    let piece = chessPiecePool.find(item => !item.active);
    if (!piece) {
        piece = { active: true };
        chessPiecePool.push(piece);
    }
    piece.active = true;
    piece.index = index;
    piece.x = x;
    piece.y = y;
    piece.w = 40;
    piece.h = 55;
    piece.spriteKey = `chess${index}`;
    piece.collected = false;
    piece.passed = false;
    piece.floatOffset = Math.random() * Math.PI;
    
    if (selectedCharacter === 'goofy') {
        const activeTargeted = chessPieces.filter(p => p.active && p.targetedByAsro && !p.collected).length;
        if (asro.chessCount + activeTargeted < asro.maxChessLimit) {
            piece.targetedByAsro = Math.random() < 0.5;
        } else {
            piece.targetedByAsro = false;
        }
    } else {
        piece.targetedByAsro = false;
    }
    return piece;
}

let floatTexts = [];
function spawnFloatText(x, y, text, color) {
    floatTexts.push({ x, y, text, color, life: 65 });
}

let speedLines = [];

// Players
const goofy = {
    x: 200,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    w: 120,
    h: 220,
    jumping: false,
    speedScale: PHYSICS.baseSpeed,
    chessCount: 0,
    collectedBits: [false, false, false, false, false, false],
    score: 0,
    hurtTimer: 0,
    speedGlowTimer: 0,
    state: 'idle',
    facingRight: true,
    fallingInHole: false,
    holeTimer: 0,
    invincibleTimer: 0,
    stunTimer: 0
};

const asro = {
    x: 550,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    w: 104,
    h: 200,
    jumping: false,
    speedScale: PHYSICS.baseSpeed + 0.8,
    chessCount: 0,
    collectedBits: [false, false, false, false, false, false],
    score: 0,
    hurtTimer: 0,
    speedGlowTimer: 0,
    state: 'run',
    facingRight: true,
    fallingInHole: false,
    holeTimer: 0,
    invincibleTimer: 0,
    stunTimer: 0
};

let playerChar = goofy;
let opponentChar = asro;

// Spawning tracking
let obstacles = [];
let chessPieces = [];
let lastSpawnX = 600;

// Inputs
const keys = {};
const touchStates = {
    left: false,
    right: false,
    jump: false
};

// --- INITIALIZATION ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

initObjectPools();

window.addEventListener('keydown', e => { keys[e.code] = true; });
window.addEventListener('keyup', e => { keys[e.code] = false; });

// Bind Touch buttons (with touchcancel and event preventions to fix multi-touch bugs)
function bindTouch(id, stateKey) {
    const btn = document.getElementById(id);
    if (!btn) return;
    const press = (e) => {
        e.preventDefault();
        touchStates[stateKey] = true;
    };
    const release = (e) => {
        e.preventDefault();
        touchStates[stateKey] = false;
    };
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
    
    btn.addEventListener('touchstart', press);
    btn.addEventListener('touchend', release);
    btn.addEventListener('touchcancel', release); 
}
bindTouch('touch-jump', 'jump');

// Mobile Button Controls - Separate Left/Right/Jump Buttons
function initMobileControls() {
    // Get directional button elements
    const btnLeft = document.querySelector('.touch-btn[data-direction="left"]');
    const btnRight = document.querySelector('.touch-btn[data-direction="right"]');
    const btnJump = document.querySelector('.btn-jump');
    
    // Left button handlers
    if (btnLeft) {
        btnLeft.addEventListener('mousedown', (e) => {
            e.preventDefault();
            touchStates.left = true;
            touchStates.right = false;
        });
        btnLeft.addEventListener('touchstart', (e) => {
            e.preventDefault();
            touchStates.left = true;
            touchStates.right = false;
        });
        btnLeft.addEventListener('mouseup', () => {
            touchStates.left = false;
        });
        btnLeft.addEventListener('touchend', () => {
            touchStates.left = false;
        });
        btnLeft.addEventListener('touchcancel', () => {
            touchStates.left = false;
        });
    }
    
    // Right button handlers
    if (btnRight) {
        btnRight.addEventListener('mousedown', (e) => {
            e.preventDefault();
            touchStates.right = true;
            touchStates.left = false;
        });
        btnRight.addEventListener('touchstart', (e) => {
            e.preventDefault();
            touchStates.right = true;
            touchStates.left = false;
        });
        btnRight.addEventListener('mouseup', () => {
            touchStates.right = false;
        });
        btnRight.addEventListener('touchend', () => {
            touchStates.right = false;
        });
        btnRight.addEventListener('touchcancel', () => {
            touchStates.right = false;
        });
    }
    
    // Jump button handlers
    if (btnJump) {
        btnJump.addEventListener('mousedown', (e) => {
            e.preventDefault();
            touchStates.jump = true;
        });
        btnJump.addEventListener('touchstart', (e) => {
            e.preventDefault();
            touchStates.jump = true;
        });
        btnJump.addEventListener('mouseup', () => {
            touchStates.jump = false;
        });
        btnJump.addEventListener('touchend', () => {
            touchStates.jump = false;
        });
        btnJump.addEventListener('touchcancel', () => {
            touchStates.jump = false;
        });
    }
}

// Initialize Mobile Controls
initMobileControls();

// Toggles & Settings Binds
let soundEnabled = true;
const soundSettingsBtn = document.getElementById('btn-settings-sound');
soundSettingsBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    Sound.enabled = soundEnabled;
    soundSettingsBtn.innerText = soundEnabled ? 'VOLUME: ON' : 'VOLUME: OFF';
    soundSettingsBtn.blur();
    if (!soundEnabled) {
        Music.stop();
    } else if (currentGameState === 'PLAYING') {
        Music.start();
    }
});

let mobileControlsEnabled = false;
const mobileSettingsBtn = document.getElementById('btn-settings-mobile');
const mobileOverlay = document.getElementById('mobile-controls');

function updateMobileControlsUI() {
    if (mobileControlsEnabled) {
        mobileOverlay.classList.remove('hidden');
        mobileSettingsBtn.innerText = 'ON SCREEN';
    } else {
        mobileOverlay.classList.add('hidden');
        mobileSettingsBtn.innerText = 'KEYBOARD';
    }
}

mobileSettingsBtn.addEventListener('click', () => {
    mobileControlsEnabled = !mobileControlsEnabled;
    updateMobileControlsUI();
    mobileSettingsBtn.blur();
});

// Setup click selectors for Character Selection Cards
const cardGoofy = document.getElementById('char-card-goofy');
const cardAsro = document.getElementById('char-card-asro');

cardGoofy.addEventListener('click', () => {
    selectedCharacter = 'goofy';
    cardGoofy.classList.add('selected');
    cardAsro.classList.remove('selected');
    Sound.init();
    Sound.playCollect();
});

cardAsro.addEventListener('click', () => {
    selectedCharacter = 'asro';
    cardAsro.classList.add('selected');
    cardGoofy.classList.remove('selected');
    Sound.init();
    Sound.playCollect();
});

// --- STATE NAVIGATORS ---
// Main Menu Story Mode Play
document.getElementById('btn-menu-play-story').addEventListener('click', () => {
    gameMode = 'story';
    showOverlay('char-select-menu');
    Sound.init();
    Sound.playCollect();
});

// Main Menu Endless Mode Play
document.getElementById('btn-menu-play-endless').addEventListener('click', () => {
    gameMode = 'endless';
    showOverlay('char-select-menu');
    Sound.init();
    Sound.playCollect();
});

// Main Menu Settings
document.getElementById('btn-menu-settings').addEventListener('click', () => {
    showOverlay('settings-menu');
});

// Settings Back
document.getElementById('btn-settings-back').addEventListener('click', () => {
    showOverlay('main-menu');
});

// Character Select Back
document.getElementById('btn-char-back').addEventListener('click', () => {
    showOverlay('main-menu');
});

// Fullscreens Binds
function requestFullscreen(element) {
    if (element.requestFullscreen) {
        element.requestFullscreen();
    } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullscreen();
    } else if (element.mozRequestFullScreen) {
        element.mozRequestFullScreen();
    } else if (element.msRequestFullscreen) {
        element.msRequestFullscreen();
    }
}

function exitFullscreen() {
    if (document.exitFullscreen) {
        document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
    } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
    }
}

function toggleFullscreen() {
    const wrapper = document.getElementById('game-wrapper');
    const isFS = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
    if (!isFS) {
        requestFullscreen(wrapper);
    } else {
        exitFullscreen();
    }
}

document.getElementById('btn-menu-fs').addEventListener('click', () => { toggleFullscreen(); });

// Exit button triggers
document.getElementById('btn-menu-exit').addEventListener('click', () => {
    // exit fullscreen, or reset if standard browser window
    if (document.fullscreenElement) {
        exitFullscreen();
    } else {
        window.location.reload();
    }
});

// Character Selection Start -> Cinematic Intro -> Play
document.getElementById('btn-char-start').addEventListener('click', () => {
    if (isMobileDevice) {
        requestFullscreen(document.getElementById('game-wrapper'));
    }
    startIntroScreen();
});

// Win Screen buttons
document.getElementById('btn-play-again').addEventListener('click', () => {
    // Always restart the same endless Dubai level
    currentLevel = 1;
    startIntroScreen(); 
});

document.getElementById('btn-exit-win').addEventListener('click', () => {
    currentLevel = 1;
    showOverlay('main-menu');
});

// Pause Screen buttons
document.getElementById('btn-exit-pause').addEventListener('click', () => {
    currentLevel = 1;
    showOverlay('main-menu');
});

// Pause / Resume HUD trigger
document.getElementById('btn-pause').addEventListener('click', () => {
    if (currentGameState === 'PLAYING') pauseGame();
});
document.getElementById('btn-resume').addEventListener('click', () => { resumeGame(); });
document.getElementById('btn-restart').addEventListener('click', () => { startIntroScreen(); });

// Fullscreen check listeners
document.addEventListener('fullscreenchange', handleFSChange);
document.addEventListener('webkitfullscreenchange', handleFSChange);
document.addEventListener('mozfullscreenchange', handleFSChange);
document.addEventListener('MSFullscreenChange', handleFSChange);

function handleFSChange() {
    const isFS = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
    const text = isFS ? '🗗' : '⛶';
    document.getElementById('btn-menu-fs').innerText = isFS ? 'WINDOWED' : 'FULLSCREEN';
    document.getElementById('btn-fullscreen-hud').innerText = text;
}

// --- STATE MANAGEMENT ---
function showOverlay(id) {
    if (id === 'main-menu') currentGameState = 'MENU';
    else if (id === 'char-select-menu') currentGameState = 'CHARSELECT';
    else if (id === 'settings-menu') currentGameState = 'SETTINGS';
    else if (id === 'intro-screen') currentGameState = 'INTRO';
    else if (id === 'pause-menu') currentGameState = 'PAUSED';
    else currentGameState = 'GAMEOVER';

    document.querySelectorAll('.overlay').forEach(el => el.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    
    // Hide HUD overlay unless in playing state
    if (currentGameState === 'PLAYING' || currentGameState === 'PAUSED') {
        document.getElementById('hud-overlay').style.display = 'flex';
    } else {
        document.getElementById('hud-overlay').style.display = 'none';
        document.getElementById('mobile-controls').classList.add('hidden');
    }

    if (countdownTimerId && currentGameState !== 'PLAYING') {
        clearInterval(countdownTimerId);
        countdownTimerId = null;
    }
}

// --- CINEMATIC INTRO ROUTINE ---
function startIntroScreen() {
    Sound.init();
    
    const lvl = LEVELS[currentLevel - 1] || LEVELS[0];
    document.getElementById('intro-level-title').innerText = lvl.name.toUpperCase();
    
    const introMsg = document.getElementById('intro-message');
    const goalText = document.getElementById('intro-goal-text');
    if (selectedCharacter === 'goofy') {
        introMsg.innerText = (gameMode === 'endless') ? "CHASE ASRO ENDLESSLY!" : "ASRO (DUBAI MAMA) STOLE YOUR HAT! CATCH HIM!";
        if (goalText) goalText.innerText = (gameMode === 'endless') ? "GOAL: CATCH ASRO FOR HIGHEST SCORE" : "GOAL: RECOVER THE HAT";
    } else {
        introMsg.innerText = (gameMode === 'endless') ? "ESCAPE FROM GOOFYGEN ENDLESSLY!" : "ESCAPE FROM GOOFYGEN (KUTTY PR) AND PROTECT THE HAT!";
        if (goalText) goalText.innerText = (gameMode === 'endless') ? "GOAL: SURVIVE AS LONG AS POSSIBLE" : "GOAL: PROTECT THE HAT";
    }

    showOverlay('intro-screen');

    // Pulsing countdown text
    const readyText = document.getElementById('intro-ready-text');
    readyText.innerText = "GET READY...";
    
    setTimeout(() => {
        readyText.innerText = "READY... GO!";
        setTimeout(() => {
            startGame();
        }, 800);
    }, 1500);
}

function startGame() {
    const lvl = LEVELS[currentLevel - 1] || LEVELS[0];
    currentMapKey = lvl.key;
    if (gameMode === 'endless') {
        document.getElementById('hud-level-badge').innerText = "FOLLOW LEON_GX";
    } else {
        document.getElementById('hud-level-badge').innerText = lvl.name.toUpperCase();
    }

    // Adjust responsive base camera zoom based on device viewport
    // Reduced zoom to accommodate 2x sprite size increase
    if (window.innerWidth < 800) {
        baseZoom = 0.74; 
    } else if (window.innerWidth < 1024) {
        baseZoom = 0.80; 
    } else {
        baseZoom = 0.85; 
    }

    // Reset Pools
    obstaclePool.forEach(o => o.active = false);
    chessPiecePool.forEach(c => c.active = false);
    particlePool.forEach(p => p.active = false);

    // Reset Characters
    goofy.x = 200;
    goofy.y = GROUND_Y;
    goofy.vx = 0;
    goofy.vy = 0;
    goofy.jumping = false;
    goofy.chessCount = 0;
    goofy.collectedBits = [false, false, false, false, false, false];
    goofy.score = 0;
    goofy.hurtTimer = 0;
    goofy.speedGlowTimer = 0;
    goofy.state = 'idle';
    goofy.facingRight = true;
    goofy.fallingInHole = false;
    goofy.invincibleTimer = 0;
    goofy.stunTimer = 0;

    asro.x = 550;
    asro.y = GROUND_Y;
    asro.vx = 0;
    asro.vy = 0;
    asro.jumping = false;
    
    finalChaseMode = false;
    if (selectedCharacter === 'goofy') {
        goofy.speedScale = 6.0;
        asro.speedScale = 9.0;
    } else {
        asro.speedScale = 6.0;
        goofy.speedScale = 9.0;
    }
    
    asro.chessCount = 0;
    asro.collectedBits = [false, false, false, false, false, false];
    asro.score = 0;
    asro.hurtTimer = 0;
    asro.speedGlowTimer = 0;
    asro.state = 'run';
    asro.facingRight = true;
    asro.fallingInHole = false;
    asro.invincibleTimer = 0;
    asro.stunTimer = 0;
    asro.maxChessLimit = (selectedCharacter === 'goofy') ? 1 : 6;
    asro.speedBoostTimer = 0;

    const playerHUDBox = document.getElementById('player-hud-box');
    const opponentHUDBox = document.getElementById('opponent-hud-box');

    if (selectedCharacter === 'goofy') {
        playerChar = goofy;
        opponentChar = asro;
        document.getElementById('player-hud-name').innerText = "GOOFYGEN (YOU)";
        document.getElementById('opponent-hud-name').innerText = "ASRO (AI)";
        playerHUDBox.className = "player-hud goofy-hud";
        opponentHUDBox.className = "player-hud asro-hud";
        document.getElementById('hat-indicator').innerText = "🤠 HAT";
    } else {
        playerChar = asro;
        opponentChar = goofy;
        document.getElementById('player-hud-name').innerText = "ASRO (YOU)";
        document.getElementById('opponent-hud-name').innerText = "GOOFYGEN (AI)";
        playerHUDBox.className = "player-hud asro-hud";
        opponentHUDBox.className = "player-hud goofy-hud";
        document.getElementById('hat-indicator').innerText = ""; 
    }

    cameraX = 0;
    cameraZoom = baseZoom;
    targetZoom = baseZoom;
    obstacles = [];
    chessPieces = [];
    floatTexts = [];
    speedLines = [];
    lastSpawnX = 700;
    overdriveActive = false;
    
    const timerBox = document.getElementById('hud-timer-container');
    const gameWrapper = document.getElementById('game-wrapper');
    timerBox.classList.remove('warning');
    gameWrapper.classList.remove('overdrive');

    // Trigger responsive touch buttons layout on mobile
    if (isMobileDevice || mobileControlsEnabled) {
        mobileOverlay.classList.remove('hidden');
    } else {
        mobileOverlay.classList.add('hidden');
    }

    for (let i = 0; i < 4; i++) {
        spawnNextSequence();
    }

    survivalTime = 0;
    distanceCovered = 0;
    totalChessCollected = 0;
    catchCount = 0;

    if (gameMode === 'endless') {
        gameTimer = 0;
        document.getElementById('timer-text').innerText = gameTimer;
        document.getElementById('timer-text').classList.remove('danger');
    } else {
        gameTimer = 60;
        document.getElementById('timer-text').innerText = gameTimer;
        document.getElementById('timer-text').classList.remove('danger');
    }

    updateHUD();

    playerObstacleHits = 0;
    startCountdownActive = false;
    startCountdownVal = 3;
    goofyChaseDelayActive = false;
    goofyChaseDelayTimer = 0;

    if (selectedCharacter === 'asro') {
        startCountdownActive = true;
        playCountdownSound(3);

        const countInterval = setInterval(() => {
            if (currentGameState === 'PLAYING') {
                startCountdownVal--;
                if (startCountdownVal === 0) {
                    playCountdownSound(0);
                    goofyChaseDelayActive = true;
                    goofyChaseDelayTimer = 2.0;
                } else if (startCountdownVal < 0) {
                    startCountdownActive = false;
                    clearInterval(countInterval);
                } else {
                    playCountdownSound(startCountdownVal);
                }
            } else if (currentGameState !== 'PAUSED') {
                clearInterval(countInterval);
            }
        }, 1000);
    }

    document.querySelectorAll('.overlay').forEach(el => el.classList.add('hidden'));
    document.getElementById('hud-overlay').style.display = 'flex';
    currentGameState = 'PLAYING';
    Music.start();
    
    countdownTimerId = setInterval(() => {
        if (currentGameState === 'PLAYING') {
            if (startCountdownActive) return;
            if (gameMode === 'endless') {
                survivalTime++;
                gameTimer = survivalTime;
                document.getElementById('timer-text').innerText = gameTimer;
            } else {
                gameTimer--;
                document.getElementById('timer-text').innerText = gameTimer;
                
                if (gameTimer <= 15) {
                    document.getElementById('hud-timer-container').classList.add('warning');
                    document.getElementById('timer-text').classList.add('danger');
                    Sound.playWarningBeep();
                }

                if (gameTimer <= 10 && !overdriveActive) {
                    overdriveActive = true;
                    document.getElementById('game-wrapper').classList.add('overdrive');
                    spawnFloatText(playerChar.x, playerChar.y - 140, "SPEED OVERDRIVE!!!", "#ff007f");
                    Sound.playSpeedBoost();
                }

                if (gameTimer <= 0) {
                    if (selectedCharacter === 'asro') {
                        const hasAll = asro.collectedBits.every(bit => bit === true);
                        if (hasAll) {
                            endGame('player'); 
                        } else {
                            endGame('ai'); 
                        }
                    } else {
                        endGame('ai'); 
                    }
                }
            }
        }
    }, 1000);

    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

function stopGame() {
    if (countdownTimerId) {
        clearInterval(countdownTimerId);
        countdownTimerId = null;
    }
    Music.stop();
}

function pauseGame() {
    currentGameState = 'PAUSED';
    document.getElementById('pause-menu').classList.remove('hidden');
    Music.stop();
}

function resumeGame() {
    document.getElementById('pause-menu').classList.add('hidden');
    currentGameState = 'PLAYING';
    lastTime = performance.now();
    Music.start();
    requestAnimationFrame(gameLoop);
}

// --- SMART SPANNING ---
function spawnNextSequence() {
    let diffMultiplier = 1.0;
    if (currentLevel === 1) diffMultiplier = 1.45; 
    else if (currentLevel === 2) diffMultiplier = 1.0; 
    else if (currentLevel === 3) diffMultiplier = 0.9; 
    else if (currentLevel === 4) diffMultiplier = 0.78; 

    const baseSpacing = 280 + Math.random() * 220;
    const spawnX = lastSpawnX + baseSpacing * diffMultiplier;
    
    const choice = Math.random();
    if (choice < 0.52) {
        const obsTypes = ['box', 'fire', 'electric', 'barrier', 'hole'];
        
        let type = '';
        let isValid = false;
        let attempts = 0;
        
        const activeObstacles = obstacles.filter(o => o.active);
        const lastOb = activeObstacles[activeObstacles.length - 1];
        
        while (!isValid && attempts < 15) {
            attempts++;
            type = obsTypes[Math.floor(Math.random() * obsTypes.length)];
            isValid = true;
            
            if (lastOb) {
                const minGap = (OBSTACLE_GAPS[type] || 220) * diffMultiplier;
                if (spawnX - lastOb.x < minGap) {
                    isValid = false;
                    continue;
                }
                
                if (type === 'hole' && (lastOb.type === 'fire' || lastOb.type === 'electric') && (spawnX - lastOb.x < 400)) {
                    isValid = false;
                    continue;
                }
                if (lastOb.type === 'hole' && (type === 'fire' || type === 'electric') && (spawnX - lastOb.x < 400)) {
                    isValid = false;
                    continue;
                }
                
                if (type === lastOb.type && (spawnX - lastOb.x < 500)) {
                    isValid = false;
                    continue;
                }
            }
        }
        
        if (!isValid) {
            type = 'box'; 
        }
        
        let obW = 60, obH = 60, obY = GROUND_Y, spriteKey = 'ob_box';
        
        if (type === 'box') {
            spriteKey = 'ob_box';
            obW = 55;
            obH = 65;
        } else if (type === 'fire') {
            spriteKey = (Math.random() > 0.5) ? 'ob_fire_large' : 'ob_fire';
            obW = (spriteKey === 'ob_fire_large') ? 85 : 55;
            obH = (spriteKey === 'ob_fire_large') ? 95 : 60;
        } else if (type === 'electric') {
            spriteKey = 'ob_barrier2';
            obW = 60;
            obH = 65;
        } else if (type === 'barrier') {
            spriteKey = 'ob_barrier';
            obW = 60;
            obH = 65;
        } else if (type === 'hole') {
            spriteKey = 'ob_hole';
            obW = 90;
            obH = 20;
            obY = GROUND_Y + 12;
        }
        
        const ob = spawnObstacleFromPool(type, spawnX, obY, obW, obH, spriteKey);
        obstacles.push(ob);
    } else {
        const pieceIdx = (chessPieces.length + goofy.chessCount + asro.chessCount) % 6 + 1;
        const inAir = Math.random() > 0.45;
        const cy = inAir ? GROUND_Y - 110 : GROUND_Y - 20;
        
        const piece = spawnChessPieceFromPool(pieceIdx, spawnX, cy);
        chessPieces.push(piece);
    }
    
    lastSpawnX = spawnX;
}

// --- COLLISION CHECKERS ---
function checkAABB(r1, r2) {
    const pad1X = r1.w * 0.12;
    const pad1Y = r1.h * 0.08;
    const pad2X = r2.w * 0.12;
    const pad2Y = r2.h * 0.08;

    return (r1.x - r1.w/2 + pad1X) < (r2.x + r2.w/2 - pad2X) &&
           (r1.x + r1.w/2 - pad1X) > (r2.x - r2.w/2 + pad2X) &&
           (r1.y - r1.h + pad1Y) < r2.y &&
           r1.y > (r2.y - r2.h + pad2Y);
}

function checkHoleCollision(char, hole) {
    return char.x > hole.x - hole.w/2 + 15 &&
           char.x < hole.x + hole.w/2 - 15 &&
           char.y >= GROUND_Y - 2;
}

// --- AI CONTROLLER ENGINE ---
function updateAI(ai, opponent, isChaser, dt) {
    let runDir = 1;

    if (ai.stunTimer > 0) {
        ai.stunTimer -= dt;
        ai.state = 'idle';
        ai.vx *= Math.pow(0.92, dt);
        return;
    }

    let shouldJump = false;
    
    obstacles.forEach(ob => {
        if (!ob.active) return;
        
        if (ob.type === 'hole') {
            const dist = ob.x - ai.x;
            if (dist > -20 && dist < 210) {
                if (!ai.jumping) shouldJump = true;
            }
            return;
        }

        const dist = ob.x - ai.x;
        if (dist > 10 && dist < 170) {
            if (!ai.jumping) shouldJump = true;
        }
    });

    chessPieces.forEach(piece => {
        if (!piece.active || piece.collected) return;
        if (selectedCharacter === 'goofy' && !piece.targetedByAsro) return;
        const dist = piece.x - ai.x;
        if (dist > 10 && dist < 90 && piece.y < GROUND_Y - 50) {
            if (!ai.jumping) shouldJump = true;
        }
    });

    let targetSpeedScale = ai.speedScale;
    if (finalChaseMode) {
        targetSpeedScale = 9.0;
    } else {
        if (overdriveActive) {
            targetSpeedScale *= 1.35;
        }

        if (isChaser) {
            // IMPROVED CHASING FOR ASRO MODE (Goofy AI chases Asro player)
            const distance = opponent.x - ai.x;
            const minFollowDist = 180;  // Minimum distance to maintain
            const maxFollowDist = 400;  // Maximum distance before speeding up
            
            if (distance > maxFollowDist) {
                // Player too far ahead - speed up aggressively
                targetSpeedScale = Math.max(targetSpeedScale, opponent.speedScale + 1.2);
            } else if (distance > minFollowDist) {
                // Player moderately ahead - maintain higher speed
                targetSpeedScale = Math.max(targetSpeedScale, opponent.speedScale + 0.5);
            } else if (distance < 120) {
                // Player too close - slow down slightly
                targetSpeedScale = Math.min(targetSpeedScale, opponent.speedScale * 0.92);
            } else {
                // Optimal chase distance - match player speed
                targetSpeedScale = opponent.speedScale + 0.2;
            }
            
            // If opponent is missing chess pieces, grant Goofy a speed boost
            const opponentPiecesCollected = opponent.collectedBits.filter(b => b).length;
            if (opponentPiecesCollected < 6) {
                const missedPieces = 6 - opponentPiecesCollected;
                targetSpeedScale += missedPieces * 0.15;
            }
        } else {
            // Runner mode (Asro AI runs away from Goofy player)
            if (selectedCharacter === 'goofy' && ai === asro && asro.speedBoostTimer > 0) {
                targetSpeedScale *= 1.5;
            }
            const distance = ai.x - opponent.x;
            if (distance > 520) {
                const limitSpeed = (selectedCharacter === 'goofy' && asro.speedBoostTimer > 0) ? 15.0 : (opponent.speedScale - 0.5);
                targetSpeedScale = Math.min(targetSpeedScale, limitSpeed);
            }
        }
    }

    ai.vx += runDir * 0.7 * dt;
    if (ai.vx > targetSpeedScale) ai.vx *= 0.95;

    if (shouldJump && !ai.jumping) {
        ai.vy = -16.0;
        ai.jumping = true;
        Sound.playJump();
    }
}

// --- MAIN GAME LOOP ---
function gameLoop(time) {
    // Keep looping even when not playing to draw scrolling menu backgrounds
    const dt = Math.min((time - lastTime) / 16.666, 4);
    lastTime = time;

    update(dt);
    draw();

    requestAnimationFrame(gameLoop);
}

// --- UPDATE LOOP ---
function update(dt) {
    // --- ARCADE MAIN MENU RUNNING DEMO LOOP ---
    if (currentGameState === 'MENU' || currentGameState === 'CHARSELECT' || currentGameState === 'SETTINGS') {
        const autoScroll = PHYSICS.baseSpeed * 0.75;
        cameraX += autoScroll * dt;

        // Position Goofygen chasing Asro at constant running speed
        goofy.x = cameraX + 320;
        goofy.y = GROUND_Y;
        goofy.state = 'run';
        goofy.facingRight = true;

        asro.x = cameraX + 640;
        asro.y = GROUND_Y;
        asro.state = 'run';
        asro.facingRight = true;

        // Spawner generators for dunes
        if (lastSpawnX - cameraX < GAME_WIDTH + 500) {
            spawnNextSequence();
        }
        
        // Deactivate obstacles and chess pieces off-screen in menu
        obstacles.forEach(ob => {
            if (ob.active && ob.x < cameraX - 250) ob.active = false;
        });
        chessPieces.forEach(p => {
            if (p.active && p.x < cameraX - 250) p.active = false;
        });

        // Update background ambient particles
        particlePool.forEach(p => {
            if (p.active) {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.life -= dt;
                if (p.life <= 0) p.active = false;
            }
        });
        return;
    }

    if (currentGameState !== 'PLAYING') return;

    let endlessSpeedFactor = 1.0;
    if (gameMode === 'endless') {
        endlessSpeedFactor = 1.0 + Math.floor(survivalTime / 20) * 0.08;
        distanceCovered = Math.floor(playerChar.x / 30);
        playerChar.score = distanceCovered + totalChessCollected * 150 + catchCount * 1000;
    }

    // --- 1. USER CHARACTER PHYSICS ---
    if (startCountdownActive) {
        playerChar.vx = 0;
        playerChar.vy = 0;
        playerChar.state = 'idle';
    } else if (playerChar.stunTimer > 0) {
        playerChar.stunTimer -= dt;
        playerChar.state = 'idle';
        playerChar.vx *= Math.pow(0.90, dt);
        playerChar.y += playerChar.vy * dt;
        
        if (playerChar.y < GROUND_Y) {
            playerChar.vy += PHYSICS.gravity * dt;
        } else {
            playerChar.y = GROUND_Y;
            playerChar.vy = 0;
            playerChar.jumping = false;
        }
    } else if (!playerChar.fallingInHole) {
        let runDir = 0;
        if (keys['KeyA'] || keys['ArrowLeft'] || touchStates.left) {
            runDir = -1;
            playerChar.facingRight = false;
        }
        if (keys['KeyD'] || keys['ArrowRight'] || touchStates.right) {
            runDir = 1;
            playerChar.facingRight = true;
        }

        playerChar.vx += runDir * 0.7 * dt;

        const jumpPressed = keys['KeyW'] || keys['Space'] || keys['ArrowUp'] || touchStates.jump;
        if (jumpPressed && !playerChar.jumping) {
            playerChar.vy = -16.0;
            playerChar.jumping = true;
            Sound.playJump();
        }

        playerChar.vx *= Math.pow(PHYSICS.drag, dt);
        playerChar.x += playerChar.vx * dt;
        playerChar.y += playerChar.vy * dt;

        if (playerChar.y < GROUND_Y) {
            playerChar.vy += PHYSICS.gravity * dt;
            playerChar.state = 'jump';
        } else {
            playerChar.y = GROUND_Y;
            playerChar.vy = 0;
            playerChar.jumping = false;
            playerChar.state = Math.abs(playerChar.vx) > 0.5 ? 'run' : 'idle';
        }
    } else {
        playerChar.y += 6 * dt;
        playerChar.holeTimer -= dt;
        if (playerChar.holeTimer <= 0) {
            playerChar.fallingInHole = false;
            playerChar.y = GROUND_Y;
            playerChar.x = cameraX + 150;
            playerChar.vx = 0;
            playerChar.vy = 0;
            playerChar.invincibleTimer = 90;
        }
    }

    // --- 2. AI CHARACTER PHYSICS ---
    if (!opponentChar.fallingInHole) {
        if (startCountdownActive || (selectedCharacter === 'asro' && goofyChaseDelayActive)) {
            opponentChar.vx = 0;
            opponentChar.vy = 0;
            opponentChar.state = 'idle';
        } else {
            const isAIChaser = (selectedCharacter === 'asro'); 
            updateAI(opponentChar, playerChar, isAIChaser, dt);

            opponentChar.vx *= Math.pow(PHYSICS.drag, dt);
            opponentChar.x += opponentChar.vx * dt;
            opponentChar.y += opponentChar.vy * dt;

            if (opponentChar.y < GROUND_Y) {
                opponentChar.vy += PHYSICS.gravity * dt;
                opponentChar.state = 'jump';
            } else {
                opponentChar.y = GROUND_Y;
                opponentChar.vy = 0;
                opponentChar.jumping = false;
                opponentChar.state = Math.abs(opponentChar.vx) > 0.5 ? 'run' : 'idle';
            }
        }
    } else {
        opponentChar.y += 6 * dt;
        opponentChar.holeTimer -= dt;
        if (opponentChar.holeTimer <= 0) {
            opponentChar.fallingInHole = false;
            opponentChar.y = GROUND_Y;
            opponentChar.x = cameraX + 250;
            opponentChar.vx = 0;
            opponentChar.vy = 0;
            opponentChar.invincibleTimer = 90;
        }
    }

    // Timers ticks
    if (playerChar.hurtTimer > 0) playerChar.hurtTimer -= dt;
    if (opponentChar.hurtTimer > 0) opponentChar.hurtTimer -= dt;
    if (playerChar.speedGlowTimer > 0) playerChar.speedGlowTimer -= dt;
    if (opponentChar.speedGlowTimer > 0) opponentChar.speedGlowTimer -= dt;
    if (playerChar.invincibleTimer > 0) playerChar.invincibleTimer -= dt;
    if (opponentChar.invincibleTimer > 0) opponentChar.invincibleTimer -= dt;
    if (asro.speedBoostTimer > 0) asro.speedBoostTimer -= dt;

    if (goofyChaseDelayActive) {
        goofyChaseDelayTimer -= dt / 60;
        if (goofyChaseDelayTimer <= 0) {
            goofyChaseDelayActive = false;
        }
    }

    // Apply auto base scroll
    let autoScroll = 0;
    if (!startCountdownActive) {
        autoScroll = PHYSICS.baseSpeed * 0.7 * endlessSpeedFactor;
        if (overdriveActive) autoScroll *= 1.35; 
    }
    
    if (!playerChar.fallingInHole) playerChar.x += autoScroll * dt;
    if (!opponentChar.fallingInHole) opponentChar.x += autoScroll * dt;

    // --- 3. CAMERA FOCUS ---
    const targetCamX = playerChar.x - GAME_WIDTH * 0.33;
    cameraX += (targetCamX - cameraX) * 0.1 * dt;
    if (cameraX < 0) cameraX = 0;

    const isCatchScene = Math.abs(goofy.x - asro.x) < 140;
    if (isCatchScene) {
        targetZoom = baseZoom * 1.28; 
    } else {
        const currentSpeed = Math.abs(playerChar.vx);
        targetZoom = baseZoom - (currentSpeed / PHYSICS.maxSpeed) * 0.15;
    }
    cameraZoom += (targetZoom - cameraZoom) * 0.05 * dt;

    // Boundaries bounds
    const screenMinX = cameraX + playerChar.w/2 + 20;
    const screenMaxX = cameraX + GAME_WIDTH - playerChar.w/2 - 20;
    if (playerChar.x < screenMinX) { playerChar.x = screenMinX; playerChar.vx = 0; }
    if (playerChar.x > screenMaxX) { playerChar.x = screenMaxX; playerChar.vx = 0; }

    const aiMinBound = cameraX - 100;
    const aiMaxBound = cameraX + GAME_WIDTH + 150;
    if (opponentChar.x < aiMinBound) {
        opponentChar.x = aiMinBound + 120;
        opponentChar.vx = PHYSICS.baseSpeed;
    }
    if (opponentChar.x > aiMaxBound) {
        opponentChar.x = aiMaxBound - 120;
        opponentChar.vx = 0;
    }

    // --- 4. OBJECT GENERATOR TRIGGERS ---
    if (lastSpawnX - cameraX < GAME_WIDTH + 500) {
        spawnNextSequence();
    }

    // Recycle inactive items
    obstacles.forEach(ob => {
        if (ob.active && ob.x < cameraX - 250) ob.active = false; 
    });
    chessPieces.forEach(piece => {
        if (piece.active && (piece.collected || piece.x < cameraX - 250)) piece.active = false;
    });

    // --- 5. COLLECTIBLES SYSTEM ---
    chessPieces.forEach(piece => {
        if (!piece.active || piece.collected) return;
        piece.floatOffset += 0.05 * dt;

        // Player collections
        if (!playerChar.fallingInHole && checkAABB(playerChar, piece)) {
            piece.collected = true;
            piece.active = false;
            Sound.playCollect();
            
            playerChar.chessCount++;
            playerChar.score += 150;
            if (gameMode === 'endless') {
                totalChessCollected++;
            }
            
            let speedBoost = 0.5; // Each piece: +0.5 speed
            playerChar.speedGlowTimer = 120;
            playerChar.collectedBits[piece.index - 1] = true;

            let promptMsg = "+SPEED";
            if (playerChar.chessCount === 6) {
                finalChaseMode = true;
                playerChar.speedScale = 9.0;
                opponentChar.speedScale = 9.0;
                promptMsg = "FINAL CHASE MODE!";
                Sound.playSpeedBoost();
            } else {
                playerChar.speedScale = Math.min(playerChar.speedScale + speedBoost, PHYSICS.maxSpeed);
            }
            spawnFloatText(piece.x, piece.y - 15, promptMsg, (selectedCharacter === 'goofy') ? "#00ffff" : "#ffaa00");

            const particleCol = (selectedCharacter === 'goofy') ? '#00ffff' : '#ffaa00';
            const pCount = isMobileDevice ? 4 : 8;
            for (let i = 0; i < pCount; i++) {
                spawnParticle(piece.x, piece.y, (Math.random() - 0.5)*5, (Math.random() - 0.5)*5, particleCol, 4, 30);
            }
            updateHUD();
        }

        // AI opponent collections
        if (!opponentChar.fallingInHole && checkAABB(opponentChar, piece)) {
            let aiCanCollect = false;
            if (selectedCharacter === 'asro') {
                // AI is Goofy, Goofy AI can collect all pieces
                aiCanCollect = true;
            } else if (selectedCharacter === 'goofy') {
                // AI is Asro, Asro AI can collect only if targeted and under limit
                if (piece.targetedByAsro && opponentChar.chessCount < opponentChar.maxChessLimit) {
                    aiCanCollect = true;
                }
            }

            if (aiCanCollect) {
                piece.collected = true;
                piece.active = false;
                Sound.playCollect();
                
                opponentChar.chessCount++;
                opponentChar.score += 150;
                
                let speedBoost = 0.5; // Each piece: +0.5 speed
                let msg = "+SPEED (AI)";
                let msgColor = "#ff00cc";
                
                if (selectedCharacter === 'goofy') {
                    // AI is Asro
                    speedBoost = 0; // No permanent speed boost
                    asro.speedBoostTimer = 420; // 7 seconds of 2X speed boost
                    msg = "2X SPEED BOOST!";
                    msgColor = "#ff007f";
                    Sound.playSpeedBoost();
                }
                
                if (!finalChaseMode) {
                    opponentChar.speedScale = Math.min(opponentChar.speedScale + speedBoost, PHYSICS.maxSpeed);
                }
                opponentChar.speedGlowTimer = 120;
                opponentChar.collectedBits[piece.index - 1] = true;
                
                spawnFloatText(piece.x, piece.y - 15, msg, msgColor);

                const pCount = (selectedCharacter === 'goofy') ? 20 : (isMobileDevice ? 4 : 8);
                const pColor = (selectedCharacter === 'goofy') ? '#ff007f' : '#ff00cc';
                const pType = (selectedCharacter === 'goofy') ? 'flame' : 'spark';
                for (let i = 0; i < pCount; i++) {
                    spawnParticle(piece.x, piece.y, (Math.random() - 0.5)*8, (Math.random() - 0.5)*8, pColor, 4, 30, pType);
                }
                updateHUD();
            }
        }

        // Missed pieces speed drops
        if (!piece.passed && piece.x < cameraX) {
            piece.passed = true;
            if (playerChar.x > piece.x) {
                if (!finalChaseMode) {
                    playerChar.speedScale = Math.max(playerChar.speedScale - PHYSICS.speedDropPerMiss, PHYSICS.minSpeed);
                    spawnFloatText(playerChar.x, playerChar.y - 100, "-SPEED", "#ff0055");
                    
                    if (selectedCharacter === 'asro') {
                        opponentChar.speedScale = Math.min(opponentChar.speedScale + 1.2, PHYSICS.maxSpeed);
                        spawnFloatText(opponentChar.x, opponentChar.y - 120, "AI SPEED BOOST!", "#ff00ff");
                    }
                }
            }
            if (opponentChar.x > piece.x) {
                // In Goofy mode, opponent (Asro AI) only drops speed if they targeted the missed piece
                if (selectedCharacter !== 'goofy' || piece.targetedByAsro) {
                    if (!finalChaseMode) {
                        opponentChar.speedScale = Math.max(opponentChar.speedScale - PHYSICS.speedDropPerMiss, PHYSICS.minSpeed);
                    }
                }
            }
            updateHUD();
        }
    });

    // --- 6. OBSTACLE COLLISION SYSTEMS ---
    obstacles.forEach(ob => {
        if (!ob.active) return;

        if (ob.type === 'hole') {
            if (!playerChar.fallingInHole && playerChar.invincibleTimer <= 0 && checkHoleCollision(playerChar, ob)) {
                if (gameMode === 'endless') {
                    playerObstacleHits++;
                    spawnFloatText(playerChar.x, playerChar.y - 150, `HITS: ${playerObstacleHits}/3`, "#ff0000");
                    if (playerObstacleHits >= 3) {
                        endGame('ai');
                        return;
                    }
                }
                playerChar.fallingInHole = true;
                playerChar.holeTimer = 60;
                playerChar.vy = 5;
                playerChar.score = Math.max(0, playerChar.score - 100);
                if (!finalChaseMode) {
                    playerChar.speedScale = Math.max(playerChar.speedScale - 2.5, PHYSICS.minSpeed);
                }
                Sound.playHurt();
                
                const col = (selectedCharacter === 'goofy') ? '#ff00ff' : '#ffaa00';
                const pCount = isMobileDevice ? 5 : 12;
                for (let i = 0; i < pCount; i++) {
                    spawnParticle(playerChar.x, playerChar.y, (Math.random() - 0.5) * 6, -Math.random() * 5, col, 5, 45);
                }
                updateHUD();
            }
            
            if (!opponentChar.fallingInHole && opponentChar.invincibleTimer <= 0 && checkHoleCollision(opponentChar, ob)) {
                opponentChar.fallingInHole = true;
                opponentChar.holeTimer = 60;
                opponentChar.vy = 5;
                opponentChar.score = Math.max(0, opponentChar.score - 100);
                if (!finalChaseMode) {
                    opponentChar.speedScale = Math.max(opponentChar.speedScale - 2.5, PHYSICS.minSpeed);
                }
                Sound.playHurt();
                
                const col = (selectedCharacter === 'goofy') ? '#ffaa00' : '#ff00ff';
                const pCount = isMobileDevice ? 5 : 12;
                for (let i = 0; i < pCount; i++) {
                    spawnParticle(opponentChar.x, opponentChar.y, (Math.random() - 0.5) * 6, -Math.random() * 5, col, 5, 45);
                }
                updateHUD();
            }
            return;
        }

        ob.animTimer += dt;
        
        if (!playerChar.fallingInHole && playerChar.invincibleTimer <= 0 && checkAABB(playerChar, ob)) {
            playerChar.invincibleTimer = 90;
            playerChar.hurtTimer = 35;
            playerChar.stunTimer = 30; 
            playerChar.vx = PHYSICS.knockback;
            playerChar.vy = -4.0;
            if (!finalChaseMode) {
                playerChar.speedScale = Math.max(playerChar.speedScale - 2.0, PHYSICS.minSpeed);
            }
            playerChar.score = Math.max(0, playerChar.score - 50);
            
            spawnFloatText(playerChar.x, playerChar.y - 120, "STUNNED!", "#ff3300");
            Sound.playHurt();
            
            if (gameMode === 'endless') {
                playerObstacleHits++;
                spawnFloatText(playerChar.x, playerChar.y - 150, `HITS: ${playerObstacleHits}/3`, "#ff0000");
                if (playerObstacleHits >= 3) {
                    endGame('ai');
                    return;
                }
            }

            const pCount = isMobileDevice ? 5 : 10;
            for (let i = 0; i < pCount; i++) {
                spawnParticle(playerChar.x, playerChar.y - playerChar.h/2, (Math.random() - 0.5)*8, (Math.random() - 0.5)*8, '#ff0055', 4, 30);
            }
            updateHUD();
        }

        if (!opponentChar.fallingInHole && opponentChar.invincibleTimer <= 0 && checkAABB(opponentChar, ob)) {
            opponentChar.invincibleTimer = 90;
            opponentChar.hurtTimer = 35;
            opponentChar.stunTimer = 30; 
            opponentChar.vx = PHYSICS.knockback;
            opponentChar.vy = -4.0;
            if (!finalChaseMode) {
                opponentChar.speedScale = Math.max(opponentChar.speedScale - 2.0, PHYSICS.minSpeed);
            }
            opponentChar.score = Math.max(0, opponentChar.score - 50);

            Sound.playHurt();
            const pCount = isMobileDevice ? 5 : 10;
            for (let i = 0; i < pCount; i++) {
                spawnParticle(opponentChar.x, opponentChar.y - opponentChar.h/2, (Math.random() - 0.5)*8, (Math.random() - 0.5)*8, '#ff00cc', 4, 30);
            }
            updateHUD();
        }
    });

    let currentPlayerMaxSpeed = playerChar.speedScale * endlessSpeedFactor;
    if (finalChaseMode) {
        currentPlayerMaxSpeed = 9.0 * endlessSpeedFactor;
    } else {
        if (overdriveActive) currentPlayerMaxSpeed *= 1.35; 
    }

    const keysPressedRight = keys['KeyD'] || keys['ArrowRight'] || touchStates.right;
    const playerAcc = keysPressedRight ? currentPlayerMaxSpeed : 0;
    if (playerChar.stunTimer <= 0) {
        if (playerChar.vx < playerAcc) playerChar.vx += 0.3 * dt;
        if (playerChar.vx > currentPlayerMaxSpeed) playerChar.vx *= 0.95;
    }

    if (opponentChar.stunTimer <= 0) {
        let currentOpponentMaxSpeed = opponentChar.speedScale * endlessSpeedFactor;
        if (finalChaseMode) {
            currentOpponentMaxSpeed = 9.0 * endlessSpeedFactor;
        } else {
            if (selectedCharacter === 'goofy' && opponentChar === asro && asro.speedBoostTimer > 0) {
                currentOpponentMaxSpeed *= 1.5;
            }
            if (overdriveActive) currentOpponentMaxSpeed *= 1.35;
        }

        if (opponentChar.vx < currentOpponentMaxSpeed) opponentChar.vx += 0.35 * dt;
        if (opponentChar.vx > currentOpponentMaxSpeed) opponentChar.vx *= 0.95;
    }

    // --- 7. CATCH CONDITIONS ---
    if (!startCountdownActive && !goofyChaseDelayActive && !goofy.fallingInHole && !asro.fallingInHole && checkAABB(goofy, asro)) {
        if (selectedCharacter === 'goofy') {
            let allCollected = true;
            let remainingCount = 0;
            for (let i = 0; i < 6; i++) {
                if (!goofy.collectedBits[i] && !asro.collectedBits[i]) {
                    allCollected = false;
                    remainingCount++;
                }
            }
            if (allCollected) {
                if (gameMode === 'endless') {
                    catchCount++;
                    Sound.playWin();
                    spawnFloatText((goofy.x + asro.x) / 2, goofy.y - 140, "CAUGHT! +1000 SCORE", "#00ffff");
                    
                    asro.x = goofy.x + 600;
                    asro.vx = PHYSICS.baseSpeed * endlessSpeedFactor;
                    
                    goofy.chessCount = 0;
                    goofy.collectedBits = [false, false, false, false, false, false];
                    asro.chessCount = 0;
                    asro.collectedBits = [false, false, false, false, false, false];
                    asro.speedBoostTimer = 0;
                    
                    chessPieces.forEach(p => p.active = false);
                    updateHUD();
                } else {
                    endGame('player'); 
                } 
            } else {
                if (goofy.x < asro.x) {
                    goofy.vx = -3.0;
                    asro.vx = 3.0;
                } else {
                    goofy.vx = 3.0;
                    asro.vx = -3.0;
                }
                const promptX = (goofy.x + asro.x) / 2;
                const promptY = goofy.y - 120;
                const msg = `GOOFYGEN NEEDS ${remainingCount} MORE CHESS PIECE${remainingCount > 1 ? 'S' : ''}!`;
                spawnFloatText(promptX, promptY, msg, "#ff00ffff");
            }
        } else {
            // Player is Asro (Dubai Mama). If Goofygen AI catches Asro, player loses (AI wins).
            endGame('ai');
        }
    }

    // Spawning speed lines during Overdrive
    if (overdriveActive && Math.random() < 0.28) {
        speedLines.push({
            x: cameraX + GAME_WIDTH + 30,
            y: Math.random() * (GAME_HEIGHT - 120),
            length: 60 + Math.random() * 90,
            vy: (Math.random() - 0.5) * 0.3,
            speed: 16 + Math.random() * 10
        });
    }

    speedLines.forEach(line => {
        line.x -= line.speed * dt;
        line.y += line.vy * dt;
    });
    speedLines = speedLines.filter(line => line.x > cameraX - 200);

    particlePool.forEach(p => {
        if (p.active) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.type === 'flame') {
                p.vy -= 0.1 * dt;
                p.size = Math.max(0.5, p.size - 0.05 * dt);
            }
            if (p.life <= 0) p.active = false;
        }
    });

    floatTexts.forEach(ft => {
        ft.y -= 1.2 * dt;
        ft.life -= dt;
    });
    floatTexts = floatTexts.filter(ft => ft.life > 0);
}

// --- DRAW ENGINE ---
function draw() {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    const map = MAPS[currentMapKey];

    // 1. Sky Grad
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    skyGrad.addColorStop(0, map.skyGrad[0]);
    skyGrad.addColorStop(1, map.skyGrad[1]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 2. Ambient Particles
    ctx.fillStyle = map.ambientParticleColor;
    if (Math.random() < 0.15) {
        spawnParticle(cameraX + GAME_WIDTH + 10, 50 + Math.random() * (GAME_HEIGHT - 200), -2 - Math.random()*2, (Math.random() - 0.5)*0.5, map.ambientParticleColor, 2 + Math.random()*2, 300, 'ambient');
    }
    particlePool.forEach(p => {
        if (p.active && p.type === 'ambient') {
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - cameraX, p.y, p.size, p.size); 
        }
    });

    // 3. APPLY CAMERA DYNAMIC ZOOM AND TRANSLATIONS
    ctx.save();
    ctx.translate(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-GAME_WIDTH / 2 - cameraX, -GAME_HEIGHT / 2);

    // 4. Parallax world background layers (zoomed)
    map.drawLayers(ctx, cameraX, GAME_WIDTH, GAME_HEIGHT);

    // 5. Overdrive Speed lines overlay
    if (overdriveActive) {
        ctx.strokeStyle = "rgba(255, 0, 127, 0.35)";
        ctx.lineWidth = 2;
        speedLines.forEach(line => {
            ctx.beginPath();
            ctx.moveTo(line.x, line.y);
            ctx.lineTo(line.x + line.length, line.y);
            ctx.stroke();
        });
    }

    // 6. Ground blocks (zoomed)
    const startFloorX = Math.floor(cameraX / 100) * 100;
    const endFloorX = startFloorX + GAME_WIDTH + 200;

    for (let x = startFloorX; x < endFloorX; x += 100) {
        let isHole = false;
        obstacles.forEach(ob => {
            if (ob.active && ob.type === 'hole' && x + 50 > ob.x - ob.w/2 && x + 50 < ob.x + ob.w/2) {
                isHole = true;
            }
        });

        if (!isHole) {
            ctx.fillStyle = map.floorColor;
            ctx.fillRect(x, GROUND_Y, 100, GAME_HEIGHT - GROUND_Y);
            ctx.fillStyle = map.floorLineColor;
            ctx.fillRect(x, GROUND_Y, 100, 4);
            ctx.fillStyle = "rgba(0,0,0,0.15)";
            ctx.fillRect(x, GROUND_Y + 4, 100, 15);
        }
    }

    // 7. Obstacles (zoomed)
    obstacles.forEach(ob => {
        if (!ob.active) return;

        if (ob.type === 'hole') {
            const spr = Sprites[ob.spriteKey];
            if (spr) ctx.drawImage(spr, ob.x - ob.w/2, ob.y);
            return;
        }

        if (ob.type === 'fire') {
            const spr = Sprites[ob.spriteKey];
            if (spr) ctx.drawImage(spr, ob.x - ob.w/2, ob.y - ob.h);
            if (Math.random() < 0.4) {
                spawnParticle(ob.x + (Math.random()-0.5)*20, ob.y - 10, (Math.random()-0.5)*2, -2 - Math.random()*3, '#ff0033', 3 + Math.random()*5, 40, 'flame');
                spawnParticle(ob.x + (Math.random()-0.5)*20, ob.y - 10, (Math.random()-0.5)*2, -2 - Math.random()*3, '#ffaa00', 2 + Math.random()*4, 30, 'flame');
            }
        } else if (ob.type === 'electric') {
            const spr = Sprites[ob.spriteKey];
            if (spr) ctx.drawImage(spr, ob.x - ob.w/2, ob.y - ob.h);
            
            ctx.strokeStyle = "#00ffff";
            ctx.lineWidth = 2;
            ctx.shadowBlur = 10;
            ctx.shadowColor = "#00ffff";
            
            ctx.beginPath();
            ctx.moveTo(ob.x - ob.w/2 + 10, ob.y - ob.h + 20);
            
            const steps = 4;
            const stepW = (ob.w - 20) / steps;
            for (let s = 1; s <= steps; s++) {
                const jx = ob.x - ob.w/2 + 10 + s * stepW;
                const jy = ob.y - ob.h + 20 + (Math.random() - 0.5) * 16;
                ctx.lineTo(jx, jy);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
        } else {
            const spr = Sprites[ob.spriteKey];
            if (spr) ctx.drawImage(spr, ob.x - ob.w/2, ob.y - ob.h);
        }
    });

    // 8. Chess (zoomed)
    chessPieces.forEach(piece => {
        if (!piece.active || piece.collected) return;
        const bob = Math.sin(piece.floatOffset) * 6;
        const spr = Sprites[piece.spriteKey];
        if (spr) {
            ctx.drawImage(spr, piece.x - piece.w/2, piece.y - piece.h/2 + bob, piece.w, piece.h);
        }

        ctx.strokeStyle = "rgba(0, 255, 255, 0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(piece.x, piece.y + piece.h/2 + 5, 12, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
    });

    // 9. Goofy Draw (zoomed)
    if (!goofy.fallingInHole || goofy.y < GROUND_Y + 50) {
        ctx.save();
        
        if (goofy.speedGlowTimer > 0) {
            ctx.fillStyle = "rgba(0, 255, 255, 0.15)";
            ctx.fillRect(goofy.x - goofy.w/2 - 20, goofy.y - goofy.h, goofy.w, goofy.h);
            ctx.fillStyle = "rgba(106, 13, 173, 0.1)";
            ctx.fillRect(goofy.x - goofy.w/2 - 40, goofy.y - goofy.h, goofy.w, goofy.h);
        }

        if (goofy.stunTimer > 0) {
            ctx.filter = "brightness(1.5) sepia(1) hue-rotate(330deg) saturate(4)";
        } else if (goofy.hurtTimer > 0 && Math.floor(goofy.hurtTimer / 3) % 2 === 0) {
            ctx.filter = "brightness(2) sepia(1) hue-rotate(300deg) saturate(3)";
        }
        
        if (goofy.invincibleTimer > 0 && Math.floor(goofy.invincibleTimer / 4) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        let spriteKey = 'goofy_idle';
        if (goofy.state === 'run') {
            const frame = Math.floor(Date.now() / 110) % 2;
            spriteKey = frame === 0 ? 'goofy_run1' : 'goofy_run2';
        } else if (goofy.state === 'jump') {
            spriteKey = 'goofy_jump';
        }

        const spr = Sprites[spriteKey];
        if (spr) {
            ctx.translate(goofy.x, goofy.y);
            if (!goofy.facingRight) ctx.scale(-1, 1);
            ctx.drawImage(spr, -goofy.w/2, -goofy.h, goofy.w, goofy.h);
        }
        ctx.restore();
    }

    // 10. Asro Draw (zoomed)
    if (!asro.fallingInHole || asro.y < GROUND_Y + 50) {
        ctx.save();

        if (asro.speedGlowTimer > 0) {
            ctx.fillStyle = "rgba(255, 165, 0, 0.15)";
            ctx.fillRect(asro.x - asro.w/2 - 18, asro.y - asro.h, asro.w, asro.h);
            ctx.fillStyle = "rgba(255, 0, 127, 0.1)";
            ctx.fillRect(asro.x - asro.w/2 - 36, asro.y - asro.h, asro.w, asro.h);
        }

        if (asro.stunTimer > 0) {
            ctx.filter = "brightness(1.5) sepia(1) hue-rotate(0deg) saturate(4)";
        } else if (asro.hurtTimer > 0 && Math.floor(asro.hurtTimer / 3) % 2 === 0) {
            ctx.filter = "brightness(2) sepia(1) hue-rotate(0deg) saturate(3)";
        }
        
        if (asro.invincibleTimer > 0 && Math.floor(asro.invincibleTimer / 4) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        let spriteKey = 'asro_idle';
        if (asro.state === 'run') {
            const frame = Math.floor(Date.now() / 110) % 2;
            spriteKey = frame === 0 ? 'asro_run1' : 'asro_run2';
        } else if (asro.state === 'jump') {
            spriteKey = 'asro_jump';
        }

        const spr = Sprites[spriteKey];
        if (spr) {
            ctx.translate(asro.x, asro.y);
            if (!asro.facingRight) ctx.scale(-1, 1);
            ctx.drawImage(spr, -asro.w/2, -asro.h, asro.w, asro.h);
            
            ctx.fillStyle = "#ffcc00";
            ctx.font = "bold 13px Outfit";
            ctx.fillText("🤠", -10, -asro.h - 10);
        }
        ctx.restore();
    }

    // 11. Sparks / Flame Particles (zoomed)
    particlePool.forEach(p => {
        if (p.active && p.type !== 'ambient') {
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
        }
    });

    // 12. Float texts (zoomed)
    floatTexts.forEach(ft => {
        ctx.fillStyle = ft.color;
        ctx.font = "bold 13px 'Press Start 2P', monospace";
        ctx.fillText(ft.text, ft.x - 40, ft.y);
    });

    ctx.restore(); 

    if (startCountdownActive) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "#ff007f";
        ctx.font = "bold 32px 'Press Start 2P', monospace";
        ctx.shadowColor = "#ff007f";
        ctx.shadowBlur = 10;
        ctx.fillText("HEAD START!", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60);

        ctx.fillStyle = "#00ffff";
        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 15;
        let countText = startCountdownVal;
        if (startCountdownVal === 0) {
            countText = "START!";
            ctx.fillStyle = "#00ff66";
            ctx.shadowColor = "#00ff66";
        }
        ctx.font = "bold 72px 'Press Start 2P', monospace";
        ctx.fillText(countText, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 30);

        ctx.restore();
    }

    // --- DRAW CHAR CARD PREVIEWS DURING CHARACTER SELECTION STATE ---
    if (currentGameState === 'CHARSELECT') {
        drawMenuPreviews();
    }
}

// --- CARD CHARACTER PREVIEW DRAWERS ---
function drawMenuPreviews() {
    const goofyCanvas = document.getElementById('canvas-preview-goofy');
    const asroCanvas = document.getElementById('canvas-preview-asro');
    if (!goofyCanvas || !asroCanvas) return;

    const gCtx = goofyCanvas.getContext('2d');
    const aCtx = asroCanvas.getContext('2d');

    gCtx.clearRect(0, 0, 100, 110);
    aCtx.clearRect(0, 0, 100, 110);

    // Render walking loop animation or idle animation in selector card containers
    const bounceFrame = (Date.now() / 110) % 2;
    const goofySprite = (Math.floor(Date.now() / 250) % 2 === 0) ? 'goofy_idle' : 'goofy_run1';
    const asroSprite = (Math.floor(Date.now() / 250) % 2 === 0) ? 'asro_idle' : 'asro_run1';

    const gSpr = Sprites[goofySprite];
    if (gSpr) {
        gCtx.drawImage(gSpr, 18, 5, 60, 100);
    }

    const aSpr = Sprites[asroSprite];
    if (aSpr) {
        aCtx.drawImage(aSpr, 24, 10, 52, 95);
        aCtx.fillStyle = "#ffcc00";
        aCtx.font = "14px Outfit";
        aCtx.fillText("🤠", 35, 10);
    }
}

// --- HUD SYNCHRONIZER ---
function updateHUD() {
    document.getElementById('player-score').innerText = `Score: ${playerChar.score}`;
    document.getElementById('opponent-score').innerText = `Score: ${opponentChar.score}`;

    const playerPct = Math.max(0, Math.min(100, ((playerChar.speedScale - PHYSICS.minSpeed) / (PHYSICS.maxSpeed - PHYSICS.minSpeed)) * 100));
    document.getElementById('player-speed-bar').style.width = `${playerPct}%`;

    const opponentPct = Math.max(0, Math.min(100, ((opponentChar.speedScale - PHYSICS.minSpeed) / (PHYSICS.maxSpeed - PHYSICS.minSpeed)) * 100));
    document.getElementById('opponent-speed-bar').style.width = `${opponentPct}%`;

    playerChar.collectedBits.forEach((hasIt, idx) => {
        const slot = document.querySelector(`#player-chess-slots .chess-slot[data-index="${idx+1}"]`);
        if (slot) {
            if (hasIt) slot.classList.add('filled');
            else slot.classList.remove('filled');
        }
    });

    opponentChar.collectedBits.forEach((hasIt, idx) => {
        const slot = document.querySelector(`#opponent-chess-slots .chess-slot[data-index="${idx+1}"]`);
        if (slot) {
            if (hasIt) slot.classList.add('filled');
            else slot.classList.remove('filled');
        }
    });

    const playerChaser = (selectedCharacter === 'goofy');
    let goofyHasAll = goofy.collectedBits.every(bit => bit === true);
    if (selectedCharacter === 'goofy') {
        goofyHasAll = goofy.collectedBits.every((bit, i) => bit || asro.collectedBits[i]);
    }
    const playerHUDBox = document.getElementById('player-hud-box');
    const opponentHUDBox = document.getElementById('opponent-hud-box');

    if (playerChaser) {
        if (goofyHasAll) {
            playerHUDBox.style.boxShadow = "0 0 20px #00ffff";
            playerHUDBox.style.borderColor = "#00ffff";
        } else {
            playerHUDBox.style.boxShadow = "";
            playerHUDBox.style.borderColor = "";
        }
    } else {
        const aiGoofyHasAll = goofy.collectedBits.every(bit => bit === true);
        if (aiGoofyHasAll) {
            opponentHUDBox.style.boxShadow = "0 0 20px #ff00ff";
            opponentHUDBox.style.borderColor = "#ff00ff";
        } else {
            opponentHUDBox.style.boxShadow = "";
            opponentHUDBox.style.borderColor = "";
        }
    }
}

// --- DANCE ENDING LOOPS ---
let danceLoopId = null;

function endGame(winner) {
    currentGameState = 'GAMEOVER';
    stopGame();

    if (winner === 'player') {
        Sound.playWin();
    } else {
        Sound.playLose();
    }

    const banner = document.getElementById('winner-banner');
    const winnerLabel = document.getElementById('winner-name-label');
    const winnerScore = document.getElementById('winner-score-label');
    const loserLabel = document.getElementById('loser-name-label');
    const loserScore = document.getElementById('loser-score-label');
    const playAgainBtn = document.getElementById('btn-play-again');
    const exitWinBtn = document.getElementById('btn-exit-win');

    if (gameMode === 'endless') {
        document.getElementById('endless-stats-panel').classList.remove('hidden');
        document.getElementById('winner-card-container').classList.add('hidden');

        let bestScore = parseInt(localStorage.getItem('goofy_hat_high_score') || '0', 10);
        if (playerChar.score > bestScore) {
            bestScore = playerChar.score;
            localStorage.setItem('goofy_hat_high_score', bestScore.toString());
        }

        document.getElementById('endless-stat-score').innerText = playerChar.score;
        document.getElementById('endless-stat-time').innerText = `${survivalTime} SECONDS`;
        document.getElementById('endless-stat-chess').innerText = `${totalChessCollected} PIECES`;
        document.getElementById('endless-stat-best').innerText = bestScore;

        playAgainBtn.innerText = "RETRY";
        exitWinBtn.innerText = "MAIN MENU";

        if (playerObstacleHits >= 3) {
            banner.innerText = "GAME OVER! OBSTACLE LIMIT REACHED!";
        } else if (selectedCharacter === 'asro') {
            banner.innerText = "YOU WERE CAUGHT! GAME OVER!";
        } else {
            banner.innerText = "GAME OVER!";
        }
        banner.style.color = "#ff3366";
        banner.style.textShadow = "0 0 10px #ff3366";
    } else {
        document.getElementById('endless-stats-panel').classList.add('hidden');
        document.getElementById('winner-card-container').classList.remove('hidden');

        exitWinBtn.innerText = "EXIT";

        if (selectedCharacter === 'goofy') {
            if (winner === 'player') {
                banner.innerText = `YOU CAUGHT ASRO! VICTORY!`;
                banner.style.color = "#00ffcc";
                banner.style.textShadow = "0 0 10px #00ffcc";
                
                winnerLabel.innerText = "GOOFYGEN (YOU)";
                winnerScore.innerText = `Score: ${goofy.score}`;
                loserLabel.innerText = "ASRO (AI)";
                loserScore.innerText = `Score: ${asro.score}`;

                playAgainBtn.innerText = `PLAY AGAIN`;
            } else {
                banner.innerText = `ASRO ESCAPED! TRY AGAIN!`;
                banner.style.color = "#ff3366";
                banner.style.textShadow = "0 0 10px #ff3366";

                winnerLabel.innerText = "ASRO (AI)";
                winnerScore.innerText = `Score: ${asro.score}`;
                loserLabel.innerText = "GOOFYGEN (YOU)";
                loserScore.innerText = `Score: ${goofy.score}`;

                playAgainBtn.innerText = `RETRY`;
            }
        } else {
            if (winner === 'player') {
                banner.innerText = `YOU ESCAPED GOOFYGEN! VICTORY!`;
                banner.style.color = "#ffd700";
                banner.style.textShadow = "0 0 10px #ffd700";

                winnerLabel.innerText = "ASRO (YOU)";
                winnerScore.innerText = `Score: ${asro.score}`;
                loserLabel.innerText = "GOOFYGEN (AI)";
                loserScore.innerText = `Score: ${goofy.score}`;

                playAgainBtn.innerText = `PLAY AGAIN`;
            } else {
                const hasAll = asro.collectedBits.every(bit => bit === true);
                if (gameTimer <= 0 && !hasAll) {
                    banner.innerText = `FAILED: RETRIEVE ALL CHESS PIECES TO ESCAPE!`;
                } else {
                    banner.innerText = `YOU WERE CAUGHT! GAME OVER!`;
                }
                
                banner.style.color = "#ff3366";
                banner.style.textShadow = "0 0 10px #ff3366";

                winnerLabel.innerText = "GOOFYGEN (AI)";
                winnerScore.innerText = `Score: ${goofy.score}`;
                loserLabel.innerText = "ASRO (YOU)";
                loserScore.innerText = `Score: ${asro.score}`;

                playAgainBtn.innerText = `RETRY`;
            }
        }
    }

    showOverlay('winner-screen');
    if (gameMode !== 'endless') {
        startEndingDances(winner);
    }
}

function startEndingDances(winner) {
    if (danceLoopId) cancelAnimationFrame(danceLoopId);

    const winCanvas = document.getElementById('winner-dance-canvas');
    const loseCanvas = document.getElementById('loser-dance-canvas');
    const wCtx = winCanvas.getContext('2d');
    const lCtx = loseCanvas.getContext('2d');

    winCanvas.width = 140;
    winCanvas.height = 140;
    loseCanvas.width = 140;
    loseCanvas.height = 140;

    let startTime = Date.now();
    let winParticles = [];
    let loseParticles = [];

    let winCharacter = '';
    let loseCharacter = '';

    if (selectedCharacter === 'goofy') {
        if (winner === 'player') {
            winCharacter = 'goofy';
            loseCharacter = 'asro';
        } else {
            winCharacter = 'asro';
            loseCharacter = 'goofy';
        }
    } else {
        if (winner === 'player') {
            winCharacter = 'asro';
            loseCharacter = 'goofy';
        } else {
            winCharacter = 'goofy';
            loseCharacter = 'asro';
        }
    }

    function dance() {
        if (currentGameState !== 'GAMEOVER') return;
        const elapsed = (Date.now() - startTime) / 1000;
        
        wCtx.clearRect(0, 0, 140, 140);
        lCtx.clearRect(0, 0, 140, 140);

        // --- WINNER CELEBRATION ---
        wCtx.save();
        wCtx.translate(70, 70);
        
        const winY = Math.sin(elapsed * 10) * 12;
        const winRotation = (winCharacter === 'goofy') ? Math.sin(elapsed * 4) * 0.15 : elapsed * 2.5;
        const scaleX = 1 + Math.sin(elapsed * 12) * 0.1;
        const scaleY = 1 - Math.sin(elapsed * 12) * 0.1;

        wCtx.rotate(winRotation);
        wCtx.scale(scaleX, scaleY);

        let winSpriteKey = (winCharacter === 'goofy') ? 'goofy_win' : 'asro_win1';
        if (winCharacter === 'asro') {
            const frame = Math.floor(elapsed * 6) % 2;
            winSpriteKey = frame === 0 ? 'asro_win1' : 'asro_win2';
        }

        const winSpr = Sprites[winSpriteKey];
        if (winSpr) {
            wCtx.drawImage(winSpr, -40, -50 - winY, 80, 100);
        }

        wCtx.fillStyle = "#ffd700";
        wCtx.font = "16px Outfit";
        wCtx.fillText("🤠", -10, -55 - winY);
        wCtx.restore();

        if (Math.random() < 0.12) {
            winParticles.push({
                x: 70 + (Math.random()-0.5)*60,
                y: 70 + (Math.random()-0.5)*60,
                vx: (Math.random()-0.5)*4,
                vy: -Math.random()*4,
                color: (Math.random() > 0.5) ? '#ffd700' : '#00ffff',
                size: 2 + Math.random()*3,
                life: 30
            });
        }
        winParticles.forEach(p => {
            wCtx.fillStyle = p.color;
            wCtx.fillRect(p.x, p.y, p.size, p.size);
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
        });
        winParticles = winParticles.filter(p => p.life > 0);


        // --- LOSER DEFEAT ---
        lCtx.save();
        lCtx.translate(70, 70);

        const loseX = Math.sin(elapsed * 12) * 15;
        const loseY = Math.abs(Math.sin(elapsed * 6)) * 8;
        const loseScaleY = 0.7 + Math.cos(elapsed * 8) * 0.15;
        const loseScaleX = 1.3 - Math.cos(elapsed * 8) * 0.15;

        lCtx.scale(loseScaleX, loseScaleY);

        let loseSpriteKey = (loseCharacter === 'asro') ? 'asro_idle' : 'goofy_lose';
        if (loseCharacter === 'asro') {
            lCtx.rotate(Math.PI);
        }

        const loseSpr = Sprites[loseSpriteKey];
        if (loseSpr) {
            if (loseCharacter === 'asro') {
                lCtx.drawImage(loseSpr, -35, -45 + loseY, 70, 90);
            } else {
                lCtx.drawImage(loseSpr, -35, -45 - loseY, 70, 90);
            }
        }

        if (loseCharacter === 'goofy') {
            lCtx.fillStyle = "#00ffff";
            lCtx.font = "14px Outfit";
            lCtx.fillText("😭", -10, -60 - loseY);
        }
        lCtx.restore();

        if (Math.random() < 0.15) {
            loseParticles.push({
                x: 70 + loseX + (Math.random()-0.5)*20,
                y: 50 + (Math.random()-0.5)*10,
                vx: (Math.random() - 0.5)*2,
                vy: 2 + Math.random()*3,
                color: '#66ccff',
                size: 2 + Math.random()*2,
                life: 25
            });
        }
        loseParticles.forEach(p => {
            lCtx.fillStyle = p.color;
            lCtx.beginPath();
            lCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            lCtx.fill();
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
        });
        loseParticles = loseParticles.filter(p => p.life > 0);

        danceLoopId = requestAnimationFrame(dance);
    }
    danceLoopId = requestAnimationFrame(dance);
}

// --- INITIAL PRELOADER ---
ctx.fillStyle = "#0a0816";
ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
ctx.fillStyle = "#ff007f";
ctx.font = "16px 'Press Start 2P', monospace";
ctx.textAlign = "center";
ctx.fillText("PRELOADING GOOFYGEN SPRITES...", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30);

function renderLoadingProgress() {
    ctx.fillStyle = "#111";
    ctx.fillRect(GAME_WIDTH / 2 - 150, GAME_HEIGHT / 2 - 10, 300, 20);
    ctx.fillStyle = "#00ffff";
    const pct = assetsLoaded / totalAssets;
    ctx.fillRect(GAME_WIDTH / 2 - 150, GAME_HEIGHT / 2 - 10, 300 * pct, 20);
}

const progressInterval = setInterval(() => {
    if (assetsLoaded < totalAssets) {
        renderLoadingProgress();
    } else {
        clearInterval(progressInterval);
    }
}, 100);

loadAssets(() => {
    clearInterval(progressInterval);
    ctx.fillStyle = "#00ff66";
    ctx.fillText("READY!", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 50);
    
    showOverlay('main-menu');
    
    // Initialize active menu elements
    updateMobileControlsUI();
    
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
});
