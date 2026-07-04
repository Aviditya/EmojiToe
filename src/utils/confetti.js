import confetti from 'canvas-confetti'

export function fireWinConfetti(emoji) {
  const scalar = 2
  const shape = confetti.shapeFromText({ text: emoji, scalar })

  const defaults = {
    spread: 70,
    ticks: 120,
    gravity: 0.8,
    decay: 0.94,
    startVelocity: 35,
    shapes: [shape],
    scalar,
  }

  confetti({
    ...defaults,
    particleCount: 40,
    origin: { x: 0.2, y: 0.6 },
  })

  confetti({
    ...defaults,
    particleCount: 40,
    origin: { x: 0.8, y: 0.6 },
  })

  setTimeout(() => {
    confetti({
      ...defaults,
      particleCount: 60,
      origin: { x: 0.5, y: 0.4 },
      spread: 100,
    })
  }, 200)
}

export function fireDrawConfetti() {
  confetti({
    particleCount: 80,
    spread: 90,
    origin: { y: 0.55 },
    colors: ['#a78bfa', '#f472b6', '#60a5fa', '#fbbf24'],
  })
}
