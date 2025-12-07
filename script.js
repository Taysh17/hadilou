/* =========================================
   CONFIGURATION
   ========================================= */
const memories = [
  { src: "assets/images/pic1.jpg", caption: "This little girl hv grown into such a lovely being💗" },
  { src: "assets/images/pic2.jpg", caption: "Dont u see why i m really talking to u for years, the reason is right here 🫶" },
  { src: "assets/images/pic3.jpg", caption: "hadilou , u r the most beautiful thing happened to me, just remember this ✨" },
  { src: "assets/images/pic4.jpg", caption: "Remember this day? u loook so coool here ugh <333 🎉" },
  { src: "assets/images/pic5.jpg", caption: "dont feel bad for ur ghiblie😂💕" },
  { src: "assets/images/pic6.jpg", caption: "and ... this jaws still cut through my heart💕" },
   { src: "assets/images/pic7.jpg", caption: "omfoooo💕" },
    { src: "assets/images/pic8.jpg", caption: "i wonder how such cutiepie have so much to hold in her heart " },
     { src: "assets/images/pic9.jpg", caption: "u can surely get hotel management jobs XD💕" },
      { src: "assets/images/pic10.jpg", caption: "sorry i fell again💕" },
       { src: "assets/images/pic11.jpg", caption: "my pretty girl, u look lovely when u smile <3" },

];

const balloonMessages = [
  "I am so happy to have you in my life 💖",
  "You are the best girl out there! ✨",
  "Wishing you the happiest year ahead my sweet girl 🎉",
  "Your smile makes my day brighter ☀️",
  "You deserve all the love in the world 💗",
  "Today is all about YOU! 👑",
  "Pure magic, that's what you are ✨"
];

const musicSrc = "assets/music/bgm.mp3";

/* =========================================
   GLOBAL VARIABLES
   ========================================= */
let audio;
let isPlaying = false;

/* =========================================
   MAIN INITIALIZATION
   ========================================= */
document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Audio
    initAudio();

    // 2. Page Specific Logic
    if (document.getElementById("start-btn")) {
        initLanding();
        initParticles();
    }
    
    // Memories Video Page (Balloons)
    if (document.querySelector(".video-layout-container")) {
        initMemoriesVideoPage();
    }
    
    // Surprise Page (Randomizer)
    if (document.getElementById("random-btn")) {
        initRandomizer();
        initParticles();
    }
    
    // Final Page
    if (document.querySelector("h1") && document.querySelector("h1").innerText.includes("Happy Birthday")) {
        fireConfetti();
    }
});

/* =========================================
   PAGE SPECIFIC FUNCTIONS
   ========================================= */

/* --- LANDING PAGE --- */
function initLanding() {
    const startBtn = document.getElementById("start-btn");
    startBtn.addEventListener("click", () => {
        if (!isPlaying) {
            localStorage.setItem("musicPlaying", "true");
        }
    });
    fireConfetti();
}

/* --- MEMORIES VIDEO PAGE (Balloons) --- */
function initMemoriesVideoPage() {
    createBalloons();

    const video = document.querySelector('video');
    if(video && audio) {
        video.addEventListener('play', () => { audio.volume = 0.2; });
        video.addEventListener('pause', () => { audio.volume = 1.0; });
        video.addEventListener('ended', () => { audio.volume = 1.0; });
    }
}

function createBalloons() {
    const container = document.getElementById('balloon-container');
    if(!container) return; 

    const balloonCount = 15; 

    for (let i = 0; i < balloonCount; i++) {
        createSingleBalloon(container);
    }
}

