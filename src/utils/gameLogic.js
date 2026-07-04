export const EMOJI_PAIRS = [
  ['💀', '🔥'],
  ['🥷', '🦖'],
  ['👻', '⚡'],
  ['🦄', '🐉'],
  ['🍕', '🌮'],
  ['🎮', '👾'],
  ['🦊', '🐺'],
  ['🌙', '☀️'],
  ['🎸', '🥁'],
  ['🚀', '🛸'],
  ['🧊', '🌋'],
  ['🐸', '🐍'],
  ['💎', '👑'],
  ['🎯', '🏆'],
  ['🌊', '🔱'],
]

export const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

export function createEmptyBoard() {
  return Array(9).fill(null)
}

export function pickRandomPair() {
  const index = Math.floor(Math.random() * EMOJI_PAIRS.length)
  return EMOJI_PAIRS[index]
}

export function getWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] }
    }
  }
  return null
}

export function isDraw(board) {
  return board.every((cell) => cell !== null) && !getWinner(board)
}

export function getEmptyCells(board) {
  return board.reduce((cells, cell, index) => {
    if (cell === null) cells.push(index)
    return cells
  }, [])
}
