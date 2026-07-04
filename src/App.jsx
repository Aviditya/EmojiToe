import { useState, useEffect, useCallback } from 'react'
import {
  createEmptyBoard,
  pickRandomPair,
  getWinner,
  isDraw,
} from './utils/gameLogic'
import { getAiMove, getMistakeRate } from './utils/ai'
import { fireWinConfetti, fireDrawConfetti } from './utils/confetti'

const MODES = {
  AI: 'ai',
  LOCAL: 'local',
}

function App() {
  const [mode, setMode] = useState(MODES.AI)
  const [emojis, setEmojis] = useState(() => pickRandomPair())
  const [board, setBoard] = useState(createEmptyBoard())
  const [currentPlayer, setCurrentPlayer] = useState('player1')
  const [winLine, setWinLine] = useState(null)
  const [gameOver, setGameOver] = useState(false)
  const [scores, setScores] = useState({ player1: 0, player2: 0, draws: 0 })
  const [streak, setStreak] = useState({ wins: 0, losses: 0 })
  const [lastResult, setLastResult] = useState(null)

  const resetRound = useCallback((newPair = false) => {
    setBoard(createEmptyBoard())
    setCurrentPlayer((prevPlayer) =>
      mode === MODES.LOCAL
        ? prevPlayer === 'player1'
          ? 'player2'
          : 'player1'
        : 'player1',
    )
    setWinLine(null)
    setGameOver(false)
    setLastResult(null)
    if (newPair) setEmojis(pickRandomPair())
  }, [mode])

  const handleGameEnd = useCallback(
    (result, line) => {
      setGameOver(true)
      setLastResult(result)
      if (line) setWinLine(line)

      if (result === 'player1') {
        setScores((s) => ({ ...s, player1: s.player1 + 1 }))
        if (mode === MODES.AI) {
          setStreak((s) => ({ wins: s.wins + 1, losses: s.losses }))
          fireWinConfetti(emojis[0])
        } else {
          fireWinConfetti(emojis[0])
        }
      } else if (result === 'player2') {
        setScores((s) => ({ ...s, player2: s.player2 + 1 }))
        if (mode === MODES.AI) {
          setStreak((s) => ({ wins: s.wins, losses: s.losses + 1 }))
        }
        fireWinConfetti(emojis[1])
      } else if (result === 'draw') {
        setScores((s) => ({ ...s, draws: s.draws + 1 }))
        fireDrawConfetti()
      }
    },
    [mode, emojis],
  )

  const makeMove = (index, player) => {
    if (gameOver || board[index] !== null) return

    const next = [...board]
    next[index] = player
    setBoard(next)

    const win = getWinner(next)
    if (win) {
      handleGameEnd(win.winner, win.line)
      return
    }

    if (isDraw(next)) {
      handleGameEnd('draw', null)
      return
    }

    setCurrentPlayer(player === 'player1' ? 'player2' : 'player1')
  }

  const handleCellClick = (index) => {
    if (gameOver || board[index] !== null) return
    if (mode === MODES.AI && currentPlayer === 'player2') return
    makeMove(index, currentPlayer)
  }

  useEffect(() => {
    if (mode !== MODES.AI) return
    if (gameOver || currentPlayer !== 'player2') return

    const timer = setTimeout(() => {
      const move = getAiMove(board, streak.wins, streak.losses)
      if (move !== null) makeMove(move, 'player2')
    }, 450)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, gameOver, currentPlayer, board, streak])

  const switchMode = (newMode) => {
    setMode(newMode)
    setScores({ player1: 0, player2: 0, draws: 0 })
    setStreak({ wins: 0, losses: 0 })
    resetRound(true)
  }

  const mistakeRate = getMistakeRate(streak.wins, streak.losses)
  const aiDifficulty =
    mistakeRate === 0 ? 'Ruthless' : mistakeRate < 0.15 ? 'Sharp' : mistakeRate < 0.3 ? 'Balanced' : 'Go Easy'

  const statusMessage = () => {
    if (lastResult === 'draw') return "It's a draw! 🤝"
    if (lastResult === 'player1')
      return mode === MODES.AI ? 'You crushed it! 🎉' : `${emojis[0]} wins!`
    if (lastResult === 'player2')
      return mode === MODES.AI ? 'AI got you! 😤' : `${emojis[1]} wins!`
    if (mode === MODES.AI && currentPlayer === 'player2') return 'AI is thinking…'
    return mode === MODES.AI
      ? `Your turn — play ${emojis[0]}`
      : `${currentPlayer === 'player1' ? emojis[0] : emojis[1]}'s turn`
  }

  return (
    <div className="bg-mesh min-h-dvh px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-lg flex-col gap-4">
        {/* Header bento */}
        <header className="glass rounded-3xl p-5 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-violet-300 uppercase">
            Extreme Tic Tac Toe
          </p>
          <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">
            Emoji Toe
          </h1>
          <p className="mt-2 text-sm text-white/50">
            Random emoji battles every round
          </p>
        </header>

        {/* Mode selector bento */}
        <div className="glass grid grid-cols-2 gap-2 rounded-2xl p-2">
          <button
            type="button"
            onClick={() => switchMode(MODES.AI)}
            className={`rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
              mode === MODES.AI
                ? 'glass-strong text-white shadow-lg shadow-violet-500/20'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            🤖 vs AI
          </button>
          <button
            type="button"
            onClick={() => switchMode(MODES.LOCAL)}
            className={`rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
              mode === MODES.LOCAL
                ? 'glass-strong text-white shadow-lg shadow-pink-500/20'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            👥 Local 2P
          </button>
        </div>

        {/* Matchup + status bento */}
        <div className="glass grid grid-cols-3 gap-3 rounded-2xl p-4">
          <div
            className={`flex flex-col items-center rounded-xl p-3 transition-all ${
              !gameOver && currentPlayer === 'player1'
                ? 'glass-strong ring-2 ring-violet-400/50'
                : ''
            }`}
          >
            <span className="text-4xl">{emojis[0]}</span>
            <span className="mt-1 text-xs font-medium text-white/60">
              {mode === MODES.AI ? 'You' : 'P1'}
            </span>
            <span className="text-lg font-bold text-white">{scores.player1}</span>
          </div>

          <div className="flex flex-col items-center justify-center">
            <span className="text-2xl text-white/30">vs</span>
            {mode === MODES.AI && (
              <span className="mt-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-violet-300">
                {aiDifficulty}
              </span>
            )}
          </div>

          <div
            className={`flex flex-col items-center rounded-xl p-3 transition-all ${
              !gameOver && currentPlayer === 'player2'
                ? 'glass-strong ring-2 ring-pink-400/50'
                : ''
            }`}
          >
            <span className="text-4xl">{emojis[1]}</span>
            <span className="mt-1 text-xs font-medium text-white/60">
              {mode === MODES.AI ? 'AI' : 'P2'}
            </span>
            <span className="text-lg font-bold text-white">{scores.player2}</span>
          </div>
        </div>

        {/* Status bar */}
        <div className="glass rounded-2xl px-4 py-3 text-center">
          <p className="text-sm font-medium text-white/90">{statusMessage()}</p>
          {scores.draws > 0 && (
            <p className="mt-1 text-xs text-white/40">Draws: {scores.draws}</p>
          )}
        </div>

        {/* Game board bento */}
        <div className="glass-strong rounded-3xl p-4 sm:p-5">
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {board.map((cell, index) => {
              const isWinCell = winLine?.includes(index)
              const emoji =
                cell === 'player1' ? emojis[0] : cell === 'player2' ? emojis[1] : null

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleCellClick(index)}
                  disabled={gameOver || cell !== null}
                  className={`flex aspect-square items-center justify-center rounded-2xl text-4xl sm:text-5xl transition-all ${
                    isWinCell
                      ? 'win-glow bg-amber-400/20 ring-2 ring-amber-400/60'
                      : 'bg-white/5 hover:bg-white/10 active:scale-95'
                  } ${cell === null && !gameOver ? 'cursor-pointer' : ''}`}
                  aria-label={cell ? `Cell ${index + 1}: ${emoji}` : `Empty cell ${index + 1}`}
                >
                  {emoji && <span className="cell-pop select-none">{emoji}</span>}
                </button>
              )
            })}
          </div>
        </div>

        {/* Actions bento */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => resetRound(false)}
            className="glass rounded-2xl py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10 active:scale-[0.98]"
          >
            ↻ Rematch
          </button>
          <button
            type="button"
            onClick={() => resetRound(true)}
            className="rounded-2xl bg-gradient-to-r from-violet-600 to-pink-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:brightness-110 active:scale-[0.98]"
          >
            🎲 New Emojis
          </button>
        </div>

        {/* Footer hint */}
        <p className="pb-4 text-center text-xs text-white/30">
          Install to home screen for the full PWA experience
        </p>
      </div>
    </div>
  )
}

export default App
