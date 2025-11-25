const ASSETS = {
  COLOR: {
    TAR: ["#2c2c2c", "#2c2c2c"],
    RUMBLE: ["#555555", "#555555"],
    GRASS: ["#1a1a1a", "#1a1a1a"],
  },
  IMAGE: {
    TREE: { src: "videos e imagenes/poste.png", width: 132, height: 192 },
    HERO: { src: "vyi/ambu.png", width: 290, height: 1400 },
    CAR: { src: "vyi/car04.png", width: 70, height: 36 },
    FINISH: { src: "images/finish.png", width: 339, height: 180, offset: -0.5 },
    SKY: { src: "vyi/fd.jpg" },
  },
  AUDIO: {
    engine: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/155629/engine.wav",
    honk: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/155629/honk.wav",
    beep: "https://s3-us-west-2.amazonaws.com/s.cdpn.io/155629/beep.wav",
    // theme: "...", // opcional
  },
};

// ----------------- helper functions -----------------

Number.prototype.pad = function (numZeros, char = "0") {
  const n = Math.abs(this) | 0;
  const padChar = String(char);
  const s = String(n);
  const need = Math.max(0, numZeros - s.length);
  return padChar.repeat(need) + s;
};

Number.prototype.clamp = function (min, max) {
  return Math.max(min, Math.min(this, max));
};

const timestamp = () => Date.now();
const accelerate = (v, accel, dt) => v + accel * dt;
const isCollide = (x1, w1, x2, w2) => (x1 - x2) ** 2 <= (w2 + w1) ** 2;
const getRand = (min, max) => (Math.random() * (max - min) + min) | 0;
const randomProperty = (obj) => {
  const keys = Object.keys(obj);
  return obj[(keys.length * Math.random()) | 0];
};

function drawQuad(element, layer, color, x1, y1, w1, x2, y2, w2) {
  element.style.zIndex = layer;
  element.style.background = color;
  element.style.top = `${y2}px`;
  element.style.left = `${x1 - w1 / 2 - w1}px`;
  element.style.width = `${w1 * 3}px`;
  element.style.height = `${y1 - y2}px`;

  const leftOffset = w1 + x2 - x1 + Math.abs(w2 / 2 - w1 / 2);
  element.style.clipPath = `polygon(${leftOffset}px 0, ${leftOffset + w2}px 0, 66.66% 100%, 33.33% 100%)`;
}

const KEYS = {};
const keyUpdate = (e) => {
  KEYS[e.code] = e.type === "keydown";
  e.preventDefault();
};
addEventListener("keydown", keyUpdate);
addEventListener("keyup", keyUpdate);

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// ----------------- objects -----------------

class Line {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.X = 0;
    this.Y = 0;
    this.W = 0;
    this.curve = 0;
    this.scale = 0;
    this.elements = [];
    this.special = null;
  }

  project(camX, camY, camZ) {
    this.scale = camD / (this.z - camZ);
    this.X = (1 + this.scale * (this.x - camX)) * halfWidth;
    this.Y = Math.ceil(((1 - this.scale * (this.y - camY)) * height) / 2);
    this.W = this.scale * roadW * halfWidth;
  }

  clearSprites() {
    for (const e of this.elements) e.style.background = "transparent";
  }

  drawSprite(depth, layer, sprite, offset = 0) {
    const destX = this.X + this.scale * halfWidth * offset;
    const destY = this.Y + 4;
    const destW = (sprite.width * this.W) / 265;
    const destH = (sprite.height * this.W) / 265;

    let finalX = destX + destW * offset;
    let finalY = destY - destH;

    const obj = layer instanceof Element ? layer : this.elements[layer + 6];
    obj.style.background = `url('${sprite.src}') no-repeat`;
    obj.style.backgroundSize = `${destW}px ${destH}px`;
    obj.style.left = `${finalX}px`;
    obj.style.top = `${finalY}px`;
    obj.style.width = `${destW}px`;
    obj.style.height = `${destH}px`;
    obj.style.zIndex = depth;
  }
}

class Car {
  constructor(pos, type, lane) {
    this.pos = pos;
    this.type = type;
    this.lane = lane;
    const element = document.createElement("div");
    road.appendChild(element);
    this.element = element;
  }
}

