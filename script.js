const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const menuScreen = document.getElementById("menuScreen");
const instructionsScreen = document.getElementById("instructionsScreen");
const gameScreen = document.getElementById("gameScreen");
const winScreen = document.getElementById("winScreen");
const loseScreen = document.getElementById("loseScreen");
const leaderboardScreen = document.getElementById("leaderboardScreen");

const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const levelEl = document.getElementById("level");
const livesEl = document.getElementById("lives");

const winScoreEl = document.getElementById("winScore");
const winTimeEl = document.getElementById("winTime");
const loseScoreEl = document.getElementById("loseScore");
const loseTimeEl = document.getElementById("loseTime");
const bestScoreText = document.getElementById("bestScoreText");

const difficultyButtons = document.querySelectorAll(".difficulty");
const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const backBtn = document.getElementById("backBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const endBtn = document.getElementById("endBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const retryBtn = document.getElementById("retryBtn");

let selectedDifficulty = "easy";

let gameRunning = false;
let paused = false;
let animationId = null;
let timerInterval = null;

let score = 0;
let seconds = 0;
let level = 1;
let maxLevels = 3;
let lives = 3;

let rightDown = false;
let leftDown = false;

let ball = {};
let paddle = {};
let bricks = [];

let brickRowCount = 4;
let brickColumnCount = 8;
let brickWidth = 80;
let brickHeight = 26;
let brickPadding = 10;
let brickOffsetTop = 70;
let brickOffsetLeft = 18;

const settings = {
    easy:   { speed: 2.5, lives: 4, rows: 4, cols: 8 },
    medium: { speed: 3.5, lives: 3, rows: 5, cols: 9 },
    hard:   { speed: 4.5, lives: 2, rows: 6, cols: 10 }
};

const batarangImg = new Image();
batarangImg.src = "batarang.png";

const gothamImg = new Image();
gothamImg.src = "gotham.jpg";

function showScreen(screen) {
    menuScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    winScreen.classList.add("hidden");
    loseScreen.classList.add("hidden");
    leaderboardScreen.classList.add("hidden");

    screen.classList.remove("hidden");
}

function formatTime(totalSeconds) {
    let min = Math.floor(totalSeconds / 60);
    let sec = totalSeconds % 60;
    return String(min).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
}

function updateHud() {
    scoreEl.textContent = score;
    timeEl.textContent = formatTime(seconds);
    levelEl.textContent = level;
    livesEl.textContent = lives;
}

function loadBestScore() {
    const key = "gotham_bricks_best_" + selectedDifficulty;
    const value = localStorage.getItem(key);
    bestScoreText.textContent = value ? value : "Ni še rezultata";
}

function saveBestScore() {
    const key = "gotham_bricks_best_" + selectedDifficulty;
    const oldValue = localStorage.getItem(key);

    if (!oldValue) {
        localStorage.setItem(key, score + " točk / " + formatTime(seconds));
    } else {
        let oldPoints = parseInt(oldValue);
        if (score > oldPoints) {
            localStorage.setItem(key, score + " točk / " + formatTime(seconds));
        }
    }

    loadBestScore();
}

function resetBallAndPaddle() {
    let speed = settings[selectedDifficulty].speed + (level - 1) * 0.4;

    ball = {
        x: canvas.width / 2,
        y: canvas.height - 75,
        radius: 35,
        dx: speed,
        dy: -speed,
        angle: 0
    };

    paddle = {
        width: 150,
        height: 18,
        x: canvas.width / 2 - 75,
        y: canvas.height - 30,
        speed: 8
    };
}

function createBricks() {
    bricks = [];

    brickRowCount = settings[selectedDifficulty].rows + (level - 1);
    brickColumnCount = settings[selectedDifficulty].cols;

    brickWidth =
        (canvas.width - 2 * brickOffsetLeft - (brickColumnCount - 1) * brickPadding) /
        brickColumnCount;

    for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];

        for (let r = 0; r < brickRowCount; r++) {
            let rand = Math.random();
            let hits = 1;
            let type = "normal";

            if (rand > 0.88) {
                type = "batSignal";
                hits = 1;
            } else if (rand > 0.65) {
                type = "riddler";
                hits = 2;
            } else if (rand > 0.50) {
                type = "gotham";
                hits = 1;
            }

            bricks[c][r] = {
                x: 0,
                y: 0,
                status: 1,
                hits: hits,
                type: type
            };
        }
    }
}

