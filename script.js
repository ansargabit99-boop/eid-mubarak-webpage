const canvas = document.getElementById('magic-canvas');
const ctx = canvas.getContext('2d');
let width, height;

function resize() {
    width = canvas.width = document.documentElement.clientWidth;
    height = canvas.height = document.documentElement.clientHeight;
}
window.addEventListener('resize', resize);
resize();

// --- Orbs & Firework Particles System ---
const orbs = [];
const fireworks = [];
const ORB_COUNT = 50;

class Orb {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.radius = Math.random() * 2 + 1;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.alpha = Math.random() * 0.5 + 0.1;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Gentle bounds bounce
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(242, 201, 76, ${this.alpha})`;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#f2c94c';
        ctx.fill();
        ctx.shadowBlur = 0; // Reset
    }
}

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = Math.random() * 2 + 1;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 1;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.decay = Math.random() * 0.02 + 0.01;
        this.gravity = 0.05;
    }
    update() {
        this.vx *= 0.98; // Friction
        this.vy *= 0.98;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }
    draw() {
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#ffea99';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#f2c94c';
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }
}

// Initialize Orbs
for (let i = 0; i < ORB_COUNT; i++) {
    orbs.push(new Orb());
}

// Create Fireworks on Click
window.addEventListener('click', (e) => {
    // Avoid firing when clicking the personalize input or button
    if (e.target.tagName.toLowerCase() === 'input' || e.target.tagName.toLowerCase() === 'button') return;
    
    const count = Math.random() * 20 + 30; // 30-50 particles
    for (let i = 0; i < count; i++) {
        fireworks.push(new Particle(e.clientX, e.clientY));
    }
});

// Animation Loop
function animate() {
    ctx.clearRect(0, 0, width, height);

    orbs.forEach(orb => {
        orb.update();
        orb.draw();
    });

    for (let i = fireworks.length - 1; i >= 0; i--) {
        const p = fireworks[i];
        p.update();
        p.draw();
        if (p.alpha <= 0) {
            fireworks.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}
animate();

// --- Mouse Movement: Parallax & Flashlight ---
const cursorLight = document.getElementById('cursor-light');
const parallaxLayers = document.querySelectorAll('.parallax-layer');
let currentX = width / 2;
let currentY = height / 2;
let targetX = width / 2;
let targetY = height / 2;

// Smooth easing for mouse move interpolation
function smoothMouse() {
    currentX += (targetX - currentX) * 0.1;
    currentY += (targetY - currentY) * 0.1;

    // Flashlight
    cursorLight.style.opacity = 1;
    // We adjust it by offset of the element size (500x500 -> 250px center) is already handled in CSS by top/left
    cursorLight.style.transform = `translate(${currentX}px, ${currentY}px)`;

    // Parallax
    const centerX = width / 2;
    const centerY = height / 2;
    
    parallaxLayers.forEach(layer => {
        const speed = parseFloat(layer.getAttribute('data-speed'));
        const xMode = (centerX - currentX) * speed;
        const yMode = (centerY - currentY) * speed;
        layer.style.transform = `translate(${xMode}px, ${yMode}px)`;
    });

    requestAnimationFrame(smoothMouse);
}
requestAnimationFrame(smoothMouse);

window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
});

// Hide flashlight when leaving
window.addEventListener('mouseout', () => {
    cursorLight.style.opacity = 0;
});

// --- Personalization ---
const nameInput = document.getElementById('name-input');
const updateBtn = document.getElementById('update-btn');
const displayName = document.getElementById('display-name');

function updateName() {
    const name = nameInput.value.trim();
    if (name) {
        displayName.innerText = `- ${name} -`;
        displayName.style.animation = 'none';
        void displayName.offsetWidth; // Trigger reflow
        displayName.style.animation = 'slideUpFadeIn 0.5s ease-out forwards';
    } else {
        displayName.innerText = `From Us to You`;
    }
}

updateBtn.addEventListener('click', updateName);
nameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') updateName();
});

// Typing effect helper for initial load
const englishText = document.querySelector('.english-text');
const originalText = englishText.innerText;
englishText.innerText = '';
let charIndex = 0;

function typeWriter() {
    if (charIndex < originalText.length) {
        englishText.innerText += originalText.charAt(charIndex);
        charIndex++;
        setTimeout(typeWriter, 100);
    }
}
// Start typing after initial slideUpFadeIn of card completes
setTimeout(typeWriter, 1500);

// --- Lunar Phase Visualizer ---
const lunarSlider = document.getElementById('lunar-slider');
const moonPhase = document.getElementById('moon-phase');
const lunarBackground = document.querySelector('.lunar-background');
const dayLabel = document.querySelector('.day-label');

const phaseDescriptions = {
    1: "The New Crescent",
    7: "First Quarter",
    14: "The Shining Full Moon",
    22: "Last Quarter",
    28: "The Waning Crescent",
    30: "Dawn of Eid"
};

function updateMoonPhase(day) {
    // Determine the descriptive label
    let description = "A Night of Reflection";
    const keys = Object.keys(phaseDescriptions).map(Number).sort((a,b)=>b-a);
    for(let key of keys) {
        if (day >= key) {
            description = phaseDescriptions[key];
            break;
        }
    }
    
    // Update text
    dayLabel.innerHTML = `Day <span style="font-weight: 600; color: #f2c94c;">${day}</span> - ${description}`;

    // Moon shadow logic
    const moonWidth = 180;
    let offset = 0;
    
    // Smooth transition from -20 (right crescent) to -180 (full moon) to +180 (full moon left boundary) to +20 (left crescent)
    if (day <= 15) {
        const ratio = (day - 1) / 14; // 0 at day 1, 1 at day 15
        offset = -(15 + (moonWidth - 15) * ratio);
    } else {
        const ratio = (day - 16) / 14; // 0 at day 16, 1 at day 30
        offset = moonWidth - ((moonWidth - 15) * ratio);
    }
    
    // Add glowing drop shadow dynamically based on fullness
    const glowStr = 10 + (day <= 15 ? day : 30 - day) * 2;
    moonPhase.style.boxShadow = `inset ${offset}px 0 0 0 #fff`;
    moonPhase.style.filter = `drop-shadow(0 0 ${glowStr}px rgba(255,255,255,0.6))`;

    // Sunrise Background logic (Opacity increases as we get closer to Eid)
    const opacity = (day - 1) / 29;
    lunarBackground.style.opacity = opacity;
}

lunarSlider.addEventListener('input', (e) => {
    updateMoonPhase(parseInt(e.target.value));
});

// Initial load
updateMoonPhase(1);