class Audio {
  constructor() {
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    this.destination = this.audioCtx.createGain();
    this._volume = 1;
    this.destination.connect(this.audioCtx.destination);
    this.files = {};
    // Si existe theme, arrancarlo; si no, no hacer nada
    if (ASSETS.AUDIO.theme) {
      this.load(ASSETS.AUDIO.theme, "theme", (key) => {
        const source = this.audioCtx.createBufferSource();
        source.buffer = this.files[key];
        const gainNode = this.audioCtx.createGain();
        gainNode.gain.value = 0.6;
        source.connect(gainNode);
        gainNode.connect(this.destination);
        source.loop = true;
        source.start(0);
      });
    }
  }

  get volume() {
    return this.destination.gain.value;
  }

  set volume(level) {
    this.destination.gain.value = level;
  }

  play(key, pitch) {
    if (this.files[key]) {
      const source = this.audioCtx.createBufferSource();
      source.buffer = this.files[key];
      source.connect(this.destination);
      if (pitch) source.detune.value = pitch;
      source.start(0);
    } else {
      this.load(ASSETS.AUDIO[key], key, () => this.play(key));
    }
  }

  load(src, key, callback = () => {}) {
    // robusto: si src no existe, no fallar
    if (!src) return callback(key);
    // usar fetch + decodeAudioData (promesas)
    fetch(src)
      .then((r) => r.arrayBuffer())
      .then((ab) =>
        new Promise((resolve, reject) =>
          this.audioCtx.decodeAudioData(
            ab,
            (decoded) => resolve(decoded),
            (err) => reject(err)
          )
        )
      )
      .then((decoded) => {
        this.files[key] = decoded;
        try {
          callback(key);
        } catch (e) {}
      })
      .catch(() => {
        // fallback: no bloquear si falla la carga
        callback(key);
      });
  }
}

// ----------------- globals -----------------

const highscores = [];

const width = 2100;
const halfWidth = width / 2;
const height = 1180;
const roadW = 4000;
const segL = 200;
const camD = 0.2;
const H = 1500;
const N = 70;

const maxSpeed = 350;
const accel = 38;
const breaking = -80;
const decel = -40;
const maxOffSpeed = 40;
const offDecel = -70;
const enemy_speed = 8;
const hitSpeed = 20;

const LANE = { A: -2.3, B: -0.5, C: 1.2 };

const mapLength = 15000;

let then = timestamp();
const targetFrameRate = 1000 / 25;

let audio;
let inGame, start, playerX, speed, scoreVal, pos, cloudOffset, sectionProg, mapIndex, countDown;
let lines = [];
let cars = [];

// ----------------- map -----------------

function getFun(val) {
  return () => val;
}

function genMap() {
  const map = [];
  let i = 0;
  while (i < mapLength) {
    const from = i;
    const to = (i += getRand(300, 600));
    const randCurve = getRand(5, 30) * (Math.random() >= 0.5 ? 1 : -1);

    // Simplificado: la altura es siempre 0 en tu versión original
    const rnd = Math.random();
    if (rnd > 0.9) {
      map.push({ from, to, curve: () => randCurve, height: () => 0 });
    } else if (rnd > 0.8) {
      map.push({ from, to, curve: () => 0, height: () => 0 });
    } else {
      map.push({ from, to, curve: () => randCurve, height: () => 0 });
    }
  }

  // FINISH
  const iFrom = i;
  map.push({ from: iFrom, to: iFrom + N, curve: () => 0, height: () => 0, special: ASSETS.IMAGE.FINISH });
  map.push({ from: Infinity });
  return map;
}

const map = genMap();

// ----------------- controls adicionales -----------------

addEventListener("keyup", (e) => {
  if (e.code === "KeyM") {
    e.preventDefault();
    audio.volume = audio.volume === 0 ? 1 : 0;
    return;
  }

  if (e.code === "KeyC") {
    e.preventDefault();
    if (inGame) return;

    sleep(0)
      .then(() => {
        text.classList.remove("blink");
        text.innerText = 3;
        audio.play("beep");
        return sleep(1000);
      })
      .then(() => {
        text.innerText = 2;
        audio.play("beep");
        return sleep(1000);
      })
      .then(() => {
        reset();
        home.style.display = "none";
        road.style.opacity = 1;
        hero.style.display = "block";
        hud.style.display = "block";
        audio.play("beep", 500);
        inGame = true;
      });

    return;
  }

  if (e.code === "Escape") {
    e.preventDefault();
    reset();
  }
});

// ----------------- game loop -----------------