function createSingleBalloon(container) {
    const balloon = document.createElement('div');
    balloon.classList.add('balloon');
    
    const leftPos = Math.random() * 90 + 5; 
    const floatDuration = Math.random() * 10 + 15; 
    const floatDelay = Math.random() * 15; 
    
    const colors = [
        ['#ffd6e8', '#ffb6c1'], // Pinks
        ['#e9d7ff', '#c3a6ff'], // Purples
        ['#d6f0ff', '#a3d8ff'], // Blues
        ['#FFE8B5', '#ffd1dc']  // Gold/Peach
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    balloon.style.background = `radial-gradient(circle at 50% 30%, ${randomColor[0]}, ${randomColor[1]})`;

    balloon.style.setProperty('--left-pos', leftPos + '%');
    balloon.style.setProperty('--float-duration', floatDuration + 's');
    balloon.style.setProperty('--float-delay', '-' + floatDelay + 's'); 
    function handlePop(e) {
        e.preventDefault(); // Stop ghost clicks
        e.stopPropagation(); // Stop event bubbling
        popBalloon(balloon);
    }

    // Add BOTH listeners
    balloon.addEventListener('click', handlePop);
    balloon.addEventListener('touchstart', handlePop, {passive: false});

    // Add to DOM
    container.appendChild(balloon);

    balloon.addEventListener('click', function() {
        popBalloon(this);
    });

    container.appendChild(balloon);

    setTimeout(() => {
        if(balloon.parentNode === container) {
            container.removeChild(balloon);
            createSingleBalloon(container);
        }
    }, (floatDuration + floatDelay) * 1000);
}

function popBalloon(balloonElement) {
    const popSound = document.getElementById('pop-sound');
    if(popSound) {
        popSound.currentTime = 0;
        popSound.volume = 0.4;
        popSound.play().catch(e => console.log("Pop sound blocked"));
    }

    balloonElement.style.transform = "scale(1.5)";
    balloonElement.style.opacity = "0";
    setTimeout(() => {
         if(balloonElement.parentNode) {
             balloonElement.parentNode.removeChild(balloonElement);
             createSingleBalloon(document.getElementById('balloon-container'));
         }
    }, 200);

    const messageBox = document.getElementById('balloon-message-box');
    const messageText = document.getElementById('balloon-message-text');
    const randomMsg = balloonMessages[Math.floor(Math.random() * balloonMessages.length)];
    
    messageText.innerText = randomMsg;
    messageBox.classList.remove('hidden');

    setTimeout(() => {
        messageBox.classList.add('hidden');
    }, 3000);
}

/* --- UPDATED: RANDOMIZER PAGE (No Repeats) --- */
function initRandomizer() {
    const btn = document.getElementById("random-btn");
    const img = document.getElementById("random-img");
    const cap = document.getElementById("random-caption");
    
    // TRACKING: Keep track of indices we haven't shown yet
    let availableIndices = [];

    btn.addEventListener("click", () => {
        // 1. If pool is empty (or first run), fill it up with all numbers [0, 1, 2, ... length]
        if (availableIndices.length === 0) {
            for (let i = 0; i < memories.length; i++) {
                availableIndices.push(i);
            }
        }

        // 2. Pick a random INDEX from the AVAILABLE pool (not the main list)
        // e.g., if pool is [0, 3, 4], we pick one of those, not just any random number.
        const poolIndex = Math.floor(Math.random() * availableIndices.length);
        const memoryIndex = availableIndices[poolIndex];

        // 3. Remove that index from the pool so it cannot be picked again until reset
        availableIndices.splice(poolIndex, 1);

        // 4. Get the memory using the chosen index
        const memory = memories[memoryIndex];

        // 5. Animation & Display
        img.style.transform = "scale(0.9)";
        img.style.opacity = "0";
        
        setTimeout(() => {
            img.src = memory.src;
            cap.innerText = memory.caption;
            img.onload = () => {
                img.style.transform = "scale(1)";
                img.style.opacity = "1";
            };
        }, 300);
        
        fireConfetti(0.5);
    });
}

/* =========================================
   UTILITIES
   ========================================= */

function initAudio() {
    audio = new Audio(musicSrc);
    audio.loop = true;
    
    const savedState = localStorage.getItem("musicPlaying");
    const toggleBtn = document.getElementById("music-toggle");
    const savedTime = localStorage.getItem("musicTime");
    
    if(savedTime) audio.currentTime = parseFloat(savedTime);

    if (savedState === "true") {
        isPlaying = true;
        toggleBtn.innerText = "🎵";
        audio.play().catch(() => {
            console.log("Autoplay blocked");
            isPlaying = false;
            toggleBtn.innerText = "🔇";
        });
    }

    toggleBtn.addEventListener("click", () => {
        if (isPlaying) {
            audio.pause();
            isPlaying = false;
            toggleBtn.innerText = "🔇";
            localStorage.setItem("musicPlaying", "false");
        } else {
            audio.play();
            isPlaying = true;
            toggleBtn.innerText = "🎵";
            localStorage.setItem("musicPlaying", "true");
        }
    });

    window.addEventListener("beforeunload", () => {
        localStorage.setItem("musicTime", audio.currentTime);
    });
}

function initParticles() {
    const body = document.body;
    for (let i = 0; i < 15; i++) {
        const p = document.createElement('div');
        p.classList.add('particle');
        p.style.left = Math.random() * 100 + "vw";
        p.style.width = Math.random() * 10 + 5 + "px";
        p.style.height = p.style.width;
        p.style.animationDuration = Math.random() * 5 + 10 + "s";
        p.style.animationDelay = Math.random() * 5 + "s";
        body.appendChild(p);
    }
}

function fireConfetti(durationSeconds = 2) {
    const canvas = document.getElementById('confetti-canvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    let particles = [];
    const colors = ['#ffd6e8', '#e9d7ff', '#d6f0ff', '#FFE8B5', '#ff99cc'];
    
    for(let i=0; i<100; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: Math.random() * 5 + 2,
            speed: Math.random() * 3 + 2,
            angle: Math.random() * 6.2
        });
    }

    function draw() {
        ctx.clearRect(0,0, canvas.width, canvas.height);
        particles.forEach((p, index) => {
            p.y += p.speed;
            p.x += Math.sin(p.angle);
            p.angle += 0.1;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
            ctx.fill();
            if(p.y > canvas.height) particles.splice(index, 1);
        });
        if(particles.length > 0) requestAnimationFrame(draw);
    }
    draw();
}