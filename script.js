const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const restartBtn = document.getElementById("restart");
const startBtn = document.getElementById("start");
const hud = document.getElementById("hud");

let ballRadius = 10;
let paddleHeight = 12;
let paddleWidth = 85;

let brickRowCount = 5;
let brickColumnCount = 6;
let brickWidth = 60;
let brickHeight = 20;
let brickPadding = 8;
let brickOffsetTop = 40;
let brickOffsetLeft = 25;

let rightPressed = false;
let leftPressed = false;

let score, lives, x, y, dx, dy, paddleX, bricks, gameOver, running;

function init() {
    score = 0;
    lives = 3;
    x = canvas.width / 2;
    y = canvas.height - 30;
    dx = 3;
    dy = -3;
    paddleX = (canvas.width - paddleWidth) / 2;
    gameOver = false;
    running = false;

    bricks = [];
    for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
            bricks[c][r] = { x: 0, y: 0, status: 1 };
        }
    }
    scoreEl.textContent = score;
    livesEl.textContent = lives;
    restartBtn.style.display = "none";
}
init();

document.addEventListener("keydown", e => {
    if (e.key === "Right" || e.key === "ArrowRight") rightPressed = true;
    else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = true;
});
document.addEventListener("keyup", e => {
    if (e.key === "Right" || e.key === "ArrowRight") rightPressed = false;
    else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = false;
});

startBtn.addEventListener("click", () => {
    startBtn.style.display = "none";
    hud.style.display = "flex";
    canvas.style.display = "block";
    running = true;
    draw();
});

restartBtn.addEventListener("click", () => {
    init();
    hud.style.display = "flex";
    running = true;
    draw();
});

function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#00e5ff";
    ctx.fill();
    ctx.closePath();
}
function drawPaddle() {
    ctx.beginPath();
    ctx.roundRect(paddleX, canvas.height - paddleHeight,
        paddleWidth, paddleHeight, 6);
    ctx.fillStyle = "#ff4081";
    ctx.fill();
    ctx.closePath();
}
function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status === 1) {
                const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
                const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
                bricks[c][r].x = brickX;
                bricks[c][r].y = brickY;
                ctx.beginPath();
                ctx.roundRect(brickX, brickY, brickWidth, brickHeight, 4);
                ctx.fillStyle = `hsl(${(r * 60 + c * 15) % 360},80%,50%)`;
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}
function collisionDetection() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const b = bricks[c][r];
            if (b.status === 1) {
                if (x > b.x && x < b.x + brickWidth &&
                    y > b.y && y < b.y + brickHeight) {
                    dy = -dy;
                    b.status = 0;
                    score++;
                    scoreEl.textContent = score;
                    if (score === brickRowCount * brickColumnCount) {
                        endGame("🎉 YOU WIN!");
                    }
                }
            }
        }
    }
}
function endGame(msg) {
    gameOver = true;
    running = false;
    ctx.fillStyle = "#fff";
    ctx.font = "24px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(msg, canvas.width / 2, canvas.height / 2);
    restartBtn.style.display = "inline-block";
}

function draw() {
    if (!running) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBricks();
    drawBall();
    drawPaddle();
    collisionDetection();

    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) dx = -dx;
    if (y + dy < ballRadius) dy = -dy;
    else if (y + dy > canvas.height - ballRadius) {
        if (x > paddleX && x < paddleX + paddleWidth) {
            dy = -dy;
        } else {
            lives--;
            livesEl.textContent = lives;
            if (!lives) {
                endGame("💀 GAME OVER");
                return;
            } else {
                x = canvas.width / 2;
                y = canvas.height - 30;
                dx = 3; dy = -3;
                paddleX = (canvas.width - paddleWidth) / 2;
            }
        }
    }

    if (rightPressed && paddleX < canvas.width - paddleWidth) paddleX += 6;
    else if (leftPressed && paddleX > 0) paddleX -= 6;

    x += dx;
    y += dy;
    requestAnimationFrame(draw);
}
