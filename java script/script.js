// ---------- Get elements from the HTML ----------
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");

const boardDiv = document.getElementById("chessboard");
const statusMessage = document.getElementById("statusMessage");


// ---------- Mobile menu ----------
menuToggle.addEventListener("click", function () {
  navLinks.classList.toggle("open");

  // change the icon between ☰ and ✕
  if (navLinks.classList.contains("open")) {
    menuToggle.textContent = "✕";
  } else {
    menuToggle.textContent = "☰";
  }
});

// close the menu after a link is clicked
const menuLinks = navLinks.querySelectorAll("a");
menuLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.classList.remove("open");
    menuToggle.textContent = "☰";
  });
});


// ---------- Popup ----------
function openModal(title, text) {
  modalTitle.textContent = title;
  modalText.textContent = text;
  modal.hidden = false;
}

function closeModal() {
  modal.hidden = true;
}

document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modalOk").addEventListener("click", closeModal);

// clicking the dark area outside the box also closes it
modal.addEventListener("click", function (event) {
  if (event.target === modal) {
    closeModal();
  }
});


// ---------- Button clicks ----------
document.getElementById("playNowBtn").addEventListener("click", function () {
  openModal("Let's Play!", "Finding an opponent for you... (demo only)");
});

document.getElementById("signupBtn").addEventListener("click", function () {
  openModal("Sign Up", "Account creation is coming soon. Thanks for visiting Knightly!");
});

document.getElementById("loginBtn").addEventListener("click", function () {
  openModal("Log In", "Login is not available in this demo version.");
});

document.getElementById("ctaBtn").addEventListener("click", function () {
  openModal("Welcome!", "Your free account would be created here.");
});



// ---------- Feature cards ----------
const cardLinks = document.querySelectorAll(".card-link");

cardLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault(); // stops the page from jumping to the top (href="#")
    const feature = link.dataset.feature;
    openModal(feature, feature + " will be available soon!");
  });
});



// ---------- Chessboard ----------
// "w" = white, "b" = black. Second letter: R Rook, N Knight, B Bishop, Q Queen, K King, P Pawn
const startPosition = [
  ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"],
  ["bP", "bP", "bP", "bP", "bP", "bP", "bP", "bP"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["wP", "wP", "wP", "wP", "wP", "wP", "wP", "wP"],
  ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"]
];

// symbols to show on the board (the \uFE0E stops phones from turning the pawn into an emoji)
const symbols = {
  R: "♜", N: "♞", B: "♝", Q: "♛", K: "♚", P: "♟\uFE0E"
};

// names used in the status message
const names = {
  R: "Rook", N: "Knight", B: "Bishop", Q: "Queen", K: "King", P: "Pawn"
};

let board = [];          // current position
let selected = null;     // the square that is selected, e.g. {row: 6, col: 4}

// make a fresh copy of the starting position
function resetBoard() {
  board = startPosition.map(function (row) {
    return row.slice();
  });
  selected = null;
  statusMessage.textContent = "Click a piece to begin.";
  drawBoard();
}

// build the 64 squares using two loops
function drawBoard() {
  boardDiv.innerHTML = "";

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement("div");
      square.classList.add("square");

      // alternate light and dark squares
      if ((row + col) % 2 === 0) {
        square.classList.add("light");
      } else {
        square.classList.add("dark");
      }

      // put the piece on the square
      const piece = board[row][col];
      if (piece !== "") {
        square.textContent = symbols[piece[1]];
        if (piece[0] === "w") {
          square.classList.add("white-piece");
        } else {
          square.classList.add("black-piece");
        }
      }

      // highlight the selected square
      if (selected !== null && selected.row === row && selected.col === col) {
        square.classList.add("selected");
      }

      square.addEventListener("click", function () {
        handleSquareClick(row, col);
      });

      boardDiv.appendChild(square);
    }
  }
}

// what happens when a square is clicked
function handleSquareClick(row, col) {
  const piece = board[row][col];

  // nothing selected yet: select a piece
  if (selected === null) {
    if (piece === "") {
      statusMessage.textContent = "That square is empty. Click a piece.";
    } else {
      selected = { row: row, col: col };
      statusMessage.textContent = names[piece[1]] + " selected. Now click a square.";
    }
    drawBoard();
    return;
  }

  // clicked the same square again: unselect
  if (selected.row === row && selected.col === col) {
    selected = null;
    statusMessage.textContent = "Piece unselected.";
    drawBoard();
    return;
  }

  const movingPiece = board[selected.row][selected.col];

  // clicked another piece of the same colour: select that one instead
  if (piece !== "" && piece[0] === movingPiece[0]) {
    selected = { row: row, col: col };
    statusMessage.textContent = names[piece[1]] + " selected. Now click a square.";
    drawBoard();
    return;
  }

  // otherwise move the piece (and capture if the square had an enemy piece)
  if (piece !== "") {
    statusMessage.textContent = names[movingPiece[1]] + " captured a " + names[piece[1]] + "!";
  } else {
    statusMessage.textContent = names[movingPiece[1]] + " moved.";
  }

  board[row][col] = movingPiece;
  board[selected.row][selected.col] = "";
  selected = null;
  drawBoard();
}

document.getElementById("resetBoardBtn").addEventListener("click", resetBoard);

// show the board when the page loads
resetBoard();