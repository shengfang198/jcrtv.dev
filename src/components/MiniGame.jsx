import { useState } from 'react'
import FlappyBills from './FlappyBills.jsx'
import AstroHop from './AstroHop.jsx'

const GAMES = [
  { id: 'flappy', name: 'FLAPPY BILLS', Game: FlappyBills },
  { id: 'hop', name: 'ASTRO HOP', Game: AstroHop }
]

function MiniGame() {
  const [gameId, setGameId] = useState(GAMES[0].id)
  const { Game } = GAMES.find((game) => game.id === gameId)

  const tabs = (
    <h2 className="flex flex-wrap items-baseline gap-x-8 gap-y-2 text-sm font-semibold tracking-[0.18em]">
      MINIGAME
      <span className="flex gap-8">
        {GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => setGameId(game.id)}
            aria-pressed={game.id === gameId}
            className={`text-[10px] font-medium tracking-[0.16em] transition-colors ${
              game.id === gameId ? 'text-white' : 'text-white/45 hover:text-white'
            }`}
          >
            {game.name}
          </button>
        ))}
      </span>
    </h2>
  )

  return (
    <section id="minigame" className="bg-ink text-white">
      <div className="page-shell px-6 pb-14 md:px-14 md:pb-16">
        <Game key={gameId} tabs={tabs} />
      </div>
    </section>
  )
}

export default MiniGame