function drawBackground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    var grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#04080f");
    grad.addColorStop(0.6, "#050d1a");
    grad.addColorStop(1, "#0a0a08");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(250, 204, 21, 0.12)";
    var lights = [
        [60,320,4,6],[80,340,3,5],[100,310,4,7],[130,330,3,5],[160,350,4,6],
        [200,320,3,5],[240,335,4,6],[280,315,3,5],[320,340,4,7],[360,325,3,5],
        [400,345,4,6],[440,320,3,5],[480,335,4,6],[520,350,3,5],[560,325,4,7],
        [600,340,3,5],[640,315,4,6],[680,330,3,5],[720,345,4,7],[750,320,3,5],
        [70,370,3,5],[150,380,4,6],[230,365,3,5],[310,375,4,6],[390,360,3,5],
        [470,370,4,6],[550,365,3,5],[630,375,4,6],[710,360,3,5],[770,370,4,6]
    ];
    lights.forEach(function(l) { ctx.fillRect(l[0], l[1], l[2], l[3]); });

    ctx.fillStyle = "rgba(255,255,255,0.03)";
    ctx.fillRect(0, canvas.height - 40, canvas.width, 40);
}

function drawBall() {
    ball.angle += 0.12;

    if (batarangImg.complete && batarangImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(ball.x, ball.y);
        ctx.rotate(ball.angle);

        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 8;

        ctx.drawImage(
            batarangImg,
            -ball.radius,
            -ball.radius,
            ball.radius * 2,
            ball.radius * 2
        );

        ctx.shadowBlur = 0;
        ctx.restore();
    } else {
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.closePath();
    }
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.fillStyle = "#030712";
    ctx.fill();

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.closePath();

    ctx.fillStyle = "#facc15";
    ctx.fillRect(paddle.x + paddle.width / 2 - 18, paddle.y + 5, 36, 5);

    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(paddle.x + 22, paddle.y + paddle.height, 8, 0, Math.PI * 2);
    ctx.arc(paddle.x + paddle.width - 22, paddle.y + paddle.height, 8, 0, Math.PI * 2);
    ctx.fill();
}

function drawBrickIcon(x, y, w, h, type) {

    if (type === "batSignal") {
        if (batarangImg.complete && batarangImg.naturalWidth > 0) {
            var pad = 3;
            var maxH = h - pad * 2;
            var maxW = w - pad * 2;
            var ratio = batarangImg.naturalWidth / batarangImg.naturalHeight;
            var drawH = maxH;
            var drawW = drawH * ratio;
            if (drawW > maxW) { drawW = maxW; drawH = drawW / ratio; }
            var drawX = x + (w - drawW) / 2;
            var drawY = y + (h - drawH) / 2;
            ctx.drawImage(batarangImg, drawX, drawY, drawW, drawH);
        }
    }

    if (type === "riddler") {
        ctx.fillStyle = "#86efac";
        ctx.font = "bold " + Math.floor(h * 0.75) + "px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", x + w / 2, y + h / 2);
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
    }
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            let b = bricks[c][r];

            if (b.status === 1) {
                let brickX = brickOffsetLeft + c * (brickWidth + brickPadding);
                let brickY = brickOffsetTop + r * (brickHeight + brickPadding);

                b.x = brickX;
                b.y = brickY;

                if (b.type === "batSignal") {
                    ctx.fillStyle = "#facc15";
                } else if (b.type === "riddler") {
                    ctx.fillStyle = "#14532d";
                } else if (b.type === "gotham") {
                    ctx.fillStyle = "#374151";
                } else {
                    ctx.fillStyle = "#111827";
                }

                ctx.beginPath();
                ctx.rect(brickX, brickY, brickWidth, brickHeight);
                ctx.fill();

                ctx.strokeStyle = b.type === "batSignal" ? "#fde68a" : (b.type === "riddler" ? "#4ade80" : "#4b5563");
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.closePath();

                drawBrickIcon(brickX, brickY, brickWidth, brickHeight, b.type);
            }
        }
    }
}

function movePaddle() {
    if (rightDown) {
        paddle.x += paddle.speed;
        if (paddle.x + paddle.width > canvas.width) {
            paddle.x = canvas.width - paddle.width;
        }
    }

    if (leftDown) {
        paddle.x -= paddle.speed;
        if (paddle.x < 0) {
            paddle.x = 0;
        }
    }
}

