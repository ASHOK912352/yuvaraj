const pages = {
  login: document.getElementById("loginPage"),
  wish: document.getElementById("wishPage"),
  gallery: document.getElementById("galleryPage")
};

const loginForm = document.getElementById("loginForm");
const nameInput = document.getElementById("nameInput");
const dobInput = document.getElementById("dobInput");
const errorMessage = document.getElementById("errorMessage");
const birthdayTitle = document.getElementById("birthdayTitle");
const heartName = document.getElementById("heartName");
const heartDob = document.getElementById("heartDob");
const toGalleryButton = document.getElementById("toGalleryButton");
const galleryTitle = document.getElementById("galleryTitle");
const memoryImage = document.getElementById("memoryImage");
const slideCaption = document.getElementById("slideCaption");
const musicButton = document.getElementById("musicButton");

const galleryImages = [
  "assets/memory-1.jpeg",
  "assets/memory-2.jpeg",
  "assets/memory-3.jpeg",
  "assets/memory-4.jpeg"
];

let galleryIndex = 0;
let galleryTimer;
let audioContext;
let musicTimer;
let isMusicPlaying = false;

function showPage(pageName) {
  Object.values(pages).forEach((page) => page.classList.remove("active"));
  pages[pageName].classList.add("active");

  if (pageName === "wish") {
    resizeCanvas(confettiCanvas);
    startHeart();
    startConfetti();
  }

  if (pageName === "gallery") {
    startGallery();
    createFloatingSymbols();
  }
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}-${month}-${year}`;
}

function loadSavedUser() {
  const savedName = localStorage.getItem("birthdayName") || "";
  const savedDob = localStorage.getItem("birthdayDob") || "";
  nameInput.value = savedName;
  dobInput.value = savedDob;
}

function updateUserText(name, dob) {
  const displayDate = formatDate(dob);
  birthdayTitle.textContent = `Happy Birthday, ${name} 🎂`;
  heartName.textContent = `Name: ${name}`;
  heartDob.textContent = `Date of Birth: ${displayDate}`;
  galleryTitle.textContent = `Happy Birthday ${name}`;
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const dob = dobInput.value;

  if (!name || !dob) {
    errorMessage.textContent = "Please enter both name and date of birth.";
    return;
  }

  localStorage.setItem("birthdayName", name);
  localStorage.setItem("birthdayDob", dob);
  errorMessage.textContent = "";
  updateUserText(name, dob);
  showPage("wish");
});

toGalleryButton.addEventListener("click", () => showPage("gallery"));

// Tiny ambient star field for every page.
function createStars() {
  const layer = document.getElementById("starsLayer");
  const totalStars = 44;
  layer.innerHTML = "";

  for (let index = 0; index < totalStars; index += 1) {
    const star = document.createElement("span");
    star.className = "star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.animationDuration = `${8 + Math.random() * 10}s`;
    star.style.animationDelay = `${Math.random() * -12}s`;
    star.style.transform = `scale(${0.55 + Math.random() * 1.4})`;
    layer.appendChild(star);
  }
}

// Canvas heart particles are generated from a classic parametric heart curve.
const heartCanvas = document.getElementById("heartCanvas");
const heartCtx = heartCanvas.getContext("2d");
let heartParticles = [];
let heartAnimationStarted = false;

function createHeartParticles() {
  heartParticles = [];
  const centerX = heartCanvas.width / 2;
  const centerY = heartCanvas.height / 2 + 18;
  const scale = Math.min(heartCanvas.width, heartCanvas.height) / 34;

  for (let i = 0; i < 950; i += 1) {
    const t = Math.random() * Math.PI * 2;
    const radiusJitter = 0.84 + Math.random() * 0.22;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

    heartParticles.push({
      baseX: centerX + x * scale * radiusJitter,
      baseY: centerY + y * scale * radiusJitter,
      size: 1.2 + Math.random() * 2.8,
      pulse: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
      color: Math.random() > 0.5 ? "#ff4fb8" : "#ffd1e8"
    });
  }
}

function drawHeart() {
  heartCtx.clearRect(0, 0, heartCanvas.width, heartCanvas.height);
  heartCtx.globalCompositeOperation = "lighter";

  heartParticles.forEach((particle) => {
    particle.pulse += particle.speed;
    const glow = Math.sin(particle.pulse) * 8;
    const x = particle.baseX + Math.cos(particle.pulse * 1.4) * glow;
    const y = particle.baseY + Math.sin(particle.pulse) * glow;

    heartCtx.beginPath();
    heartCtx.fillStyle = particle.color;
    heartCtx.shadowColor = particle.color;
    heartCtx.shadowBlur = 18;
    heartCtx.arc(x, y, particle.size, 0, Math.PI * 2);
    heartCtx.fill();
  });

  requestAnimationFrame(drawHeart);
}

function startHeart() {
  createHeartParticles();
  if (!heartAnimationStarted) {
    heartAnimationStarted = true;
    drawHeart();
  }
}

const confettiCanvas = document.getElementById("confettiCanvas");
const confettiCtx = confettiCanvas.getContext("2d");
let confettiPieces = [];
let confettiStarted = false;

function resizeCanvas(canvas) {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  canvas.getContext("2d").setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function createConfetti() {
  confettiPieces = Array.from({ length: 150 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: 5 + Math.random() * 8,
    speed: 1 + Math.random() * 3,
    rotate: Math.random() * 360,
    color: ["#ff4fb8", "#6ff6ff", "#ffd166", "#ffffff", "#8f5cff"][Math.floor(Math.random() * 5)]
  }));
}

function drawConfetti() {
  confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  confettiPieces.forEach((piece) => {
    piece.y += piece.speed;
    piece.x += Math.sin(piece.y * 0.02);
    piece.rotate += piece.speed * 2;

    if (piece.y > window.innerHeight + 20) {
      piece.y = -20;
      piece.x = Math.random() * window.innerWidth;
    }

    confettiCtx.save();
    confettiCtx.translate(piece.x, piece.y);
    confettiCtx.rotate((piece.rotate * Math.PI) / 180);
    confettiCtx.fillStyle = piece.color;
    confettiCtx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.55);
    confettiCtx.restore();
  });
  requestAnimationFrame(drawConfetti);
}

function startConfetti() {
  resizeCanvas(confettiCanvas);
  createConfetti();
  if (!confettiStarted) {
    confettiStarted = true;
    drawConfetti();
  }
}

function startGallery() {
  clearInterval(galleryTimer);
  showGalleryImage(0);
  galleryTimer = setInterval(() => {
    galleryIndex = (galleryIndex + 1) % galleryImages.length;
    showGalleryImage(galleryIndex);
  }, 5200);
}

function showGalleryImage(index) {
  memoryImage.classList.remove("switching");
  void memoryImage.offsetWidth;
  memoryImage.src = galleryImages[index];
  memoryImage.classList.add("switching");
  slideCaption.textContent = `Memory ${index + 1}`;
}

function createFloatingSymbols() {
  const layer = document.getElementById("floatingSymbols");
  const symbols = ["❤", "✦", "★", "✧", "♡"];
  layer.innerHTML = "";

  for (let index = 0; index < 36; index += 1) {
    const symbol = document.createElement("span");
    symbol.className = "float-symbol";
    symbol.textContent = symbols[index % symbols.length];
    symbol.style.left = `${Math.random() * 100}%`;
    symbol.style.color = ["#ff4fb8", "#6ff6ff", "#ffd166", "#ffffff"][index % 4];
    symbol.style.animationDuration = `${9 + Math.random() * 8}s`;
    symbol.style.animationDelay = `${Math.random() * -12}s`;
    layer.appendChild(symbol);
  }
}

// Browser-friendly generated birthday music, so no external audio file is needed.
function playNote(frequency, startTime, duration) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.12, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

function scheduleMusic() {
  const notes = [392, 392, 440, 392, 523, 494, 392, 392, 440, 392, 587, 523];
  const now = audioContext.currentTime;
  notes.forEach((note, index) => playNote(note, now + index * 0.32, 0.26));
}

function startMusic() {
  audioContext = audioContext || new AudioContext();
  scheduleMusic();
  musicTimer = setInterval(scheduleMusic, 3900);
  isMusicPlaying = true;
  musicButton.textContent = "Pause Music";
  musicButton.classList.add("playing");
  musicButton.setAttribute("aria-pressed", "true");
}

function stopMusic() {
  clearInterval(musicTimer);
  isMusicPlaying = false;
  musicButton.textContent = "Play Music";
  musicButton.classList.remove("playing");
  musicButton.setAttribute("aria-pressed", "false");
}

musicButton.addEventListener("click", () => {
  if (isMusicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
});

window.addEventListener("resize", () => {
  resizeCanvas(confettiCanvas);
  createHeartParticles();
});

loadSavedUser();
createStars();

const savedName = localStorage.getItem("birthdayName");
const savedDob = localStorage.getItem("birthdayDob");
if (savedName && savedDob) {
  updateUserText(savedName, savedDob);
}
