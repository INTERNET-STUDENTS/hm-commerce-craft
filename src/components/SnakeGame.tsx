import { useState, useEffect, useCallback, useRef } from 'react';

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;

export default function SnakeGame() {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [highScore, setHighScore] = useState(0);
  
  const directionRef = useRef(direction);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // Generate random food position
  const generateFood = useCallback((currentSnake: Position[]): Position => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, []);

  // Reset game
  const resetGame = () => {
    const initialSnake = [{ x: 10, y: 10 }];
    setSnake(initialSnake);
    setFood(generateFood(initialSnake));
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
  };

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) {
        if (e.key === 'Enter' || e.key === ' ') {
          resetGame();
        }
        return;
      }

      if (e.key === 'p' || e.key === 'P' || e.key === ' ') {
        setIsPaused(prev => !prev);
        return;
      }

      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir !== 'DOWN') {
            setDirection('UP');
            directionRef.current = 'UP';
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir !== 'UP') {
            setDirection('DOWN');
            directionRef.current = 'DOWN';
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir !== 'RIGHT') {
            setDirection('LEFT');
            directionRef.current = 'LEFT';
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir !== 'LEFT') {
            setDirection('RIGHT');
            directionRef.current = 'RIGHT';
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  // Game loop
  useEffect(() => {
    if (gameOver || isPaused) {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
        gameLoopRef.current = null;
      }
      return;
    }

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };
        const currentDirection = directionRef.current;

        switch (currentDirection) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // Check wall collision
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          setGameOver(true);
          if (score > highScore) {
            setHighScore(score);
          }
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          if (score > highScore) {
            setHighScore(score);
          }
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check food collision
        if (head.x === food.x && head.y === food.y) {
          setScore(prev => prev + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    gameLoopRef.current = setInterval(moveSnake, speed);

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameOver, isPaused, food, score, highScore, generateFood]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-800 to-teal-900 flex items-center justify-center p-4">
      <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-white/10">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2 tracking-wider">🐍 SNAKE</h1>
          <div className="flex justify-center gap-8 text-lg">
            <div className="text-green-400">
              <span className="text-gray-400">Score: </span>
              <span className="font-bold">{score}</span>
            </div>
            <div className="text-yellow-400">
              <span className="text-gray-400">High Score: </span>
              <span className="font-bold">{highScore}</span>
            </div>
          </div>
        </div>

        <div 
          className="relative bg-gray-900/80 rounded-lg overflow-hidden border-2 border-green-500/50 shadow-lg"
          style={{
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE,
          }}
        >
          {/* Grid pattern */}
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `linear-gradient(#4ade80 1px, transparent 1px), linear-gradient(90deg, #4ade80 1px, transparent 1px)`,
              backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
            }}
          />

          {/* Snake */}
          {snake.map((segment, index) => (
            <div
              key={index}
              className={`absolute rounded-sm transition-all duration-75 ${
                index === 0 
                  ? 'bg-green-400 z-10 shadow-lg shadow-green-400/50' 
                  : 'bg-green-600'
              }`}
              style={{
                width: CELL_SIZE - 2,
                height: CELL_SIZE - 2,
                left: segment.x * CELL_SIZE + 1,
                top: segment.y * CELL_SIZE + 1,
                borderRadius: index === 0 ? '4px' : '2px',
              }}
            >
              {index === 0 && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-black rounded-full" />
                    <div className="w-1.5 h-1.5 bg-black rounded-full" />
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Food */}
          <div
            className="absolute bg-red-500 rounded-full shadow-lg shadow-red-500/50 animate-pulse"
            style={{
              width: CELL_SIZE - 4,
              height: CELL_SIZE - 4,
              left: food.x * CELL_SIZE + 2,
              top: food.y * CELL_SIZE + 2,
            }}
          />

          {/* Game Over Overlay */}
          {gameOver && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center backdrop-blur-sm">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-red-500 mb-2">GAME OVER</h2>
                <p className="text-white text-lg mb-4">Final Score: {score}</p>
                <button
                  onClick={resetGame}
                  className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg transition-colors shadow-lg"
                >
                  Play Again
                </button>
                <p className="text-gray-400 text-sm mt-2">Press Enter or Space</p>
              </div>
            </div>
          )}

          {/* Pause Overlay */}
          {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center backdrop-blur-sm">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-yellow-400 mb-2">PAUSED</h2>
                <p className="text-gray-400">Press P or Space to continue</p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="mt-6 text-center">
          <div className="text-gray-400 text-sm mb-4">
            <p>Use <span className="text-green-400 font-mono">Arrow Keys</span> or <span className="text-green-400 font-mono">WASD</span> to move</p>
            <p>Press <span className="text-green-400 font-mono">P</span> or <span className="text-green-400 font-mono">Space</span> to pause</p>
          </div>
          
          {/* Mobile Controls */}
          <div className="md:hidden grid grid-cols-3 gap-2 max-w-[200px] mx-auto">
            <div />
            <button
              onClick={() => {
                if (directionRef.current !== 'DOWN' && !gameOver && !isPaused) {
                  setDirection('UP');
                  directionRef.current = 'UP';
                }
              }}
              className="p-4 bg-green-600/80 hover:bg-green-500 rounded-lg text-white font-bold active:scale-95 transition-transform"
            >
              ↑
            </button>
            <div />
            <button
              onClick={() => {
                if (directionRef.current !== 'RIGHT' && !gameOver && !isPaused) {
                  setDirection('LEFT');
                  directionRef.current = 'LEFT';
                }
              }}
              className="p-4 bg-green-600/80 hover:bg-green-500 rounded-lg text-white font-bold active:scale-95 transition-transform"
            >
              ←
            </button>
            <button
              onClick={() => setIsPaused(prev => !prev)}
              className="p-4 bg-yellow-600/80 hover:bg-yellow-500 rounded-lg text-white font-bold active:scale-95 transition-transform"
            >
              {isPaused ? '▶' : '⏸'}
            </button>
            <button
              onClick={() => {
                if (directionRef.current !== 'LEFT' && !gameOver && !isPaused) {
                  setDirection('RIGHT');
                  directionRef.current = 'RIGHT';
                }
              }}
              className="p-4 bg-green-600/80 hover:bg-green-500 rounded-lg text-white font-bold active:scale-95 transition-transform"
            >
              →
            </button>
            <div />
            <button
              onClick={() => {
                if (directionRef.current !== 'UP' && !gameOver && !isPaused) {
                  setDirection('DOWN');
                  directionRef.current = 'DOWN';
                }
              }}
              className="p-4 bg-green-600/80 hover:bg-green-500 rounded-lg text-white font-bold active:scale-95 transition-transform"
            >
              ↓
            </button>
            <div />
          </div>
        </div>
      </div>
    </div>
  );
}