function applyBonus() {
    let effect = Math.floor(Math.random() * 3);

    if (effect === 0) {
        score += 10;
    } else if (effect === 1) {
        paddle.width = Math.min(paddle.width + 20, 210);
    } else {
        lives++;
    }
}

function collisionDetection() {
    let remaining = 0;

    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            let b = bricks[c][r];

            if (b.status === 1) {
                remaining++;

                if (
                    ball.x + ball.radius > b.x &&
                    ball.x - ball.radius < b.x + brickWidth &&
                    ball.y + ball.radius > b.y &&
                    ball.y - ball.radius < b.y + brickHeight
                ) {
                    let overlapLeft = ball.x + ball.radius - b.x;
                    let overlapRight = b.x + brickWidth - (ball.x - ball.radius);
                    let overlapTop = ball.y + ball.radius - b.y;
                    let overlapBottom = b.y + brickHeight - (ball.y - ball.radius);

                    let minOverlapX = Math.min(overlapLeft, overlapRight);
                    let minOverlapY = Math.min(overlapTop, overlapBottom);

                    if (minOverlapX < minOverlapY) {
                        ball.dx = -ball.dx;
                    } else {
                        ball.dy = -ball.dy;
                    }

                    b.hits--;

                    if (b.hits <= 0) {
                        b.status = 0;

                        if (b.type === "batSignal") {
                            score += 5;
                            applyBonus();
                        } else if (b.type === "riddler") {
                            score += 3;
                        } else {
                            score += 1;
                        }
                    }

                    updateHud();
                    return;
                }
            }
        }
    }

    if (remaining === 0) {
        nextLevel();
    }
}

function moveBall() {
    let nextX = ball.x + ball.dx;
    let nextY = ball.y + ball.dy;

    if (nextX + ball.radius > canvas.width) {
        ball.x = canvas.width - ball.radius;
        ball.dx = -ball.dx;
    } else if (nextX - ball.radius < 0) {
        ball.x = ball.radius;
        ball.dx = -ball.dx;
    } else {
        ball.x = nextX;
    }

    if (nextY - ball.radius < 0) {
        ball.y = ball.radius;
        ball.dy = -ball.dy;
    } else {
        ball.y = nextY;
    }

    if (
        ball.y + ball.radius >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height &&
        ball.x + ball.radius >= paddle.x &&
        ball.x - ball.radius <= paddle.x + paddle.width &&
        ball.dy > 0
    ) {
        ball.y = paddle.y - ball.radius;

        let hitPoint =
            (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);

        if (hitPoint < -1) hitPoint = -1;
        if (hitPoint > 1) hitPoint = 1;

        let speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
        let angle = hitPoint * (Math.PI / 3);

        ball.dx = speed * Math.sin(angle);
        ball.dy = -speed * Math.cos(angle);
    }

    if (ball.y - ball.radius > canvas.height) {
        lives--;
        updateHud();

        if (lives <= 0) {
            loseGame();
        } else {
            resetBallAndPaddle();
        }
    }
}

function nextLevel() {
    if (level >= maxLevels) {
        winGame();
        return;
    }

    level++;
    resetBallAndPaddle();
    createBricks();
    updateHud();
}

function drawPauseText() {
    if (!paused) return;

    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 48px Arial";
    ctx.fillText("PAVZA", canvas.width / 2 - 82, canvas.height / 2);

    ctx.font = "18px Arial";
    ctx.fillText("Pritisni P ali NADALJUJ", canvas.width / 2 - 105, canvas.height / 2 + 35);
}

function update() {
    if (!gameRunning) return;

    drawBackground();
    drawBricks();
    drawBall();
    drawPaddle();

    if (!paused) {
        movePaddle();
        collisionDetection();
        moveBall();
    } else {
        drawPauseText();
    }

    animationId = requestAnimationFrame(update);
}

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(function () {
        if (gameRunning && !paused) {
            seconds++;
            updateHud();
        }
    }, 1000);
}

function startGame() {
    cancelAnimationFrame(animationId);
    clearInterval(timerInterval);

    score = 0;
    seconds = 0;
    level = 1;
    lives = settings[selectedDifficulty].lives;
    paused = false;
    gameRunning = true;

    resetBallAndPaddle();
    createBricks();
    updateHud();
    showScreen(gameScreen);
    startTimer();
    update();
}

