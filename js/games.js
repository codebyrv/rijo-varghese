/* =========================
   NUMBER GUESS
========================= */

const guessForm = document.getElementById("guessForm");
const guessInput = document.getElementById("guessInput");
const guessStatus = document.getElementById("guessStatus");
let secretNumber = Math.floor(Math.random() * 100) + 1;
let guessCount = 0;
let guessFinished = false;

guessForm.addEventListener("submit", event => {
    event.preventDefault();

    const guess = Number(guessInput.value);
    if (!Number.isInteger(guess) || guess < 1 || guess > 100) {
        guessStatus.textContent = "Enter a whole number from 1 to 100.";
        return;
    }

    if (guessFinished) {
        guessStatus.textContent = "Start a new number to play again.";
        return;
    }

    guessCount += 1;
    if (guess === secretNumber) {
        guessFinished = true;
        guessStatus.textContent = `You got it in ${guessCount} ${guessCount === 1 ? "guess" : "guesses"}!`;
    } else {
        guessStatus.textContent =
            `${guess < secretNumber ? "Too low" : "Too high"} — ${guessCount} ${guessCount === 1 ? "guess" : "guesses"} so far.`;
    }
});

document.getElementById("guessReset").addEventListener("click", () => {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    guessCount = 0;
    guessFinished = false;
    guessInput.value = "";
    guessStatus.textContent = "I'm thinking of a number...";
    guessInput.focus();
});


/* =========================
   ROCK, PAPER, SCISSORS
========================= */

const rpsStatus = document.getElementById("rpsStatus");
let rpsPlayerScore = 0;
let rpsComputerScore = 0;
const rpsChoices = ["rock", "paper", "scissors"];

document.querySelectorAll(".rps-choice").forEach(button => {
    button.addEventListener("click", () => {
        const playerChoice = button.dataset.choice;
        const computerChoice =
            rpsChoices[Math.floor(Math.random() * rpsChoices.length)];
        let result = "It's a tie!";

        if (playerChoice !== computerChoice) {
            const playerWins =
                (playerChoice === "rock" && computerChoice === "scissors") ||
                (playerChoice === "paper" && computerChoice === "rock") ||
                (playerChoice === "scissors" && computerChoice === "paper");

            if (playerWins) {
                rpsPlayerScore += 1;
                result = "You win this round!";
            } else {
                rpsComputerScore += 1;
                result = "Computer wins this round.";
            }
        }

        rpsStatus.textContent =
            `${button.textContent.trim()} vs ${computerChoice} — ${result} Score: ${rpsPlayerScore}–${rpsComputerScore}`;
    });
});


/* =========================
   MEMORY MATCH
========================= */

const memoryGrid = document.getElementById("memoryGrid");
const memoryStatus = document.getElementById("memoryStatus");
const memorySymbols = ["🎸", "🎧", "💻", "🚀"];
let memoryCards = [];
let revealedCards = [];
let memoryLocked = false;
let memoryMatches = 0;
let memoryTimer;

function setupMemoryGame() {
    window.clearTimeout(memoryTimer);
    memoryGrid.replaceChildren();
    revealedCards = [];
    memoryLocked = false;
    memoryMatches = 0;
    memoryCards = [...memorySymbols, ...memorySymbols];
    for (let index = memoryCards.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [memoryCards[index], memoryCards[swapIndex]] =
            [memoryCards[swapIndex], memoryCards[index]];
    }

    memoryCards.forEach((card, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "memory-card";
        button.textContent = "?";
        button.setAttribute("aria-label", `Card ${index + 1}, hidden`);
        button.dataset.index = String(index);
        button.addEventListener("click", revealMemoryCard);
        memoryGrid.appendChild(button);
    });

    memoryStatus.textContent = "Find the matching pairs.";
}

