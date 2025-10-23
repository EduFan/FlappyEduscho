//localStorage.clear();
if(localStorage.getItem("best") === null){
  localStorage.setItem("best", 0);
}
if(localStorage.getItem("character") === null){
  localStorage.setItem("character", 0);
}

// SELECT CVS
const cvs = document.getElementById("bird");
const ctx = cvs.getContext("2d");

// GAME VARS AND CONSTS
let frames = 0;
const DEGREE = Math.PI / 180;
const screen = document.getElementsByTagName('html')[0]

// LOAD SPRITE IMAGE
const sprite = new Image();
sprite.src = "img/sprite.png";
const character = new Image();
character.src = `img/c${localStorage.getItem("character")}.png`;
const backgroundimg = new Image();
backgroundimg.src = "img/edvinhazalands.png";

// CHARACTER SELECT
const charcnt = 10;
const charprc = [0, 10, 15, 25, 35, 50, 65, 80, 100, 300];
let currchar = localStorage.getItem("character");
const characterpicker = document.querySelector('div#characterpicker');
const preview = document.querySelector('img#preview');
preview.src = `img/c${currchar}.png`
const left = document.querySelector('button#left');
const select = document.querySelector('button#select');
const price = document.querySelector('p#price');
price.textContent = `Szűkséges pontszám: ${localStorage.getItem("best")}/${charprc[currchar]}`;
left.addEventListener('click', OnLeft);
function OnLeft(){
  currchar = (currchar - 1 + charcnt) % charcnt;
  preview.src = `img/c${currchar}.png`;
  select.disabled = (localStorage.getItem("best")) < charprc[currchar];
  price.textContent = `Szűkséges pontszám: ${localStorage.getItem("best")}/${charprc[currchar]}`;
}
const right = document.querySelector('button#right');
right.addEventListener('click', OnRight);
function OnRight(){
  currchar = (currchar + 1) % charcnt;
  preview.src = `img/c${currchar}.png`;
  select.disabled = (localStorage.getItem("best")) < charprc[currchar];
  price.textContent = `Szűkséges pontszám: ${localStorage.getItem("best")}/${charprc[currchar]}`;
}
select.addEventListener('click', OnSelect);
function OnSelect(){
  character.src = preview.src;
  localStorage.setItem("character", currchar);
}

// LOAD SOUNDS
const SCORE_S = new Audio();
SCORE_S.src = "audio/sfx_point.wav";

const FLAP = new Audio();
FLAP.src = "audio/sfx_flap.wav";

const HIT = new Audio();
HIT.src = "audio/sfx_hit.wav";

const SWOOSHING = new Audio();
SWOOSHING.src = "audio/sfx_swooshing.wav";

const DIE = new Audio();
DIE.src = "audio/sfx_die.wav";

// GAME STATE
const state = {
  current: 0,
  getReady: 0,
  game: 1,
  over: 2,
};

// START BUTTON COORD
const startBtn = {
  x: 120,
  y: 263,
  w: 83,
  h: 29,
};

// CONTROL THE GAME
screen.onclick = () => {
  if (state.current === state.game){
    if (bird.y - bird.radius <= 0) return;
    bird.flap();
    FLAP.play();
  }
};

cvs.addEventListener("click", function (evt) {
  switch (state.current) {
    case state.getReady:
      state.current = state.game;
      SWOOSHING.play();
      break;
    case state.over:
      let rect = cvs.getBoundingClientRect();
      let clickX = evt.clientX - rect.left;
      let clickY = evt.clientY - rect.top;

      // CHECK IF WE CLICK ON THE START BUTTON
      if (
        clickX >= startBtn.x &&
        clickX <= startBtn.x + startBtn.w &&
        clickY >= startBtn.y &&
        clickY <= startBtn.y + startBtn.h
      ) {
        pipes.reset();
        bird.speedReset();
        score.reset();
        state.current = state.getReady;
      }
      break;
  }
});

// BACKGROUND
const bg = {
  sX: 0,
  sY: 0,
  w: cvs.width,
  h: cvs.height,
  x: 0,
  y: 0,

  draw: function () {
    ctx.drawImage(
      backgroundimg,
      this.sX,
      this.sY,
      backgroundimg.width,
      backgroundimg.height,// + (cvs.height - 255),
      this.x,
      this.y,
      this.w,
      this.h
    );

    ctx.drawImage(
      backgroundimg,
      this.sX,
      this.sY,
      this.w,
      this.h,
      this.x + this.w,
      this.y,
      this.w,
      this.h
    );
  },
};

