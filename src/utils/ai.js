import { getWinner, getEmptyCells, WIN_LINES } from './gameLogic'

const AI = 'player2'
const HUMAN = 'player1'

function evaluateBoard(board) {
  const result = getWinner(board)
  if (result?.winner === AI) return 10
  if (result?.winner === HUMAN) return -10
  return 0
}

function minimax(board, depth, isMaximizing) {
  const score = evaluateBoard(board)
  if (score === 10) return score - depth
  if (score === -10) return score + depth
  if (getEmptyCells(board).length === 0) return 0

  if (isMaximizing) {
    let best = -Infinity
    for (const index of getEmptyCells(board)) {
      board[index] = AI
      best = Math.max(best, minimax(board, depth + 1, false))
      board[index] = null
    }
    return best
  }

  let best = Infinity
  for (const index of getEmptyCells(board)) {
    board[index] = HUMAN
    best = Math.min(best, minimax(board, depth + 1, true))
    board[index] = null
  }
  return best
}

function getBestMove(board) {
  let bestScore = -Infinity
  let bestMove = getEmptyCells(board)[0]

  for (const index of getEmptyCells(board)) {
    board[index] = AI
    const score = minimax(board, 0, false)
    board[index] = null
    if (score > bestScore) {
      bestScore = score
      bestMove = index
    }
  }

  return bestMove
}

function getBlockingOrWinningMove(board, player) {
  for (const index of getEmptyCells(board)) {
    board[index] = player
    const won = getWinner(board)?.winner === player
    board[index] = null
    if (won) return index
  }
  return null
}

function getHeuristicMove(board) {
  const winMove = getBlockingOrWinningMove(board, AI)
  if (winMove !== null) return winMove

  const blockMove = getBlockingOrWinningMove(board, HUMAN)
  if (blockMove !== null) return blockMove

  const center = 4
  if (board[center] === null) return center

  const corners = [0, 2, 6, 8].filter((i) => board[i] === null)
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)]

  const sides = [1, 3, 5, 7].filter((i) => board[i] === null)
  return sides[Math.floor(Math.random() * sides.length)]
}

export function getMistakeRate(playerWins, playerLosses) {
  const diff = playerWins - playerLosses
  if (diff >= 3) return 0
  if (diff >= 1) return 0.08
  if (diff <= -2) return 0.45
  if (diff <= -1) return 0.3
  return 0.18
}

export function getAiMove(board, playerWins, playerLosses) {
  const mistakeRate = getMistakeRate(playerWins, playerLosses)
  const empty = getEmptyCells(board)

  if (empty.length === 0) return null

  if (Math.random() < mistakeRate) {
    const suboptimal = empty.filter((index) => index !== getBestMove([...board]))
    const pool = suboptimal.length ? suboptimal : empty
    return pool[Math.floor(Math.random() * pool.length)]
  }

  if (empty.length >= 7) {
    return getHeuristicMove([...board])
  }

  return getBestMove([...board])
}

export function getWinningLineForPlayer(board, player) {
  for (const line of WIN_LINES) {
    if (line.every((i) => board[i] === player)) return line
  }
  return null
}
