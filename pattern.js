const dotsCanvas = document.getElementById("dots");
const linesCanvas = document.getElementById("lines");

const dctx = dotsCanvas.getContext("2d");
const lctx = linesCanvas.getContext("2d");

const R = 14; // radio del punto (Android)

/* ===============================
   CANVAS RESPONSIVO REAL
================================ */
function resizeCanvas() {
  const rect = dotsCanvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  [dotsCanvas, linesCanvas].forEach(c => {
    c.style.width = rect.width + "px";
    c.style.height = rect.height + "px";
    c.width = rect.width * dpr;
    c.height = rect.height * dpr;
    c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
  });

  createPoints(rect.width, rect.height);
  drawDots();
  drawLines();
}

window.points = [];
window.pattern = [];
let drawing = false;
let pos = null;

/* ===============================
   CREAR PUNTOS (ORDEN ANDROID)
   0 1 2
   3 4 5
   6 7 8
================================ */
function createPoints(w, h) {
  points.length = 0;

  const gap = 80;
  const startX = w / 2 - gap;
  const startY = h / 2 - gap;

  let id = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      points.push({
        id: id++,
        x: startX + col * gap,
        y: startY + row * gap,
        active: false
      });
    }
  }
}

/* ===============================
   DIBUJAR PUNTOS
================================ */
function drawDots() {
  dctx.clearRect(0, 0, dotsCanvas.width, dotsCanvas.height);

  points.forEach(p => {
    dctx.fillStyle = p.active ? "#1abc9c" : "#000";
    dctx.beginPath();
    dctx.arc(p.x, p.y, R, 0, Math.PI * 2);
    dctx.fill();
  });
}

/* ===============================
   DIBUJAR LÍNEAS
================================ */
function drawLines() {
  lctx.clearRect(0, 0, linesCanvas.width, linesCanvas.height);
  if (!pattern.length) return;

  lctx.strokeStyle = "#1abc9c";
  lctx.lineWidth = 6;
  lctx.lineCap = "round";
  lctx.beginPath();

  pattern.forEach((id, i) => {
    const p = points[id];
    if (!p) return;
    i === 0 ? lctx.moveTo(p.x, p.y) : lctx.lineTo(p.x, p.y);
  });

  if (drawing && pos) {
    lctx.lineTo(pos.x, pos.y);
  }

  lctx.stroke();
}

/* ===============================
   EVENTOS (ANDROID REAL)
================================ */
function getPos(e) {
  const r = linesCanvas.getBoundingClientRect();
  const p = e.touches ? e.touches[0] : e;
  return {
    x: p.clientX - r.left,
    y: p.clientY - r.top
  };
}

function detect(p) {
  points.forEach(pt => {
    if (pt.active) return;

    const dx = p.x - pt.x;
    const dy = p.y - pt.y;

    if (Math.hypot(dx, dy) <= R) {
      pt.active = true;
      pattern.push(pt.id);
      drawDots();
      if (navigator.vibrate) navigator.vibrate(25);
    }
  });
}

function start(e) {
  drawing = true;
  pos = getPos(e);
  detect(pos);
  drawLines();
}

function move(e) {
  if (!drawing) return;
  pos = getPos(e);
  detect(pos);
  drawLines();
}

function end() {
  drawing = false;
  pos = null;
  drawLines();
}

["mousedown", "touchstart"].forEach(e =>
  linesCanvas.addEventListener(e, start, { passive: false })
);
["mousemove", "touchmove"].forEach(e =>
  linesCanvas.addEventListener(e, move, { passive: false })
);
["mouseup", "touchend"].forEach(e =>
  document.addEventListener(e, end)
);

/* ===============================
   INICIAR
================================ */
resizeCanvas();
window.addEventListener("resize", resizeCanvas);