function revealMemoryCard(event) {
    const button = event.currentTarget;
    const index = Number(button.dataset.index);

    if (memoryLocked || button.disabled || button.classList.contains("is-revealed"))
        return;

    button.textContent = memoryCards[index];
    button.classList.add("is-revealed");
    button.setAttribute("aria-label", `Card ${index + 1}, ${memoryCards[index]}`);
    revealedCards.push({ button, card: memoryCards[index] });

    if (revealedCards.length < 2)
        return;

    const [first, second] = revealedCards;
    if (first.card === second.card) {
        first.button.classList.add("is-matched");
        second.button.classList.add("is-matched");
        first.button.disabled = true;
        second.button.disabled = true;
        memoryMatches += 1;
        revealedCards = [];
        memoryStatus.textContent = memoryMatches === memorySymbols.length
            ? "All pairs found — nicely done!"
            : `${memoryMatches} of ${memorySymbols.length} pairs found.`;
        return;
    }

    memoryLocked = true;
    memoryStatus.textContent = "Not a match — try another pair.";
    memoryTimer = window.setTimeout(() => {
        revealedCards.forEach(({ button: cardButton }) => {
            cardButton.textContent = "?";
            cardButton.classList.remove("is-revealed");
            cardButton.setAttribute(
                "aria-label",
                `Card ${Number(cardButton.dataset.index) + 1}, hidden`
            );
        });
        revealedCards = [];
        memoryLocked = false;
    }, 850);
}

document.getElementById("memoryReset").addEventListener("click", setupMemoryGame);
setupMemoryGame();


/* =========================
   TIC-TAC-TOE
========================= */

const ticGrid = document.getElementById("ticGrid");
const ticStatus = document.getElementById("ticStatus");
const ticWinningLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];
let ticBoard = Array(9).fill("");
let ticCurrentPlayer = "X";
let ticFinished = false;

function setupTicTacToe() {
    ticGrid.replaceChildren();
    ticBoard = Array(9).fill("");
    ticCurrentPlayer = "X";
    ticFinished = false;
    ticStatus.textContent = "X's turn";

    ticBoard.forEach((_, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "tic-cell";
        button.setAttribute("aria-label", `Square ${index + 1}, empty`);
        button.addEventListener("click", () => playTicTacToe(index, button));
        ticGrid.appendChild(button);
    });
}

function playTicTacToe(index, button) {
    if (ticFinished || ticBoard[index])
        return;

    ticBoard[index] = ticCurrentPlayer;
    button.textContent = ticCurrentPlayer;
    button.setAttribute("aria-label", `Square ${index + 1}, ${ticCurrentPlayer}`);

    const winningLine = ticWinningLines.find(line =>
        line.every(cell => ticBoard[cell] === ticCurrentPlayer)
    );

    if (winningLine) {
        ticFinished = true;
        winningLine.forEach(cell => ticGrid.children[cell].classList.add("is-winning"));
        ticStatus.textContent = `${ticCurrentPlayer} wins!`;
        return;
    }

    if (ticBoard.every(Boolean)) {
        ticFinished = true;
        ticStatus.textContent = "It's a draw!";
        return;
    }

    ticCurrentPlayer = ticCurrentPlayer === "X" ? "O" : "X";
    ticStatus.textContent = `${ticCurrentPlayer}'s turn`;
}

document.getElementById("ticReset").addEventListener("click", setupTicTacToe);
setupTicTacToe();


/* =========================
   REACTION TIME
========================= */

const reactionButton = document.getElementById("reactionButton");
const reactionStatus = document.getElementById("reactionStatus");
let reactionState = "idle";
let reactionTimeout;
let reactionStartedAt = 0;

