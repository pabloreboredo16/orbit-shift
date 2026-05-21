const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const STATES = { START: 'START', PLAYING: 'PLAYING', GAMEOVER: 'GAME_OVER' };
let gameState = STATES.START;

const CENTER_X = 225;
let CENTER_Y = 600;
const ORBIT_RADIUS = 60;
const BALL_RADIUS = 10;
const ROTATION_SPEED = 0.08;
const BASE_SPEED = 2.5;
const MAX_SPEED = 6.0;
const DIFFICULTY_INTERVAL = 400;

let angle = 0;
let distance = 0;
let lives = 3;
let speed = BASE_SPEED;
let obstacles = [];
let keys = { left: false, right: false };
let spawnCooldown = 0;
let difficultyTimer = 0;
let invincible = 0;
let damageFlashFrames = 0;
let stars = [];
let particles = [];
let trail = [];

const PATTERNS = [
    (cx) => [{ x: cx - 32.5, w: 65 }],
    (cx, W) => [
        { x: 0, w: cx - 70 },
        { x: cx + 70, w: W - (cx + 70) }
    ],
    (cx) => {
        if (Math.random() > 0.5) {
            return [{ x: 0, w: cx + 5 }];
        } else {
            return [{ x: cx - 5, w: cx + 5 }];
        }
    }
];

function resizeCanvas() {
    canvas.width = 450;
    canvas.height = window.innerHeight;
    CENTER_Y = canvas.height * 0.75;
    initStars();
}

function initStars() {
    stars = Array.from({ length: 80 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.4,
        bright: Math.random() * 0.5 + 0.1,
        speed: Math.random() * 2 + 1
    }));
}

window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { keys.left = true; e.preventDefault(); }
    if (k === 'ArrowRight' || k === 'd' || k === 'D') { keys.right = true; e.preventDefault(); }
    if (k === ' ' || k === 'Spacebar' || k === 'Enter') {
        e.preventDefault();
        if (gameState === STATES.START || gameState === STATES.GAMEOVER) startGame();
    }
});

window.addEventListener('keyup', (e) => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') keys.left = false;
    if (k === 'ArrowRight' || k === 'd' || k === 'D') keys.right = false;
});

let highScore = 0;
try { highScore = parseInt(localStorage.getItem('orbitShiftHighScore') || '0'); } catch(e) {}
const startHighScoreEl = document.getElementById('startHighScore');
if (startHighScoreEl) startHighScoreEl.textContent = highScore;

function startGame() {
    gameState = STATES.PLAYING;
    lives = 3;
    distance = 0;
    speed = BASE_SPEED;
    angle = 0;
    invincible = 0;
    damageFlashFrames = 0;
    difficultyTimer = 0;
    spawnCooldown = 0;
    obstacles = [];
    particles = [];
    trail = [];
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('gameOverScreen').classList.add('hidden');
}

function gameOver() {
    gameState = STATES.GAMEOVER;
    obstacles = [];
    invincible = 999;
    const d = Math.floor(distance);
    if (d > highScore) {
        highScore = d;
        try { localStorage.setItem('orbitShiftHighScore', d); } catch(e) {}
    }
    document.getElementById('finalDistance').textContent = d;
    document.getElementById('finalScore').textContent = highScore;
    if (startHighScoreEl) startHighScoreEl.textContent = highScore;
    document.getElementById('gameOverScreen').classList.remove('hidden');
}

function spawnRow() {
    const idx = Math.floor(Math.random() * PATTERNS.length);
    const walls = PATTERNS[idx](CENTER_X, canvas.width);
    obstacles.push({
        walls: walls.map(w => ({ x: w.x, w: w.w })),
        y: -20,
        scored: false,
    });
}

function getSphere(offset) {
    const a = angle + offset;
    return {
        x: CENTER_X + Math.cos(a) * ORBIT_RADIUS,
        y: CENTER_Y + Math.sin(a) * ORBIT_RADIUS,
    };
}

function circleRectHit(sx, sy, rx, ry, rw, rh) {
    const nx = Math.max(rx, Math.min(sx, rx + rw));
    const ny = Math.max(ry, Math.min(sy, ry + rh));
    const dx = sx - nx;
    const dy = sy - ny;
    return dx * dx + dy * dy < BALL_RADIUS * BALL_RADIUS;
}

function spawnParticles(x, y, color) {
    for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1 + Math.random() * 3;
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 40, max: 40, color, size: 2 + Math.random() * 2 });
    }
}