// FOREGROUND
const fg = {
  sX: 276,
  sY: 0,
  w: 224,
  h: 0,
  x: 0,
  y: cvs.height,

  dx: 2,

  draw: function () {
    ctx.drawImage(
      sprite,
      this.sX,
      this.sY,
      this.w,
      this.h,
      this.x,
      this.y,
      this.w,
      this.h
    );

    ctx.drawImage(
      sprite,
      this.sX,
      this.sY,
      this.w,
      this.h,
      this.x + this.w,
      this.y,
      this.w,
      this.h
    );
  },

  update: function () {
    if (state.current == state.game) {
      this.x = (this.x - this.dx) % (this.w / 2);
    }
  },
};

// BIRD
const bird = {
  animation: [
    { sX: 0, sY: 0 },
    { sX: 0, sY: 0 },
    { sX: 0, sY: 0 },
    { sX: 0, sY: 0 },
  ],
  x: 50,
  y: 150,
  w: 48,
  h: 48,

  radius: 0,

  frame: 0,

  gravity: 0.05,
  jump: 1.8,
  speed: 0,
  rotation: 0,

  draw: function () {
    let bird = this.animation[this.frame];

    ctx.save();
    ctx.translate(this.x, this.y);
    //ctx.rotate(this.rotation);
    ctx.drawImage(
      character,
      bird.sX,
      bird.sY,
      //this.w * 20,
      //this.h * 20,
      //555, 755, 
      character.width,
      character.height,
      -this.w / 2,
      -this.h / 2,
      this.w,
      this.h
    );

    ctx.restore();
  },

  flap: function () {
    this.speed = -this.jump;
  },

  update: function () {
    // IF THE GAME STATE IS GET READY STATE, THE BIRD MUST FLAP SLOWLY
    this.period = state.current == state.getReady ? 10 : 5;
    // WE INCREMENT THE FRAME BY 1, EACH PERIOD
    this.frame += frames % this.period == 0 ? 1 : 0;
    // FRAME GOES FROM 0 To 4, THEN AGAIN TO 0
    this.frame = this.frame % this.animation.length;

    if (state.current == state.getReady) {
      this.y = 150; // RESET POSITION OF THE BIRD AFTER GAME OVER
      this.rotation = 0 * DEGREE;
    } else {
      characterpicker.hidden = true;
      this.speed += this.gravity;
      this.y += this.speed;

      if (this.y + this.h / 2 >= cvs.height - fg.h) {
        this.y = cvs.height - fg.h - this.h / 2;
        if (state.current == state.game) {
          state.current = state.over;
          DIE.play();
        }
      }

      // IF THE SPEED IS GREATER THAN THE JUMP MEANS THE BIRD IS FALLING DOWN
      if (this.speed >= this.jump) {
        this.rotation = 90 * DEGREE;
        this.frame = 1;
      } else {
        this.rotation = -25 * DEGREE;
      }
    }
  },
  speedReset: function () {
    this.speed = 0;
  },
};

// GET READY MESSAGE
const getReady = {
  sX: 0,
  sY: 228,
  w: 173,
  h: 152,
  x: cvs.width / 2 - 173 / 2,
  y: 80,

  draw: function () {
    if (state.current == state.getReady) {
      ctx.drawImage(
        sprite,
        this.sX,
        this.sY,
        this.w,
        this.h,
        this.x,
        this.y,
        this.w,
        this.h
      );
    }
  },
};

// GAME OVER MESSAGE
const gameOver = {
  sX: 175,
  sY: 228,
  w: 225,
  h: 202,
  x: cvs.width / 2 - 225 / 2,
  y: 90,

  draw: function () {
    if (state.current == state.over) {
      select.disabled = localStorage.getItem("best") < charprc[currchar];
      price.textContent = `Szűkséges pontszám: ${localStorage.getItem("best") || 0}/${charprc[currchar]}`;
      characterpicker.hidden = false;
      ctx.drawImage(
        sprite,
        this.sX,
        this.sY,
        this.w,
        this.h,
        this.x,
        this.y,
        this.w,
        this.h
      );
    }
  },
};

