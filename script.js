const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const finalScoreElement = document.getElementById("final-score");
const overlayElement = document.getElementById("overlay");
const restartButton = document.getElementById("restart");

const gridSize = 20;
const tileCount = canvas.width / gridSize;
const stepInterval = 120;

const palette = {
  grid: "rgba(109, 89, 122, 0.08)",
  snake: "#58b98a",
  snakeHead: "#2f8f6b",
  food: "#ff8fab",
  stem: "#7bb661",
  glow: "rgba(255, 143, 171, 0.22)",
};

const directionMap = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

let snake;
let direction;
let queuedDirection;
let food;
let score;
let gameOver;
let lastStepTime;

function startGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  queuedDirection = direction;
  food = spawnFood();
  score = 0;
  gameOver = false;
  lastStepTime = 0;
  scoreElement.textContent = score;
  finalScoreElement.textContent = `Magic Apples: ${score}`;
  overlayElement.classList.add("hidden");
  draw();
}

function spawnFood() {
  let position;

  do {
    position = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake?.some((segment) => segment.x === position.x && segment.y === position.y));

  return position;
}

function queueDirection(nextDirection) {
  const isOpposite =
    nextDirection.x === -direction.x && nextDirection.y === -direction.y;

  if (!isOpposite) {
    queuedDirection = nextDirection;
  }
}

function update() {
  if (gameOver) {
    return;
  }

  direction = queuedDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  const hitWall =
    head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
  const hitSelf = snake.some((segment) => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(head);

  const ateFood = head.x === food.x && head.y === food.y;
  if (ateFood) {
    score += 1;
    scoreElement.textContent = score;
    finalScoreElement.textContent = `Magic Apples: ${score}`;
    food = spawnFood();
  } else {
    snake.pop();
  }
}

function endGame() {
  gameOver = true;
  finalScoreElement.textContent = `Magic Apples: ${score}`;
  overlayElement.classList.remove("hidden");
}

function drawGrid() {
  context.strokeStyle = palette.grid;
  context.lineWidth = 1;

  for (let i = 0; i <= tileCount; i += 1) {
    const position = i * gridSize;
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, canvas.height);
    context.stroke();

    context.beginPath();
    context.moveTo(0, position);
    context.lineTo(canvas.width, position);
    context.stroke();
  }
}

function drawRoundedTile(x, y, color, inset = 2, radius = 6) {
  const size = gridSize - inset * 2;
  const left = x * gridSize + inset;
  const top = y * gridSize + inset;

  context.fillStyle = color;
  context.beginPath();
  context.roundRect(left, top, size, size, radius);
  context.fill();

  return { left, top, size };
}

function drawApple(x, y) {
  const centerX = x * gridSize + gridSize / 2;
  const centerY = y * gridSize + gridSize / 2 + 1;

  context.fillStyle = palette.glow;
  context.beginPath();
  context.arc(centerX, centerY, 9, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = palette.food;
  context.beginPath();
  context.arc(centerX - 3, centerY + 1, 5.4, 0, Math.PI * 2);
  context.arc(centerX + 3, centerY + 1, 5.4, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = palette.stem;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(centerX, centerY - 5);
  context.quadraticCurveTo(centerX + 1, centerY - 11, centerX + 5, centerY - 10);
  context.stroke();

  context.fillStyle = "rgba(255,255,255,0.45)";
  context.beginPath();
  context.arc(centerX - 4, centerY - 1, 1.8, 0, Math.PI * 2);
  context.fill();
}

function drawSnakeSegment(segment, index) {
  const isHead = index === 0;
  const color = isHead ? palette.snakeHead : palette.snake;
  const radius = isHead ? 8 : 7;
  const { left, top, size } = drawRoundedTile(segment.x, segment.y, color, 2, radius);

  context.fillStyle = isHead ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.18)";
  context.beginPath();
  context.roundRect(left + 2, top + 2, size - 5, size / 2.7, radius);
  context.fill();

  if (isHead) {
    const eyeY = top + size * 0.38;
    context.fillStyle = "#f8fff9";
    context.beginPath();
    context.arc(left + size * 0.36, eyeY, 1.8, 0, Math.PI * 2);
    context.arc(left + size * 0.64, eyeY, 1.8, 0, Math.PI * 2);
    context.fill();
  }
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawApple(food.x, food.y);
  snake.forEach(drawSnakeSegment);
}

function gameLoop(timestamp) {
  if (!lastStepTime) {
    lastStepTime = timestamp;
  }

  const elapsed = timestamp - lastStepTime;
  if (elapsed >= stepInterval) {
    update();
    draw();
    lastStepTime = timestamp;
  }

  window.requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", (event) => {
  if (event.code === "Space" && gameOver) {
    event.preventDefault();
    startGame();
    return;
  }

  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const nextDirection = directionMap[key];

  if (!nextDirection) {
    return;
  }

  event.preventDefault();
  queueDirection(nextDirection);
});

restartButton.addEventListener("click", startGame);

startGame();
window.requestAnimationFrame(gameLoop);