reactionButton.addEventListener("click", () => {
    if (reactionState === "waiting") {
        window.clearTimeout(reactionTimeout);
        reactionState = "idle";
        reactionButton.classList.remove("is-waiting");
        reactionButton.textContent = "Start again";
        reactionStatus.textContent = "Too soon! Start again and wait for green.";
        return;
    }

    if (reactionState === "ready") {
        const reactionTime = Math.round(performance.now() - reactionStartedAt);
        reactionState = "idle";
        reactionButton.classList.remove("is-ready");
        reactionButton.textContent = "Try again";
        reactionStatus.textContent = `Your reaction time: ${reactionTime} ms.`;
        return;
    }

    reactionState = "waiting";
    reactionButton.classList.remove("is-ready");
    reactionButton.classList.add("is-waiting");
    reactionButton.textContent = "Wait for green...";
    reactionStatus.textContent = "Not yet — wait for the signal.";
    reactionTimeout = window.setTimeout(() => {
        reactionState = "ready";
        reactionStartedAt = performance.now();
        reactionButton.classList.remove("is-waiting");
        reactionButton.classList.add("is-ready");
        reactionButton.textContent = "CLICK!";
        reactionStatus.textContent = "Go!";
    }, 1200 + Math.random() * 1800);
});


/* =========================
   WORD SCRAMBLE
========================= */

const scrambleWords = ["python", "browser", "function", "keyboard", "website", "developer"];
const scrambleDisplay = document.getElementById("scrambleWord");
const scrambleForm = document.getElementById("scrambleForm");
const scrambleInput = document.getElementById("scrambleInput");
const scrambleStatus = document.getElementById("scrambleStatus");
let scrambleAnswer = "";
let scrambleSolved = false;

function setupScramble() {
    scrambleAnswer = scrambleWords[Math.floor(Math.random() * scrambleWords.length)];
    let letters = scrambleAnswer.split("");

    for (let index = letters.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [letters[index], letters[swapIndex]] = [letters[swapIndex], letters[index]];
    }

    if (letters.join("") === scrambleAnswer) {
        letters.push(letters.shift());
    }

    scrambleDisplay.textContent = letters.join("  ").toUpperCase();
    scrambleInput.value = "";
    scrambleInput.disabled = false;
    scrambleSolved = false;
    scrambleStatus.textContent = "Unscramble the letters.";
}

scrambleForm.addEventListener("submit", event => {
    event.preventDefault();
    if (scrambleSolved)
        return;

    if (scrambleInput.value.trim().toLowerCase() === scrambleAnswer) {
        scrambleSolved = true;
        scrambleInput.disabled = true;
        scrambleStatus.textContent = "That's it! Nice work.";
    } else {
        scrambleStatus.textContent = "Not quite — give it another try.";
    }
});

document.getElementById("scrambleReset").addEventListener("click", setupScramble);
setupScramble();


/* =========================
   HANGMAN
========================= */

const hangmanWords = ["coding", "design", "python", "website", "guitar", "backend"];
const hangmanDisplay = document.getElementById("hangmanWord");
const letterGrid = document.getElementById("letterGrid");
const hangmanStatus = document.getElementById("hangmanStatus");
let hangmanAnswer = "";
let hangmanGuesses = new Set();
let hangmanWrong = 0;
let hangmanFinished = false;

function setupHangman() {
    hangmanAnswer = hangmanWords[Math.floor(Math.random() * hangmanWords.length)];
    hangmanGuesses = new Set();
    hangmanWrong = 0;
    hangmanFinished = false;
    letterGrid.replaceChildren();

    for (let code = 65; code <= 90; code += 1) {
        const letter = String.fromCharCode(code).toLowerCase();
        const button = document.createElement("button");
        button.type = "button";
        button.className = "letter-button";
        button.textContent = letter.toUpperCase();
        button.setAttribute("aria-label", `Guess ${letter}`);
        button.addEventListener("click", () => guessHangmanLetter(letter, button));
        letterGrid.appendChild(button);
    }

    updateHangman();
    hangmanStatus.textContent = "Choose a letter to begin.";
}

function updateHangman() {
    hangmanDisplay.textContent = hangmanAnswer
        .split("")
        .map(letter => hangmanGuesses.has(letter) ? letter.toUpperCase() : "_")
        .join(" ");
}

