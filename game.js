const arena = document.getElementById("arena");
const enemiesBox = document.getElementById("enemies");
const input = document.getElementById("typingInput");
const startButton = document.getElementById("startButton");

const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const levelDisplay = document.getElementById("level");
const message = document.getElementById("message");

let score = 0;
let lives = 3;
let level = 1;
let kills = 0;
let enemies = [];
let boss = null;
let bossDefeated = false;
let running = false;
let lastSpawn = 0;
let animationId = null;
let lastTime = 0;

const easyLetters = ["A", "S", "D", "F", "J", "K", "L"];
const easyWords = ["CAT", "DOG", "SUN", "BAT", "CUP", "PEN", "HAT", "RED"];
const mediumWords = ["APPLE", "HAPPY", "TIGER", "GREEN", "WATER", "SMILE"];
const hardWords = ["MONKEY", "FLOWER", "PLANET", "DRAGON", "JUNGLE", "ROCKET"];

const bossWords = ["DRAGON", "MAGIC", "ROCKET", "JUNGLE", "STAR"];

const snakeFaces = ["🐍", "🐲", "🐸", "🦎"];

function getWord() {
  if (level === 1) return easyLetters[Math.floor(Math.random() * easyLetters.length)];
  if (level === 2) return easyWords[Math.floor(Math.random() * easyWords.length)];
  if (level <= 4) return mediumWords[Math.floor(Math.random() * mediumWords.length)];
  return hardWords[Math.floor(Math.random() * hardWords.length)];
}

function updateStats() {
  scoreDisplay.textContent = score;
  livesDisplay.textContent = lives;
  levelDisplay.textContent = level;
}

function createEnemy() {
  if (!running || boss || enemies.length >= 4) return;

  const element = document.createElement("div");
  element.className = "enemy";

  const word = getWord();

  element.innerHTML = `
    <span>${snakeFaces[Math.floor(Math.random() * snakeFaces.length)]}</span>
    <span class="word">${word}</span>
  `;

  const angle = Math.random() * Math.PI * 2;
  const speed = 5 + Math.random() * 2;

  const enemy = {
    word,
    element,
    x: 10 + Math.random() * 70,
    y: 18 + Math.random() * 48,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    speed,
    alive: true,
    turnTimer: 0
  };

  element.style.left = enemy.x + "%";
  element.style.top = enemy.y + "%";

  enemiesBox.appendChild(element);
  enemies.push(enemy);
}

function createBoss() {
  if (boss || bossDefeated) return;

  enemies.forEach(enemy => enemy.element.remove());
  enemies = [];

  const element = document.createElement("div");
  element.className = "boss";

  boss = {
    element,
    hp: 5,
    wordIndex: 0,
    word: bossWords[0]
  };

  element.innerHTML = `
element.style.animationDuration = "3s";
    <div class="boss-title">🐉 SNAKE BOSS 🐉</div>
    <div class="boss-face">🐲</div>
    <div class="boss-health">❤️❤️❤️❤️❤️</div>
    <div class="word">${boss.word}</div>
  `;

  arena.appendChild(element);

  message.textContent = "⚠️ BOSS BATTLE! Defeat the giant snake!";
  input.value = "";
  input.focus();
}

function selectTarget() {
  const typed = input.value.toUpperCase();

  if (boss && typed.length > 0 && boss.word.startsWith(typed)) {
    enemies.forEach(enemy => enemy.element.classList.remove("target"));
    boss.element.classList.add("target");
    return boss;
  }

  if (boss && enemies.length === 0) {
    boss.element.classList.add("target");
    return boss;
  }

  const target = enemies.find(enemy =>
    enemy.alive && enemy.word.startsWith(typed)
  );

  enemies.forEach(enemy => {
    enemy.element.classList.toggle("target", enemy === target);
  });

  if (boss) boss.element.classList.remove("target");

  return target;
}

function shoot(enemy) {
  const bullet = document.createElement("div");

  bullet.textContent = "✨";
  bullet.style.position = "absolute";
  bullet.style.left = "50%";
  bullet.style.bottom = "65px";
  bullet.style.fontSize = "25px";
  bullet.style.zIndex = "5";
  bullet.style.transition = "all .25s ease";

  arena.appendChild(bullet);

  requestAnimationFrame(() => {
    bullet.style.left = enemy.x + "%";
    bullet.style.top = enemy.y + "%";
    bullet.style.bottom = "auto";
  });

  setTimeout(() => bullet.remove(), 300);
}

