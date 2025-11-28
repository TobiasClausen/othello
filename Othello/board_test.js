import { expect } from "jsr:@std/expect";
import { Board } from "./board.js";
import { randomMove } from "./game.js";

Deno.test("gültiger Zug für Spieler 1", () => {
  const b = new Board();
  expect(b.isValidMove(1, 2, 3)).toBe(true);
});

Deno.test("ungültiger Zug – Feld besetzt", () => {
  const b = new Board();
  expect(b.isValidMove(1, 3, 3)).toBe(false);
});

Deno.test("ungültiger Spieler", () => {
  const b = new Board();
  expect(() => b.isValidMove(3, 2, 3)).toThrow();
});

Deno.test("Koordinate außerhalb Spielfeld", () => {
  const b = new Board();
  expect(() => b.isValidMove(1, -1, 0)).toThrow();
});

// -----------------------------

Deno.test("Spiel läuft noch (nicht fertig)", () => {
  const b = new Board();
  const result = b.result();
  expect(result.finished).toBe(false);
  expect(result.tied).toBe(false);
});

Deno.test("Sieg Spieler 1", () => {
  const fields = Array.from({ length: 8 }, () => Array(8).fill(1));
  const b = Board.of(fields);
  const result = b.result();
  expect(result.finished).toBe(true);
  expect(result.winner).toBe(1);
  expect(result.tied).toBe(false);
});

Deno.test("Sieg Spieler 2", () => {
  const fields = Array.from({ length: 8 }, () => Array(8).fill(2));
  const b = Board.of(fields);
  const result = b.result();
  expect(result.finished).toBe(true);
  expect(result.winner).toBe(2);
  expect(result.tied).toBe(false);
});

Deno.test("Unentschieden", () => {
  const fields = [];
  for (let r = 0; r < 8; r++) {
    const row = [];
    for (let c = 0; c < 8; c++) {
      row.push((r + c) % 2 === 0 ? 1 : 2);
    }
    fields.push(row);
  }
  const b = Board.of(fields);
  const result = b.result();
  expect(result.finished).toBe(true);
  expect(result.tied).toBe(true);
});

// -----------------------------

Deno.test(
  "randomMove returns undefined when there're no moves (Fake/Stub)",
  () => {
    let calls = 0;
    const fakeBoard = {
      validMoves(player) {
        calls++;
        return new Set();
      },
    };
    const move = randomMove(fakeBoard, 2);
    expect(move).toBe(undefined);
    expect(calls).toBe(1);
  }
);

Deno.test(
  "randomMove deterministically picks an element (stubbed Math.random)",
  () => {
    const oldRandom = Math.random;
    try {
      Math.random = () => 0; // always pick first element
      const fakeBoard = {
        validMoves(player) {
          return new Set([
            [2, 3],
            [4, 5],
          ]);
        },
      };
      const move = randomMove(fakeBoard, 1);
      expect(move).toEqual([2, 3]);
    } finally {
      Math.random = oldRandom;
    }
  }
);

Deno.test("isValidMove calls validMoves under the hood (spy)", () => {
  const b = new Board();
  const original = Board.prototype.validMoves;
  let called = 0;
  try {
    Board.prototype.validMoves = function (player) {
      called++;
      return original.call(this, player);
    };
    // Use known valid coordinates that the initial board has
    const result = b.isValidMove(1, 2, 3);
    expect(typeof result).toBe("boolean");
    expect(called).toBe(1);
  } finally {
    Board.prototype.validMoves = original;
  }
});