function guessHangmanLetter(letter, button) {
    if (hangmanFinished)
        return;

    button.disabled = true;
    hangmanGuesses.add(letter);

    if (!hangmanAnswer.includes(letter))
        hangmanWrong += 1;

    updateHangman();

    if ([...hangmanAnswer].every(answerLetter => hangmanGuesses.has(answerLetter))) {
        hangmanFinished = true;
        hangmanStatus.textContent = `You got it! The word was ${hangmanAnswer.toUpperCase()}.`;
    } else if (hangmanWrong >= 6) {
        hangmanFinished = true;
        hangmanDisplay.textContent = hangmanAnswer.toUpperCase().split("").join(" ");
        hangmanStatus.textContent = `Out of guesses — the word was ${hangmanAnswer.toUpperCase()}.`;
    } else if (hangmanAnswer.includes(letter)) {
        hangmanStatus.textContent = `${6 - hangmanWrong} misses remaining. Good guess!`;
    } else {
        hangmanStatus.textContent = `${6 - hangmanWrong} misses remaining. Try another letter.`;
    }
}

document.getElementById("hangmanReset").addEventListener("click", setupHangman);
setupHangman();


/* =========================
   SIMON SAYS
========================= */

const simonPads = [...document.querySelectorAll(".simon-pad")];
const simonStatus = document.getElementById("simonStatus");
const simonStart = document.getElementById("simonStart");
let simonSequence = [];
let simonPosition = 0;
let simonActive = false;
let simonTimers = [];

function clearSimonTimers() {
    simonTimers.forEach(timer => window.clearTimeout(timer));
    simonTimers = [];
}

function showSimonSequence(index) {
    if (index >= simonSequence.length) {
        simonActive = true;
        simonPosition = 0;
        simonStatus.textContent = `Your turn — level ${simonSequence.length}.`;
        return;
    }

    const pad = simonPads[simonSequence[index]];
    simonTimers.push(window.setTimeout(() => {
        pad.classList.add("is-lit");
        simonTimers.push(window.setTimeout(() => {
            pad.classList.remove("is-lit");
            simonTimers.push(window.setTimeout(
                () => showSimonSequence(index + 1),
                180
            ));
        }, 380));
    }, 350));
}

function startSimon() {
    clearSimonTimers();
    simonPads.forEach(pad => pad.classList.remove("is-lit"));
    simonSequence = [];
    simonPosition = 0;
    simonActive = false;
    simonStart.textContent = "Restart game";
    nextSimonRound();
}

function nextSimonRound() {
    simonActive = false;
    simonSequence.push(Math.floor(Math.random() * simonPads.length));
    simonStatus.textContent = `Watch the sequence — level ${simonSequence.length}.`;
    showSimonSequence(0);
}

simonPads.forEach((pad, index) => {
    pad.addEventListener("click", () => {
        if (!simonActive)
            return;

        pad.classList.add("is-lit");
        window.setTimeout(() => pad.classList.remove("is-lit"), 160);

        if (index !== simonSequence[simonPosition]) {
            simonActive = false;
            simonStatus.textContent = `Sequence missed. You reached level ${simonSequence.length}.`;
            simonStart.textContent = "Play again";
            return;
        }

        simonPosition += 1;
        if (simonPosition === simonSequence.length) {
            simonActive = false;
            simonStatus.textContent = "Correct! Get ready for the next level...";
            simonTimers.push(window.setTimeout(nextSimonRound, 700));
        }
    });
});

simonStart.addEventListener("click", startSimon);


/* =========================
   MATH SPRINT
========================= */

const mathQuestion = document.getElementById("mathQuestion");
const mathForm = document.getElementById("mathForm");
const mathInput = document.getElementById("mathInput");
const mathSubmit = document.getElementById("mathSubmit");
const mathStatus = document.getElementById("mathStatus");
const mathStart = document.getElementById("mathStart");
let mathAnswer = 0;
let mathScore = 0;
let mathDeadline = 0;
let mathTimer;
let mathActive = false;