function update(step) {
  pos += speed;
  while (pos >= N * segL) pos -= N * segL;
  while (pos < 0) pos += N * segL;

  const startPos = (pos / segL) | 0;
  const endPos = (startPos + N - 1) % N;

  scoreVal += speed * step;
  countDown -= step;

  playerX -= (lines[startPos].curve / 5000) * step * speed;

  if (KEYS.ArrowRight) {
    hero.style.backgroundPosition = "-500px 0";
    playerX += 0.007 * step * speed;
  } else if (KEYS.ArrowLeft) {
    hero.style.backgroundPosition = "0 0";
    playerX -= 0.007 * step * speed;
  } else hero.style.backgroundPosition = "-240px 0";

  playerX = playerX.clamp(-3, 3);

  if (inGame && KEYS.ArrowUp) speed = accelerate(speed, accel, step);
  else if (KEYS.ArrowDown) speed = accelerate(speed, breaking, step);
  else speed = accelerate(speed, decel, step);

  if (Math.abs(playerX) > 0.55 && speed >= maxOffSpeed) speed = accelerate(speed, offDecel, step);

  speed = speed.clamp(0, maxSpeed);

  const current = map[mapIndex];
  const use = current.from < scoreVal && current.to > scoreVal;
  if (use) sectionProg += speed * step;
  lines[endPos].curve = use ? current.curve(sectionProg) : 0;
  lines[endPos].y = use ? current.height(sectionProg) : 0;
  lines[endPos].special = null;

  if (current.to <= scoreVal) {
    mapIndex++;
    sectionProg = 0;
    lines[endPos].special = map[mapIndex].special;
  }

  if (!inGame) {
    speed = accelerate(speed, breaking, step);
    speed = speed.clamp(0, maxSpeed);
  } else if (countDown <= 0 || lines[startPos].special) {
    tacho.style.display = "none";
    highscores.push(lap.innerText);
    highscores.sort();
    updateHighscore();
    inGame = false;
  } else {
    time.innerText = (countDown | 0).pad(3);
    score.innerText = (scoreVal | 0).pad(8);
    tacho.innerText = speed | 0;

    const cT = new Date(timestamp() - start);
    lap.innerText = `${cT.getMinutes()}'${cT.getSeconds().pad(2)}"${cT.getMilliseconds().pad(3)}`;
  }

  if (speed > 0) audio.play("engine", speed * 4);

  cloud.style.backgroundPosition = `${(cloudOffset -= lines[startPos].curve * step * speed * 0.13) | 0}px 0`;

  // otros coches
  for (const car of cars) {
    car.pos = (car.pos + enemy_speed * step) % N;

    if ((car.pos | 0) === endPos) {
      car.pos = speed < 30 ? startPos : endPos - 2;
      car.lane = randomProperty(LANE);
    }

    const offsetRatio = 5;
    if ((car.pos | 0) === startPos && isCollide(playerX * offsetRatio + LANE.B, 0.5, car.lane, 0.5)) {
      speed = Math.min(hitSpeed, speed);
      if (inGame) audio.play("honk");
    }
  }

  // dibujar carretera
  let maxy = height;
  const camH = H + lines[startPos].y;
  let x = 0;
  let dx = 0;

  for (let n = startPos; n < startPos + N; n++) {
    const l = lines[n % N];
    const level = N * 2 - n;

    l.project(playerX * roadW - x, camH, startPos * segL - (n >= N ? N * segL : 0));
    x += dx;
    dx += l.curve;

    l.clearSprites();

    if (n % 10 === 0) l.drawSprite(level, 0, ASSETS.IMAGE.TREE, -2);
    if ((n + 5) % 10 === 0) l.drawSprite(level, 0, ASSETS.IMAGE.TREE, 1.3);

    if (l.special) l.drawSprite(level, 0, l.special, l.special.offset || 0);

    for (const car of cars) if ((car.pos | 0) === n % N) l.drawSprite(level, car.element, car.type, car.lane);

    if (l.Y >= maxy) continue;
    maxy = l.Y;

    const even = ((n / 2) | 0) % 2;
    const grass = ASSETS.COLOR.GRASS[even * 1];
    const rumble = ASSETS.COLOR.RUMBLE[even * 1];
    const tar = ASSETS.COLOR.TAR[even * 1];

    const p = lines[(n - 1) % N];

    drawQuad(l.elements[0], level, grass, width / 4, p.Y, halfWidth + 2, width / 4, l.Y, halfWidth);
    drawQuad(l.elements[1], level, grass, (width / 4) * 3, p.Y, halfWidth + 2, (width / 4) * 3, l.Y, halfWidth);
    drawQuad(l.elements[2], level, rumble, p.X, p.Y, p.W * 1.15, l.X, l.Y, l.W * 1.15);
    drawQuad(l.elements[3], level, tar, p.X, p.Y, p.W, l.X, l.Y, l.W);

    if (!even) {
      drawQuad(l.elements[4], level, ASSETS.COLOR.RUMBLE[1], p.X, p.Y, p.W * 0.4, l.X, l.Y, l.W * 0.4);
      drawQuad(l.elements[5], level, tar, p.X, p.Y, p.W * 0.35, l.X, l.Y, l.W * 0.35);
    }
  }
}

