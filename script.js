
let score = 0;
let time = 30;
let activeMole = -1;
let gameRunning = false;
let paused = false;
let goldenMole = false;
let moleSpeed = 1300;
let remainingTime = 1300;
let moleDeadline = 0;

let moleTimer, gameTimer;

let bestScore = Number(localStorage.getItem("bestScore")) || 0;

const holes = document.querySelectorAll(".hole");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const message = document.getElementById("message");

document.getElementById("bestScore").innerText = bestScore;

// Show a random mole
function showMole() {
    holes.forEach(hole =>
        hole.classList.remove("active", "golden")
    );

    activeMole = Math.floor(Math.random() * holes.length);
    goldenMole = Math.random() < 0.2;

    holes[activeMole].classList.add("active");

    if (goldenMole) {
        holes[activeMole].classList.add("golden");
    }
}

// Move the mole
function scheduleMole(delay = moleSpeed) {
    clearTimeout(moleTimer);

    remainingTime = delay;
    moleDeadline = Date.now() + delay;

    moleTimer = setTimeout(() => {
        if (!gameRunning) return;

        holes[activeMole].classList.remove("active", "golden");

        moleSpeed = Math.max(700, 1300 - Math.floor(score / 5) * 50);

        showMole();
        scheduleMole();
    }, delay);
}

// Update score and best score
function updateScore() {
    scoreEl.innerText = score;
    scoreEl.classList.remove("updated");
    void scoreEl.offsetWidth;
    scoreEl.classList.add("updated");

    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("bestScore", bestScore);
        document.getElementById("bestScore").innerText = bestScore;
    }
}

// Hit the mole
function hitMole(index) {
    if (!gameRunning || index !== activeMole) return;

    let wasGolden = goldenMole;

    holes[index].classList.add("hit");

    setTimeout(() => {
        holes[index].classList.remove("hit");
    }, 250);

    score += wasGolden ? 2 : 1;
    updateScore();

    message.innerText = wasGolden
        ? "✨ Golden Hit! +2"
        : "Great Hit! +1";

    clearTimeout(moleTimer);

    showMole();
    scheduleMole();
}

// Game timer
function startTimer() {
    clearInterval(gameTimer);

    gameTimer = setInterval(() => {
        time--;
        timeEl.innerText = time;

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
    remainingTime = moleSpeed;
    gameRunning = true;
    paused = false;

    scoreEl.innerText = score;
    timeEl.innerText = time;
    message.innerText = "Catch the moles!";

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
        message.innerText = "Catch the moles!";

        scheduleMole(remainingTime);
        startTimer();
    } else {
        paused = true;
        gameRunning = false;

        clearTimeout(moleTimer);
        clearInterval(gameTimer);

        remainingTime = Math.max(0, moleDeadline - Date.now());

        pauseBtn.innerText = "RESUME";
        message.innerText = "Game Paused!";
    }
}

// End game
function endGame() {
    gameRunning = false;
    paused = false;

    clearTimeout(moleTimer);
    clearInterval(gameTimer);

    holes.forEach(hole =>
        hole.classList.remove("active", "golden", "hit")
    );

    activeMole = -1;
    pauseBtn.disabled = true;

    let result = score >= 25 ? "Amazing! 🏆" :
                 score >= 15 ? "Great Job! 🎉" :
                 score >= 5 ? "Good Try! 💗" :
                 "Try Again! 🌸";

    message.innerText = result + " Score: " + score;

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
