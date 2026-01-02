const canvas = document.getElementById("scratchCanvas");
const ctx = canvas.getContext("2d");
const img = document.getElementById("positionImage");

const sexBtn = document.getElementById("sexBtn");
const oralBtn = document.getElementById("oralBtn");
const nextBtn = document.getElementById("nextBtn");

let mode = "sex";
let isDrawing = false;
let scratchedPixels = 0;
const totalPixels = canvas.width * canvas.height;
const revealThreshold = 0.6;


// ---------- LOAD RANDOM IMAGE ----------
function loadRandomImage() {
  let max = mode === "sex" ? 20 : 21;
  let random = Math.floor(Math.random() * max) + 1;

  img.style.display = "none";
  img.src = `images/${mode}/${mode}${random}.svg`;

  img.onload = () => {
    img.style.display = "block";
    resetScratch();
  };
}

// ---------- SCRATCH LAYER ----------
function drawScratchLayer() {
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = 160;

  // 1. Create the Main Deep Gradient
  const mainGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
  mainGradient.addColorStop(0, "#2b1621");   // Subtle wine center
  mainGradient.addColorStop(0.7, "#1a0b12"); // Dark deep body
  mainGradient.addColorStop(1, "#0a0407");   // Almost black edges

  // 2. Apply Shadow for Depth (Inner Shadow feel)
  ctx.shadowBlur = 15;
  ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
  
  ctx.fillStyle = mainGradient;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fill();

  // 3. Add the "Ring Highlight" (the metallic edge from your image)
  // Reset shadow for the stroke
  ctx.shadowBlur = 0;
  const ringGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  ringGradient.addColorStop(0, "rgba(242, 166, 199, 0.4)"); // Soft pink highlight
  ringGradient.addColorStop(0.5, "rgba(0, 0, 0, 0)");       // Fade out
  ringGradient.addColorStop(1, "rgba(255, 255, 255, 0.1)");  // Subtle bottom light

  ctx.strokeStyle = ringGradient;
  ctx.lineWidth = 2;
  ctx.stroke();
}

// ---------- RESET ----------
function resetScratch() {
  scratchedPixels = 0;
  drawScratchLayer();
}

// ---------- SCRATCH LOGIC ----------
function scratch(x, y) {
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.fill();

  calculateScratched();
}

function calculateScratched() {
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let cleared = 0;

  for (let i = 3; i < imageData.data.length; i += 4) {
    if (imageData.data[i] === 0) cleared++;
  }

  scratchedPixels = cleared / totalPixels;

  if (scratchedPixels >= revealThreshold) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

// ---------- EVENTS ----------
function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const touch = e.touches ? e.touches[0] : e;
  return {
    x: touch.clientX - rect.left,
    y: touch.clientY - rect.top
  };
}

canvas.addEventListener("mousedown", () => isDrawing = true);
canvas.addEventListener("mouseup", () => isDrawing = false);
canvas.addEventListener("mousemove", e => {
  if (!isDrawing) return;
  const p = getPos(e);
  scratch(p.x, p.y);
});

canvas.addEventListener("touchstart", () => isDrawing = true);
canvas.addEventListener("touchend", () => isDrawing = false);
canvas.addEventListener("touchmove", e => {
  e.preventDefault();
  if (!isDrawing) return;
  const p = getPos(e);
  scratch(p.x, p.y);
});

// ---------- MODE SWITCH ----------
sexBtn.onclick = () => {
  mode = "sex";
  sexBtn.classList.add("active");
  oralBtn.classList.remove("active");
  loadRandomImage();
};

oralBtn.onclick = () => {
  mode = "oral";
  oralBtn.classList.add("active");
  sexBtn.classList.remove("active");
  loadRandomImage();
};

nextBtn.onclick = loadRandomImage;

// ---------- INIT ----------
loadRandomImage();
