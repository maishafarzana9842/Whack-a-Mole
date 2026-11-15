
let score = 0;
let time = 30;
let activeMole = -1;
let gameRunning = false;
let paused = false;
let goldenMole = false;
let moleSpeed = 1300;

let moleTimer, gameTimer;

let bestScore = Number(localStorage.getItem("bestScore")) || 0;

const holes = document.querySelectorAll(".hole");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");

document.getElementById("bestScore").innerText = bestScore;

// Show a random mole
function showMole() {
    holes.forEach(hole => hole.classList.remove("active", "golden"));

    activeMole = Math.floor(Math.random() * holes.length);
    goldenMole = Math.random() < 0.2;

    holes[activeMole].classList.add("active");

    if (goldenMole) {
        holes[activeMole].classList.add("golden");
    }
}

// Move the mole
function scheduleMole() {
    clearTimeout(moleTimer);

    moleTimer = setTimeout(() => {
        if (!gameRunning) return;

        holes[activeMole].classList.remove("active", "golden");

        moleSpeed = Math.max(700, 1300 - Math.floor(score / 5) * 50);

        showMole();
        scheduleMole();
    }, moleSpeed);
}

// Update score and best score
function updateScore() {
    document.getElementById("score").innerText = score;

    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("bestScore", bestScore);
        document.getElementById("bestScore").innerText = bestScore;
    }
}

// Hit the mole
function hitMole(index) {
    if (!gameRunning || index !== activeMole) return;

    score += goldenMole ? 2 : 1;
    updateScore();

    clearTimeout(moleTimer);
    showMole();
    scheduleMole();
}

// Game timer
function startTimer() {
    clearInterval(gameTimer);

    gameTimer = setInterval(() => {
        time--;
        document.getElementById("time").innerText = time;

        if (time <= 0) endGame();
    }, 1000);
}

// Start game
function startGame() {
    clearTimeout(moleTimer);
    clearInterval(gameTimer);

    score = 0;
    time = 30;
    moleSpeed = 1300;
    gameRunning = true;
    paused = false;

    document.getElementById("score").innerText = score;
    document.getElementById("time").innerText = time;
    document.getElementById("message").innerText = "Catch the moles!";

    startBtn.disabled = true;
    startBtn.innerText = "PLAYING...";

    pauseBtn.disabled = false;
    pauseBtn.innerText = "PAUSE";

    showMole();
    scheduleMole();
    startTimer();
}

// Pause and resume
function togglePause() {
    if (paused) {
        paused = false;
        gameRunning = true;

        pauseBtn.innerText = "PAUSE";
        document.getElementById("message").innerText = "Catch the moles!";

        scheduleMole();
        startTimer();
    } else {
        paused = true;
        gameRunning = false;

        clearTimeout(moleTimer);
        clearInterval(gameTimer);

        pauseBtn.innerText = "RESUME";
        document.getElementById("message").innerText = "Game Paused!";
    }
}

// End game
function endGame() {
    gameRunning = false;
    paused = false;

    clearTimeout(moleTimer);
    clearInterval(gameTimer);

    holes.forEach(hole => hole.classList.remove("active", "golden"));

    activeMole = -1;
    pauseBtn.disabled = true;

    document.getElementById("message").innerText =
        "Game Over! Your Score: " + score;

    startBtn.disabled = false;
    startBtn.innerText = "PLAY AGAIN";
}

// Button events
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);

// Mole click events
holes.forEach((hole, index) => {
    hole.addEventListener("click", () => hitMole(index));
});
