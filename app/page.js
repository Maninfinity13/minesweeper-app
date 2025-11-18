"use client";

import React, { useState, useEffect } from "react";

const ROWS = 10;
const COLS = 10;
const MINES = 10;

export default function MinesweeperPage() {
  const [board, setBoard] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    initGame();
  }, []);

  function initGame() {
    // เตรียมบอร์ด
    let temp = Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => ({
        mine: false,
        number: 0,
      }))
    );

    // วางระเบิด random
    let placed = 0;
    while (placed < MINES) {
      let r = Math.floor(Math.random() * ROWS);
      let c = Math.floor(Math.random() * COLS);

      if (!temp[r][c].mine) {
        temp[r][c].mine = true;
        placed++;
      }
    }

    // คำนวณตัวเลขรอบระเบิด
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (temp[r][c].mine) continue;

        let count = 0;
        for (let dr of [-1, 0, 1]) {
          for (let dc of [-1, 0, 1]) {
            let nr = r + dr;
            let nc = c + dc;
            if (
              nr >= 0 &&
              nr < ROWS &&
              nc >= 0 &&
              nc < COLS &&
              temp[nr][nc].mine
            ) {
              count++;
            }
          }
        }
        temp[r][c].number = count;
      }
    }

    setBoard(temp);

    // บอร์ด revealed (false ทั้งหมด)
    setRevealed(
      Array.from({ length: ROWS }, () =>
        Array.from({ length: COLS }, () => false)
      )
    );

    setGameOver(false);
  }

  function revealCell(r, c) {
    if (gameOver || revealed[r][c]) return;

    const newRevealed = revealed.map((row) => [...row]);
    const stack = [[r, c]];

    while (stack.length) {
      let [cr, cc] = stack.pop();

      if (newRevealed[cr][cc]) continue;

      newRevealed[cr][cc] = true;

      if (board[cr][cc].mine) {
        setGameOver(true);
        break;
      }

      // auto reveal
      if (board[cr][cc].number === 0) {
        for (let dr of [-1, 0, 1]) {
          for (let dc of [-1, 0, 1]) {
            let nr = cr + dr;
            let nc = cc + dc;
            if (
              nr >= 0 &&
              nr < ROWS &&
              nc >= 0 &&
              nc < COLS &&
              !newRevealed[nr][nc]
            ) {
              stack.push([nr, nc]);
            }
          }
        }
      }
    }

    setRevealed(newRevealed);
  }

  return (
    <div style={styles.container}>
      <h1>Minesweeper</h1>

      {gameOver && <h2 style={{ color: "red" }}>💥 Game Over!</h2>}

      <button style={styles.btn} onClick={initGame}>
        🔄 Restart
      </button>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, 40px)`,
          gap: "4px",
        }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              onClick={() => revealCell(r, c)}
              style={{
                ...styles.cell,
                ...(revealed[r][c] ? styles.revealed : {}),
                ...(revealed[r][c] && cell.mine ? styles.mine : {}),
              }}
            >
              {revealed[r][c] && !cell.mine && cell.number > 0
                ? cell.number
                : ""}
              {revealed[r][c] && cell.mine ? "💣" : ""}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "20px",
    textAlign: "center",
  },
  btn: {
    background: "#4a90e2",
    color: "white",
    padding: "10px 20px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    marginBottom: "20px",
  },
  cell: {
    width: "40px",
    height: "40px",
    background: "#ccc",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "bold",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "20px",
  },
  revealed: {
    background: "#11eb15ff",
    cursor: "default",
  },
  mine: {
    background: "#ff6b6b",
    color: "white",
  },
};
