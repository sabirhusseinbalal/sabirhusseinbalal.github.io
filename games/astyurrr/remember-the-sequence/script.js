const cells = document.querySelectorAll("td");
const SEQUENCE_LENGTH = 5;
const START_DELAY = 10000;
const STEP_TIME = 3000;
const LIGHT_TIME = 1000;

document.body.style.flexDirection = "column";
const message = document.createElement("h2");
message.style.fontFamily = "Arial, sans-serif";
message.style.fontSize = "20px";
message.style.fontWeight = "bold";
message.textContent = "Get ready in 10 seconds...";
document.body.appendChild(message);

let sequence = [];
let step = 0;
let canClick = false;

function generateSequence() {
  const idx = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, SEQUENCE_LENGTH);
}

function showStep(i) {
  if (i >= sequence.length) {
    canClick = true;
    message.textContent = "Your turn.";
    return;
  }
  const cell = cells[sequence[i]];
  cell.style.backgroundColor = "red";

  setTimeout(() => {
    cell.style.backgroundColor = "white";
    setTimeout(() => showStep(i + 1), STEP_TIME - LIGHT_TIME);
  }, LIGHT_TIME);
}

function setAll(color) {
  cells.forEach((c) => {
    c.style.backgroundColor = color;
    c.style.color = "white";
  });
}

function lose() {
  canClick = false;
  setAll("red");
  //loserrr
  message.textContent = "you lost, refresh to play again";
}

function win() {
  canClick = false;
  setAll("blue");
  //won w'sss in the chattt
  message.textContent = "you won, refresh to play again";
}

cells.forEach((cell, index) => {
  cell.style.cursor = "pointer";
  cell.addEventListener("click", () => {
    if (!canClick) return;

    if (index === sequence[step]) {
      //good
      cell.style.backgroundColor = "blue";
      cell.style.color = "white";
      step++;
      if (step === sequence.length) win();
    } else {
      //(did it bad)
      lose();
    }
  });
});

setTimeout(() => {
  sequence = generateSequence();
  console.log(
    "Sequence:",
    sequence.map((n) => n + 1),
  );
  message.textContent = "watch sequence...";
  showStep(0);
}, START_DELAY);
