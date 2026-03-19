let canvas, ctx, particles = [], arcs = [], clickPulse = 0;

function initCanvas() {
    canvas = document.getElementById('core_canvas');
    ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    particles = [];
    for (let i = 0; i < 60; i++) particles.push(new Particle());
    arcs = [
        { r: 25, color: '--accent', metricsKey: 'extOEE', speed: 0 },
        { r: 35, color: '--text', metricsKey: 'coatOEE', speed: 0 },
        { r: 45, color: '--warning', metricsKey: 'dosOEE', speed: 0 }
    ];
    draw();
}

class Particle {
    constructor() { this.reset(); }
    reset() { this.x = Math.random() * canvas.width; this.y = Math.random() * canvas.height; this.size = Math.random() * 1.5; this.spX = (Math.random() - 0.5) * 0.5; this.spY = (Math.random() - 0.5) * 0.5; this.a = Math.random(); }
    update(globalSpeed) { this.x += this.spX * globalSpeed; this.y += this.spY * globalSpeed; this.a -= 0.005; if (this.a <= 0) this.reset(); }
    draw() { ctx.fillStyle = `rgba(0, 255, 255, ${this.a})`; ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill(); }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let cx = canvas.width / 2, cy = canvas.height / 2 - 5, styles = getComputedStyle(document.documentElement);
    let avgOEE = (coreMetrics.extOEE + coreMetrics.coatOEE + coreMetrics.dosOEE) / 300;
    let globalSpeed = 0.5 + (avgOEE * 4);

    if (clickPulse > 0) {
        ctx.strokeStyle = `rgba(0, 255, 255, ${clickPulse})`; ctx.lineWidth = 2; ctx.beginPath();
        ctx.arc(cx, cy, 30 + (1 - clickPulse) * 30, 0, Math.PI * 2); ctx.stroke();
        clickPulse -= 0.02; globalSpeed += 3 * clickPulse;
    }

    particles.forEach(p => { p.update(globalSpeed); p.draw(); });

    arcs.forEach(arc => {
        let oee = coreMetrics[arc.metricsKey];
        let color = styles.getPropertyValue(oee >= 100 ? '--neon-green' : (oee >= 85 ? arc.color : '--danger'));
        ctx.strokeStyle = color; ctx.lineWidth = oee >= 100 ? 3 : 1.5; ctx.lineCap = 'round';
        if (oee >= 100) { ctx.shadowBlur = 10; ctx.shadowColor = color; } else { ctx.shadowBlur = 0; }
        arc.speed += (0.01 + (oee / 10000)) * globalSpeed;
        ctx.beginPath();
        ctx.arc(cx, cy, arc.r, arc.speed, arc.speed + (Math.PI * 1.5 * (Math.min(oee, 100) / 100)));
        ctx.stroke();
    });
    ctx.shadowBlur = 0;
    requestAnimationFrame(draw);
}

function pulseCoreOnClick() { clickPulse = 1; }

// --- MOTOR DE CIRCUITOS DE FONDO ---
let ctxBg, w, h, nodes = [];
function initBg() {
    const canvasBg = document.getElementById('bg_circuits');
    ctxBg = canvasBg.getContext('2d');
    resize();
    nodes = [];
    for (let i = 0; i < 40; i++) nodes.push(new Node());
    animateBg();
}

function resize() {
    const canvasBg = document.getElementById('bg_circuits');
    if (!canvasBg) return; // Si no existe, no hagas nada y evita el error
    w = window.innerWidth;
    h = window.innerHeight;
    canvasBg.width = w;
    canvasBg.height = h;
}

class Node {
    constructor() { this.reset(); }
    reset() { this.x = Math.random() * w; this.y = Math.random() * h; this.vx = (Math.random() - 0.5) * 0.3; this.vy = (Math.random() - 0.5) * 0.3; }
    update() { this.x += this.vx; this.y += this.vy; if (this.x < 0 || this.x > w || this.y < 0 || this.y > h) this.reset(); }
}

function animateBg() {
    ctxBg.clearRect(0, 0, w, h);
    ctxBg.strokeStyle = '#00ffff'; ctxBg.lineWidth = 1.8;
    nodes.forEach((n, i) => {
        n.update();
        nodes.slice(i + 1).forEach(n2 => {
            let dist = Math.hypot(n.x - n2.x, n.y - n2.y);
            if (dist < 220) {
                ctxBg.beginPath(); ctxBg.globalAlpha = (1 - dist / 220) * 0.8;
                ctxBg.moveTo(n.x, n.y); ctxBg.lineTo(n2.x, n2.y); ctxBg.stroke();
                ctxBg.fillStyle = '#00ffff'; ctxBg.globalAlpha = 0.5; ctxBg.beginPath(); ctxBg.arc(n.x, n.y, 1.5, 0, Math.PI * 2); ctxBg.fill();
            }
        });
    });
    requestAnimationFrame(animateBg);
}

window.addEventListener('resize', resize);