function update() {
    if (gameState !== STATES.PLAYING) return;

    if (keys.left) angle -= ROTATION_SPEED;
    if (keys.right) angle += ROTATION_SPEED;

    difficultyTimer++;
    if (difficultyTimer >= DIFFICULTY_INTERVAL) {
        difficultyTimer = 0;
        if (speed < MAX_SPEED) speed += 0.25;
    }

    if (spawnCooldown > 0) {
        spawnCooldown--;
    } else {
        const last = obstacles[obstacles.length - 1];
        if (!last || last.y >= 160 / (speed / BASE_SPEED)) {
            spawnRow();
            spawnCooldown = 4;
        }
    }

    for (let i = 0; i < obstacles.length; i++) obstacles[i].y += speed;
    obstacles = obstacles.filter(r => r.y < canvas.height + 50);

    obstacles.forEach(r => {
        if (!r.scored && r.y > CENTER_Y) { r.scored = true; distance++; }
    });

    if (invincible > 0) {
        invincible--;
        trail.push({ a1: angle, a2: angle + Math.PI, life: 15 });
        trail = trail.filter(t => { t.life--; return t.life > 0; });
        return;
    }

    // Colisiones
    const s1 = getSphere(0);
    const s2 = getSphere(Math.PI);
    let hitIdx = -1;

    for (let i = 0; i < obstacles.length; i++) {
        const row = obstacles[i];
        for (const w of row.walls) {
            if (circleRectHit(s1.x, s1.y, w.x, row.y, w.w, 20) ||
                circleRectHit(s2.x, s2.y, w.x, row.y, w.w, 20)) {
                hitIdx = i;
                break;
            }
        }
        if (hitIdx !== -1) break;
    }

    if (hitIdx !== -1) {
        obstacles.splice(hitIdx, 1);
        spawnParticles(s1.x, s1.y, '#ff00f0');
        spawnParticles(s2.x, s2.y, '#00f0ff');
        lives--;
        damageFlashFrames = 15;
        invincible = 90;
        if (lives <= 0) {
            gameOver();
            return;
        }
    }

    trail.push({ a1: angle, a2: angle + Math.PI, life: 15 });
    trail = trail.filter(t => { t.life--; return t.life > 0; });
}

function drawSphere(x, y, color, dark) {
    const g = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, BALL_RADIUS);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.3, color);
    g.addColorStop(1, dark);
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawHUD() {
    ctx.textAlign = 'center';
    ctx.font = '20px monospace';
    ctx.fillStyle = '#fff';
    ctx.fillText('DISTANCIA: ' + Math.floor(distance) + 'm', canvas.width / 2, 40);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#ff00f0';
    ctx.fillText('VIDAS: ' + '♥ '.repeat(Math.max(0, lives)).trim(), canvas.width / 2, 65);
}

function draw() {
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(s => {
        s.y += gameState === STATES.PLAYING ? s.speed * speed * 0.15 : s.speed * 0.2;
        if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width; }
        ctx.fillStyle = 'rgba(0,240,255,' + s.bright + ')';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
    });

    obstacles.forEach(row => {
        row.walls.forEach(w => {
            ctx.fillStyle = '#3182ce';
            ctx.fillRect(w.x, row.y, w.w, 20);
            ctx.strokeStyle = 'rgba(0,240,255,0.4)';
            ctx.lineWidth = 1;
            ctx.strokeRect(w.x, row.y, w.w, 20);
        });
    });

    const s1 = getSphere(0);
    const s2 = getSphere(Math.PI);

    trail.forEach(t => {
        const alpha = (t.life / 15) * 0.05;
        ctx.strokeStyle = 'rgba(0,240,255,' + alpha + ')';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(CENTER_X + Math.cos(t.a1) * ORBIT_RADIUS, CENTER_Y + Math.sin(t.a1) * ORBIT_RADIUS);
        ctx.lineTo(CENTER_X + Math.cos(t.a2) * ORBIT_RADIUS, CENTER_Y + Math.sin(t.a2) * ORBIT_RADIUS);
        ctx.stroke();
        ctx.setLineDash([]);
    });

    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y);
    ctx.lineTo(s2.x, s2.y);
    ctx.stroke();

    if (gameState !== STATES.GAMEOVER) {
        if (invincible === 0 || Math.floor(invincible / 6) % 2 === 0) {
            drawSphere(s1.x, s1.y, '#00f0ff', '#006688');
            drawSphere(s2.x, s2.y, '#ff00f0', '#880066');
        }
    }

    particles = particles.filter(p => {
        p.x += p.vx; p.y += p.vy; p.life--;
        const a = p.life / p.max;
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return p.life > 0;
    });

    if (gameState === STATES.PLAYING) drawHUD();

    if (damageFlashFrames > 0) {
        ctx.fillStyle = 'rgba(255,0,0,' + (damageFlashFrames / 20) + ')';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        damageFlashFrames--;
    }
}

function loop() {
    try {
        update();
        draw();
    } catch(err) {
        console.error('GAME ERROR:', err);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ff0000';
        ctx.font = '14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ERROR: ' + err.message, canvas.width/2, canvas.height/2);
        ctx.fillText(err.stack ? err.stack.split('\n')[1] : '', canvas.width/2, canvas.height/2 + 24);
        return;
    }
    requestAnimationFrame(loop);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
loop();