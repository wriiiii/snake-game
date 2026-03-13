const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const finalScoreElement = document.getElementById("final-score");
const overlayElement = document.getElementById("overlay");
const restartButton = document.getElementById("restart");

const gridSize = 20;
const tileCount = canvas.width / gridSize;
const stepInterval = 120;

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
  finalScoreElement.textContent = `Score: ${score}`;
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
    finalScoreElement.textContent = `Score: ${score}`;
    food = spawnFood();
  } else {
    snake.pop();
  }
}

function endGame() {
  gameOver = true;
  finalScoreElement.textContent = `Score: ${score}`;
  overlayElement.classList.remove("hidden");
}

function drawGrid() {
  context.strokeStyle = "rgba(20, 33, 61, 0.08)";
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
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  drawRoundedTile(food.x, food.y, "#e76f51", 3, 8);

  snake.forEach((segment, index) => {
    const color = index === 0 ? "#1d6f66" : "#2a9d8f";
    const radius = index === 0 ? 8 : 6;
    drawRoundedTile(segment.x, segment.y, color, 2, radius);
  });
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
