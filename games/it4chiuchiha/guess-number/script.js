  const input = document.getElementById("guess");
      const msg = document.getElementById("msg");
      const num = document.getElementById("num");
      const checkbtn = document.getElementById("checkbtn");
      const reset = document.getElementById("reset");

      let secretNum = Math.floor(Math.random() * 100) + 1;

      function checkGuess() {
        const rawGuess = input.value.trim();
        const val = Number(rawGuess);

        if (!rawGuess || !Number.isInteger(val) || val < 1 || val > 100) {
          msg.textContent = !rawGuess
            ? "Please enter a guess between 1 and 100."
            : "Please enter a whole number between 1 and 100.";
          msg.style.color = "red";
          input.focus();
          return;
        }

        if (val === secretNum) {
          msg.textContent = "Correct! You guessed the number!";
          msg.style.color = "green";
          num.textContent = secretNum;
          checkbtn.disabled = true;
        } else if (val > secretNum) {
          msg.textContent = "Too high! Try a lower number.";
          msg.style.color = "orange";
        } else {
          msg.textContent = "Too low! Try a higher number.";
          msg.style.color = "orange";
        }
      }

      function resetGame() {
        secretNum = Math.floor(Math.random() * 100) + 1;
        input.value = "";
        msg.textContent = "Start guessing...";
        msg.style.color = "#e5e5ff";
        num.textContent = "?";
        checkbtn.disabled = false;
      }

      checkbtn.addEventListener("click", checkGuess);
      reset.addEventListener("click", resetGame);
      