function pauseGame() {
    if (!gameRunning) return;
    paused = true;
}

function resumeGame() {
    if (!gameRunning) return;
    paused = false;
}

function endGame() {
    gameRunning = false;
    paused = false;

    cancelAnimationFrame(animationId);
    clearInterval(timerInterval);

    showScreen(menuScreen);
    loadBestScore();
}

function winGame() {
    gameRunning = false;
    paused = false;

    cancelAnimationFrame(animationId);
    clearInterval(timerInterval);

    saveBestScore();

    winScoreEl.textContent = score;
    winTimeEl.textContent = formatTime(seconds);

    showScreen(winScreen);
}

function loseGame() {
    gameRunning = false;
    paused = false;

    cancelAnimationFrame(animationId);
    clearInterval(timerInterval);

    loseScoreEl.textContent = score;
    loseTimeEl.textContent = formatTime(seconds);

    showScreen(loseScreen);
}

difficultyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
        difficultyButtons.forEach(function (b) {
            b.classList.remove("active");
        });

        btn.classList.add("active");
        selectedDifficulty = btn.dataset.diff;
        loadBestScore();
    });
});

startBtn.addEventListener("click", startGame);

instructionsBtn.addEventListener("click", function () {
    showScreen(instructionsScreen);
});

backBtn.addEventListener("click", function () {
    showScreen(menuScreen);
});

pauseBtn.addEventListener("click", pauseGame);
resumeBtn.addEventListener("click", resumeGame);
endBtn.addEventListener("click", endGame);

playAgainBtn.addEventListener("click", startGame);
retryBtn.addEventListener("click", startGame);

document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") rightDown = true;
    if (e.key === "ArrowLeft") leftDown = true;

    if (e.key === "p" || e.key === "P") {
        if (paused) {
            resumeGame();
        } else {
            pauseGame();
        }
    }
});

document.addEventListener("keyup", function (e) {
    if (e.key === "ArrowRight") rightDown = false;
    if (e.key === "ArrowLeft") leftDown = false;
});

function getLeaderboard() {
    try { return JSON.parse(localStorage.getItem("batmanBricksLeaderboard") || "[]"); }
    catch(e) { return []; }
}

function saveToLeaderboard(name) {
    var arr = getLeaderboard();
    arr.push({ name: name || "Anon", score: score, time: formatTime(seconds), diff: selectedDifficulty });
    arr.sort(function(a, b) { return b.score - a.score; });
    localStorage.setItem("batmanBricksLeaderboard", JSON.stringify(arr.slice(0, 10)));
}

function showLeaderboard() {
    var arr = getLeaderboard();
    var html = "<table><tr><th>#</th><th>Ime</th><th>Točke</th><th>Čas</th><th>Težavnost</th></tr>";
    if (arr.length === 0) {
        html += "<tr><td colspan='5' style='text-align:center;padding:16px;color:#9ca3af'>Ni še rezultatov</td></tr>";
    } else {
        for (var i = 0; i < arr.length; i++) {
            html += "<tr><td>" + (i+1) + "</td><td>" + arr[i].name + "</td><td>" + arr[i].score + "</td><td>" + arr[i].time + "</td><td>" + arr[i].diff + "</td></tr>";
        }
    }
    html += "</table>";
    document.getElementById("leaderboardTable").innerHTML = html;
    showScreen(leaderboardScreen);
}

function onMouseMove(evt) {
    var rect = canvas.getBoundingClientRect();
    var scaleX = canvas.width / rect.width;
    var mx = (evt.clientX - rect.left) * scaleX;
    paddle.x = mx - paddle.width / 2;
    if (paddle.x < 0) paddle.x = 0;
    if (paddle.x + paddle.width > canvas.width) paddle.x = canvas.width - paddle.width;
}

document.getElementById("saveWinScoreBtn").addEventListener("click", function() {
    var name = document.getElementById("winNameInput").value.trim();
    saveToLeaderboard(name);
    showLeaderboard();
});

document.getElementById("saveLoseScoreBtn").addEventListener("click", function() {
    var name = document.getElementById("loseNameInput").value.trim();
    saveToLeaderboard(name);
    showLeaderboard();
});

document.getElementById("leaderboardBtn").addEventListener("click", showLeaderboard);
document.getElementById("lbBackBtn").addEventListener("click", function() { showScreen(menuScreen); });

loadBestScore();
showScreen(menuScreen);