function nextMathQuestion() {
    const first = Math.floor(Math.random() * 20) + 1;
    const second = Math.floor(Math.random() * 20) + 1;
    const operation = Math.floor(Math.random() * 3);

    if (operation === 0) {
        mathAnswer = first + second;
        mathQuestion.textContent = `${first} + ${second} = ?`;
    } else if (operation === 1) {
        const larger = Math.max(first, second);
        const smaller = Math.min(first, second);
        mathAnswer = larger - smaller;
        mathQuestion.textContent = `${larger} − ${smaller} = ?`;
    } else {
        mathAnswer = first * second;
        mathQuestion.textContent = `${first} × ${second} = ?`;
    }

    mathInput.value = "";
}

function finishMathSprint() {
    mathActive = false;
    window.clearInterval(mathTimer);
    mathInput.disabled = true;
    mathSubmit.disabled = true;
    mathQuestion.textContent = "Time's up!";
    mathStatus.textContent = `Final score: ${mathScore}.`;
    mathStart.textContent = "Play again";
}

mathStart.addEventListener("click", () => {
    window.clearInterval(mathTimer);
    mathActive = true;
    mathScore = 0;
    mathDeadline = performance.now() + 20000;
    mathInput.disabled = false;
    mathSubmit.disabled = false;
    mathStart.textContent = "Restart sprint";
    mathStatus.textContent = "Score: 0 · 20 seconds";
    nextMathQuestion();
    mathInput.focus();

    mathTimer = window.setInterval(() => {
        const seconds = Math.max(0, Math.ceil((mathDeadline - performance.now()) / 1000));
        mathStatus.textContent = `Score: ${mathScore} · ${seconds} seconds`;
        if (seconds === 0)
            finishMathSprint();
    }, 100);
});

mathForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!mathActive)
        return;

    if (Number(mathInput.value) === mathAnswer) {
        mathScore += 1;
        mathStatus.textContent = `Correct! Score: ${mathScore}`;
    } else {
        mathStatus.textContent = `Not quite — score: ${mathScore}`;
    }

    nextMathQuestion();
    mathInput.focus();
});


/* =========================
   COLOR MATCH
========================= */

const colorNames = ["red", "blue", "green", "purple"];
const colorValues = {
    red: "#cf463d",
    blue: "#1769aa",
    green: "#24784b",
    purple: "#8a48a6"
};
const colorPrompt = document.getElementById("colorPrompt");
const colorStatus = document.getElementById("colorStatus");
const colorStart = document.getElementById("colorStart");
const colorChoices = [...document.querySelectorAll(".color-choice")];
let colorAnswer = "";
let colorScore = 0;
let colorDeadline = 0;
let colorTimer;
let colorActive = false;

function nextColorPrompt() {
    const word = colorNames[Math.floor(Math.random() * colorNames.length)];
    colorAnswer = colorNames[Math.floor(Math.random() * colorNames.length)];
    colorPrompt.textContent = word.toUpperCase();
    colorPrompt.style.color = colorValues[colorAnswer];
}

function finishColorMatch() {
    colorActive = false;
    window.clearInterval(colorTimer);
    colorChoices.forEach(button => { button.disabled = true; });
    colorPrompt.textContent = "Time's up!";
    colorPrompt.style.color = "";
    colorStatus.textContent = `Final score: ${colorScore}.`;
    colorStart.textContent = "Play again";
}

colorStart.addEventListener("click", () => {
    window.clearInterval(colorTimer);
    colorActive = true;
    colorScore = 0;
    colorDeadline = performance.now() + 20000;
    colorChoices.forEach(button => { button.disabled = false; });
    colorStart.textContent = "Restart color match";
    colorStatus.textContent = "Score: 0 · 20 seconds";
    nextColorPrompt();

    colorTimer = window.setInterval(() => {
        const seconds = Math.max(0, Math.ceil((colorDeadline - performance.now()) / 1000));
        colorStatus.textContent = `Score: ${colorScore} · ${seconds} seconds`;
        if (seconds === 0)
            finishColorMatch();
    }, 100);
});

colorChoices.forEach(button => {
    button.addEventListener("click", () => {
        if (!colorActive)
            return;

        if (button.dataset.color === colorAnswer)
            colorScore += 1;

        colorStatus.textContent = `Score: ${colorScore}`;
        nextColorPrompt();
    });
});