// PIPES
let last = Math.random() + 1;
const pipes = {
  position: [],

  top: {
    sX: 553,
    sY: 0,
  },
  bottom: {
    sX: 502,
    sY: 0,
  },

  w: 53,
  h: 400,
  gap: 160,
  maxYPos: -150,
  dx: 20,
  
  draw: function () {
    for (let i = 0; i < this.position.length; i++) {
      let p = this.position[i];

      let topYPos = p.y;
      let bottomYPos = p.y + this.h + this.gap;

      // top pipe
      ctx.drawImage(
        sprite,
        this.top.sX,
        this.top.sY,
        this.w,
        this.h,
        p.x,
        topYPos,
        this.w,
        this.h
      );

      // bottom pipe
      ctx.drawImage(
        sprite,
        this.bottom.sX,
        this.bottom.sY,
        this.w,
        this.h,
        p.x,
        bottomYPos,
        this.w,
        this.h
      );
    }
  },

  update: function () {
    if (state.current !== state.game) return;

    if (frames % 130 == 0) {
      let yPos = Math.random() * (Math.min(last + 0.5, 2) - Math.max(last - 0.5, 1)) + Math.max(last - 0.5, 1);
      this.position.push({
        x: cvs.width,
        y: this.maxYPos * yPos,
        counted: false,
      });
      last = yPos;
    }
    for (let i = 0; i < this.position.length; i++) {
      let p = this.position[i];

      let bottomPipeYPos = p.y + this.h + this.gap;

      // COLLISION DETECTION
      // TOP PIPE
      if (
        bird.x + bird.w / 2 > p.x &&
        bird.x - bird.w / 2 < p.x + this.w &&
        bird.y + bird.h / 2 > p.y &&
        bird.y - bird.h / 2 < p.y + this.h
      ) {
        state.current = state.over;
        HIT.play();
      }
      // BOTTOM PIPE
      if (
        bird.x + bird.w / 2 > p.x &&
        bird.x - bird.w / 2 < p.x + this.w &&
        bird.y + bird.h / 2 > bottomPipeYPos &&
        bird.y - bird.h / 2 < bottomPipeYPos + this.h
      ) {
        state.current = state.over;
        HIT.play();
      }

      // MOVE THE PIPES TO THE LEFT
      p.x -= 1.5;

      if (p.x + this.w <= bird.x - bird.w / 1.5 && !p.counted){
        p.counted = true;
        score.value += 1;
        SCORE_S.play();
        score.best = Math.max(score.value, score.best);
        localStorage.setItem("best", score.best);
      }

      // if the pipes go beyond canvas, we delete them from the array
      if (p.x + this.w <= 0) {
        this.position.shift();
      }
    }
  },

  reset: function () {
    this.position = [];
  },
};

// SCORE
const score = {
  best: parseInt(localStorage.getItem("best")) || 0,
  value: 0,

  draw: function () {
    ctx.fillStyle = "#FFF";
    ctx.strokeStyle = "#000";

    if (state.current == state.game) {
      ctx.lineWidth = 2;
      ctx.font = "35px Teko";
      ctx.fillText(this.value, cvs.width / 2, 50);
      ctx.strokeText(this.value, cvs.width / 2, 50);
    } else if (state.current == state.over) {
      // SCORE VALUE
      ctx.font = "25px Teko";
      ctx.fillText(this.value, 225, 186);
      ctx.strokeText(this.value, 225, 186);
      // BEST SCORE
      ctx.fillText(this.best, 225, 228);
      ctx.strokeText(this.best, 225, 228);
    }
  },

  reset: function () {
    this.value = 0;
  },
};

// DRAW
function draw() {
  ctx.fillStyle = "#70c5ce";
  ctx.fillRect(0, 0, cvs.width, cvs.height);

  bg.draw();
  pipes.draw();
  fg.draw();
  bird.draw();
  getReady.draw();
  gameOver.draw();
  score.draw();
}

// UPDATE
function update() {
  bird.update();
  fg.update();
  pipes.update();
}

// LOOP
let lastFrame = 0;

function loop(timestamp) {
  setTimeout(() => {  
    lastFrame = timestamp;
  
    update();
    draw();
    frames++;
    
    loop(performance.now());
  }, (1000 / 60) - timestamp + lastFrame)
}

loop();