function defeatEnemy(enemy) {
  if (!enemy || !enemy.alive) return;

  enemy.alive = false;
  shoot(enemy);
  enemy.element.classList.add("defeated");

  score += 10;
  kills++;

  if (kills >= 35) {
    level = 5;
    message.textContent = "🚀 Expert Typist!";
  } else if (kills >= 22) {
    level = 4;
    message.textContent = "🌟 Super Typist!";
  } else if (kills >= 12) {
    level = 3;
    message.textContent = "🌟 Amazing typing!";
  } else if (kills >= 5) {
    level = 2;
    message.textContent = "🎉 You unlocked WORDS!";
  } else {
    message.textContent = "⭐ Great typing! +10 points";
  }

  updateStats();
  input.value = "";

  setTimeout(() => {
    enemy.element.remove();
    enemies = enemies.filter(e => e !== enemy);
    selectTarget();
  }, 250);

  if (kills === 15 && !bossDefeated) {
    setTimeout(createBoss, 500);
  }
}

function damageBoss() {
  if (!boss) return;

  const element = boss.element;

  shoot({ x: 50, y: 15 });

  boss.hp--;

  score += 20;
  boss.wordIndex = (boss.wordIndex + 1) % bossWords.length;
  boss.word = bossWords[boss.wordIndex];

  const hearts = "❤️".repeat(boss.hp) + "🖤".repeat(5 - boss.hp);

  element.querySelector(".boss-health").textContent = hearts;
  element.querySelector(".word").textContent = boss.word;

  input.value = "";
  updateStats();

  if (boss.hp <= 0) {
    bossDefeated = true;
    score += 100;
    level = Math.max(level, 4);

    element.innerHTML = "🏆🎉 BOSS DEFEATED! 🎉🏆";

    updateStats();
    message.textContent = "🌟 Amazing! You defeated the Snake Boss!";

    boss = null;

    setTimeout(() => {
      element.remove();
      if (running) message.textContent = "Keep going, typing hero!";
    }, 2000);
  } else {
    message.textContent = "💥 Boss hit! " + boss.hp + " HP remaining!";
  }
}

input.addEventListener("input", () => {
  if (!running) return;

  input.value = input.value.toUpperCase();

  const target = selectTarget();
  if (!target) return;

  if (input.value === target.word) {
    if (target === boss) {
      damageBoss();
    } else {
      defeatEnemy(target);
    }
  }
});

function updateEnemies(delta) {
  enemies.forEach(enemy => {
    if (!enemy.alive) return;

    const step = delta / 1000;

    enemy.turnTimer -= delta;

    // Sesekali ular mengubah arah
    if (enemy.turnTimer <= 0) {
      const angle = Math.random() * Math.PI * 2;

      enemy.vx = Math.cos(angle) * enemy.speed;
      enemy.vy = Math.sin(angle) * enemy.speed;

      enemy.turnTimer = 1500 + Math.random() * 2500;
    }

    enemy.x += enemy.vx * step;
    enemy.y += enemy.vy * step;

    // Batas kiri dan kanan
    if (enemy.x < 3 || enemy.x > 85) {
      enemy.vx *= -1;
      enemy.x = Math.max(3, Math.min(85, enemy.x));
    }

    // Batas atas dan bawah
    if (enemy.y < 12 || enemy.y > 68) {
      enemy.vy *= -1;
      enemy.y = Math.max(12, Math.min(68, enemy.y));
    }

    enemy.element.style.left = enemy.x + "%";
    enemy.element.style.top = enemy.y + "%";
  });

  // Ular tidak lagi mengurangi nyawa ketika belum dikalahkan
}



function gameLoop(timestamp) {
  if (!running) return;

  const delta = Math.min(timestamp - (lastTime || timestamp), 50);
  lastTime = timestamp;

  updateEnemies(delta);

  if (!boss) {
    const spawnDelay = Math.max(5000 - level * 300,3500);

    if (timestamp - lastSpawn > spawnDelay) {
      createEnemy();
      lastSpawn = timestamp;
    }
  }

  selectTarget();

  animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (running) return;

  score = 0;
  lives = 3;
  level = 1;
  kills = 0;
  enemies = [];
  boss = null;
  bossDefeated = false;

  enemiesBox.innerHTML = "";
  arena.querySelectorAll(".boss").forEach(el => el.remove());

  running = true;
  lastSpawn = performance.now();
  lastTime = 0;

  updateStats();

  message.textContent = "🐍 Type the letter to defeat a snake!";

  startButton.textContent = "RESTART GAME";
  input.disabled = false;
  input.value = "";
  input.focus();

  animationId = requestAnimationFrame(gameLoop);
}

function gameOver() {
  running = false;
  cancelAnimationFrame(animationId);

  message.textContent = `🏆 Game Over! Your score: ${score}`;

  startButton.textContent = "PLAY AGAIN";
  input.disabled = true;
}

startButton.addEventListener("click", startGame);

input.disabled = true;
updateStats();
