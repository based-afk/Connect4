"use strict";
const ROWS = 6;
const COLS = 7;
let board = [];
let currentPlayer = "red";
let gameOver = false;
const boardEl = document.getElementById("board");
const colSelectorsEl = document.getElementById("column-selectors");
const currentPlayerEl = document.getElementById("current-player");
const discIndicatorEl = document.getElementById("disc-indicator");
const sidePanel = document.getElementById("side-panel");
const messageText = document.getElementById("message-text");
const btnRestart = document.getElementById("btn-restart");
const btnPlayAgain = document.getElementById("btn-play-again");
/**
 * Resets the entire game state and re-renders the board.
 * Called on page load and when the restart / play-again buttons are clicked.
 */
function init() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    currentPlayer = "red";
    gameOver = false;
    renderBoard();
    renderColumnSelectors();
    updateTurnDisplay();
    hideSidePanel();
}
/**
 * Builds the 6×7 grid of cell divs inside the board element.
 * Each cell contains a disc div that gets coloured red/yellow when occupied.
 */
function renderBoard() {
    boardEl.innerHTML = "";
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement("div");
            cell.classList.add("cell");
            cell.dataset.row = String(r);
            cell.dataset.col = String(c);
            const disc = document.createElement("div");
            disc.classList.add("disc");
            if (board[r][c] === "red") {
                disc.classList.add("red-disc");
            }
            else if (board[r][c] === "yellow") {
                disc.classList.add("yellow-disc");
            }
            cell.appendChild(disc);
            boardEl.appendChild(cell);
        }
    }
}
/**
 * Creates the 7 arrow buttons above the board that players click to drop a disc.
 */
function renderColumnSelectors() {
    colSelectorsEl.innerHTML = "";
    for (let c = 0; c < COLS; c++) {
        const btn = document.createElement("button");
        btn.classList.add("col-selector");
        btn.innerHTML = `<span class="arrow">▼</span>`;
        btn.addEventListener("click", () => handleColumnClick(c));
        colSelectorsEl.appendChild(btn);
    }
}
/**
 * Handles a player clicking a column. Drops the disc into the lowest empty
 * row, checks for a win or draw, and switches turns if the game continues.
 */
function handleColumnClick(col) {
    if (gameOver)
        return;
    const row = getLowestEmptyRow(col);
    if (row === -1)
        return; // column full
    board[row][col] = currentPlayer;
    renderBoard();
    const winCells = checkWin(row, col);
    if (winCells) {
        gameOver = true;
        highlightWin(winCells);
        showSidePanel(currentPlayer);
        return;
    }
    if (isBoardFull()) {
        gameOver = true;
        showSidePanel(null);
        return;
    }
    currentPlayer = currentPlayer === "red" ? "yellow" : "red";
    updateTurnDisplay();
}
/**
 * Scans a column from bottom to top and returns the row index of the first
 * empty cell. Returns -1 if the column is completely full.
 */
function getLowestEmptyRow(col) {
    for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r][col] === null)
            return r;
    }
    return -1;
}
/**
 * Starting from the last-placed disc, checks all four directions (horizontal,
 * vertical, and both diagonals) for four or more consecutive same-colour discs.
 * Returns the winning cell coordinates or null if no win is found.
 */
function checkWin(row, col) {
    const player = board[row][col];
    if (!player)
        return null;
    const directions = [
        [0, 1], // horizontal
        [1, 0], // vertical
        [1, 1], // diagonal ↘
        [1, -1], // diagonal ↙
    ];
    for (const [dr, dc] of directions) {
        const cells = [[row, col]];
        // Forward
        for (let i = 1; i < 4; i++) {
            const nr = row + dr * i;
            const nc = col + dc * i;
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS)
                break;
            if (board[nr][nc] !== player)
                break;
            cells.push([nr, nc]);
        }
        // Backward
        for (let i = 1; i < 4; i++) {
            const nr = row - dr * i;
            const nc = col - dc * i;
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS)
                break;
            if (board[nr][nc] !== player)
                break;
            cells.push([nr, nc]);
        }
        if (cells.length >= 4)
            return cells;
    }
    return null;
}
/**
 * Checks whether the board is completely full (draw condition).
 * Only the top row needs checking — if it has no nulls, every column is full.
 */
function isBoardFull() {
    return board[0].every((cell) => cell !== null);
}
/**
 * Adds a pulsing animation to the winning cells and dims all other cells
 * so the winning line stands out visually.
 */
function highlightWin(winCells) {
    const winSet = new Set(winCells.map(([r, c]) => `${r},${c}`));
    const allCells = boardEl.querySelectorAll(".cell");
    allCells.forEach((cell) => {
        const r = cell.dataset.row;
        const c = cell.dataset.col;
        if (winSet.has(`${r},${c}`)) {
            cell.classList.add("winning-cell");
        }
        else {
            cell.classList.add("dimmed-cell");
        }
    });
}
/**
 * Updates the turn indicator text and disc colour to reflect whose turn it is.
 */
function updateTurnDisplay() {
    discIndicatorEl.className = "current-disc";
    discIndicatorEl.classList.add(currentPlayer === "red" ? "red-disc" : "yellow-disc");
    currentPlayerEl.textContent =
        currentPlayer === "red" ? "Red's Turn" : "Yellow's Turn";
}
/**
 * Shows the side panel next to the board announcing the winner or a draw,
 * so the player can still see their winning move on the board.
 */
function showSidePanel(winner) {
    sidePanel.classList.remove("hidden");
    if (winner) {
        const colorClass = winner === "red" ? "winner-red" : "winner-yellow";
        const name = winner === "red" ? "Red" : "Yellow";
        messageText.innerHTML = `<span class="${colorClass}">${name} Wins!</span>`;
    }
    else {
        messageText.textContent = "It's a Draw!";
    }
}
/**
 * Hides the side panel so only the board is visible.
 */
function hideSidePanel() {
    sidePanel.classList.add("hidden");
}
btnRestart.addEventListener("click", init);
btnPlayAgain.addEventListener("click", init);
init();