// ----------------- init / reset / helpers -----------------

function reset() {
  inGame = false;
  start = timestamp();
  countDown = map[map.length - 2].to / 130 + 10;

  playerX = 0;
  speed = 0;
  scoreVal = 0;

  pos = 0;
  cloudOffset = 0;
  sectionProg = 0;
  mapIndex = 0;

  for (const line of lines) line.curve = (line.y = 0);

  road.style.opacity = 0.4;
  hud.style.display = "none";
  home.style.display = "block";
  tacho.style.display = "block";
}

function updateHighscore() {
  const hN = Math.min(12, highscores.length);
  for (let i = 0; i < hN; i++) {
    highscore.children[i].innerHTML = `${(i + 1).pad(2, "&nbsp;")}. ${highscores[i]}`;
  }
}

function init() {
  // medidas del canvas / contenedor
  game.style.width = `${width}px`;
  game.style.height = `${height}px`;

  // hero sprite
  hero.style.top = `${height - 80}px`;
  hero.style.left = `${halfWidth - ASSETS.IMAGE.HERO.width / 2}px`;
  hero.style.background = `url(${ASSETS.IMAGE.HERO.src})`;
  hero.style.width = `${ASSETS.IMAGE.HERO.width}px`;
  hero.style.height = `${ASSETS.IMAGE.HERO.height}px`;

  cloud.style.backgroundImage = `url(${ASSETS.IMAGE.SKY.src})`;

  // audio
  audio = new Audio();
  Object.keys(ASSETS.AUDIO).forEach((key) => audio.load(ASSETS.AUDIO[key], key, () => 0));

  // crear coches
  cars.push(new Car(0, ASSETS.IMAGE.CAR, LANE.C));
  cars.push(new Car(10, ASSETS.IMAGE.CAR, LANE.B));
  cars.push(new Car(20, ASSETS.IMAGE.CAR, LANE.C));
  cars.push(new Car(35, ASSETS.IMAGE.CAR, LANE.C));
  cars.push(new Car(50, ASSETS.IMAGE.CAR, LANE.A));
  cars.push(new Car(60, ASSETS.IMAGE.CAR, LANE.B));
  cars.push(new Car(70, ASSETS.IMAGE.CAR, LANE.A));

  // crear líneas y elementos DOM
  for (let i = 0; i < N; i++) {
    const line = new Line();
    line.z = i * segL + 270;
    for (let j = 0; j < 8; j++) {
      const element = document.createElement("div");
      road.appendChild(element);
      line.elements.push(element);
    }
    lines.push(line);
  }

  // highscore placeholders
  for (let i = 0; i < 12; i++) {
    const el = document.createElement("p");
    highscore.appendChild(el);
  }
  updateHighscore();

  reset();

  // cuenta regresiva automática (después de inicializar audio y elementos)
  sleep(0)
    .then(() => {
      text.classList.remove("blink");
      text.innerText = 3;
      try { audio.play("beep"); } catch (e) {}
      return sleep(1000);
    })
    .then(() => {
      text.innerText = 2;
      try { audio.play("beep"); } catch (e) {}
      return sleep(1000);
    })
    .then(() => {
      text.innerText = 1;
      try { audio.play("beep"); } catch (e) {}
      return sleep(1000);
    })
    .then(() => {
      reset();
      home.style.display = "none";
      road.style.opacity = 1;
      hero.style.display = "block";
      hud.style.display = "block";
      try { audio.play("beep", 500); } catch (e) {}
      inGame = true;
    });

  // game loop
  (function loop() {
    requestAnimationFrame(loop);
    const now = timestamp();
    const delta = now - then;
    if (delta > targetFrameRate) {
      then = now - (delta % targetFrameRate);
      update(delta / 1000);
    }
  })();
}

init();
//# sourceURL=pen.js
