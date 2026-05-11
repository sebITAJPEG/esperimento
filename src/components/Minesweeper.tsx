import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import SevenSegmentDisplay from './SevenSegmentDisplay';
import CellComponent from './Cell';
import {
  DIFFICULTIES,
  createEmptyGrid,
  placeMines,
  revealCell
} from '../utils/gameLogic';
import type { Cell, GameStatus } from '../utils/gameLogic';
import { Smile, Frown, Sun, Ghost, Bomb } from 'lucide-react';

const Minesweeper: React.FC = () => {
  const [difficulty, setDifficulty] = useState(DIFFICULTIES.beginner);
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [status, setStatus] = useState<GameStatus>('ready');
  const [minesLeft, setMinesLeft] = useState(difficulty.mines);
  const [timer, setTimer] = useState(0);
  const [isLosing, setIsLosing] = useState(false);

  const initGame = useCallback(() => {
    setGrid(createEmptyGrid(difficulty.rows, difficulty.cols));
    setStatus('ready');
    setMinesLeft(difficulty.mines);
    setTimer(0);
    setIsLosing(false);
  }, [difficulty]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    let interval: number;
    if (status === 'playing' && timer < 999) {
      interval = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status, timer]);

  const handleCellClick = (r: number, c: number) => {
    if (status === 'won' || status === 'lost' || grid[r][c].flagged) return;

    let currentGrid = grid;
    if (status === 'ready') {
      currentGrid = placeMines(grid, difficulty.mines, r, c);
      setStatus('playing');
    }

    if (currentGrid[r][c].value === 'mine') {
      // Game Over
      const finalGrid = currentGrid.map(row =>
        row.map(cell =>
          cell.value === 'mine' ? { ...cell, revealed: true } : cell
        )
      );
      setGrid(finalGrid);
      setStatus('lost');
      setIsLosing(true);
      return;
    }

    const newGrid = revealCell(currentGrid, r, c);
    setGrid(newGrid);

    // Check Win
    const nonMineCells = difficulty.rows * difficulty.cols - difficulty.mines;
    const revealedCells = newGrid.flat().filter(cell => cell.revealed).length;

    if (revealedCells === nonMineCells) {
      setStatus('won');
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#c0c0c0', '#ffffff', '#808080', '#000080']
      });
    }
  };

  const handleContextMenu = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (status === 'lost' || status === 'won' || grid[r][c].revealed) return;

    const newGrid = [...grid];
    newGrid[r][c] = { ...newGrid[r][c], flagged: !newGrid[r][c].flagged };
    setGrid(newGrid);
    setMinesLeft(prev => newGrid[r][c].flagged ? prev - 1 : prev + 1);

    if (status === 'ready') setStatus('playing');
  };

  const getFaceIcon = () => {
    if (status === 'won') return <Sun size={24} className="text-yellow-600" />;
    if (status === 'lost') return <Frown size={24} />;
    if (isLosing) return <Ghost size={24} />;
    return <Smile size={24} />;
  };

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="win95-window shadow-2xl"
    >
      <div className="win95-title-bar">
        <div className="flex items-center gap-1">
          <Bomb size={14} />
          <span>Minesweeper</span>
        </div>
        <div className="flex gap-1">
          <button className="win95-button px-1 py-0 h-5 leading-none">_</button>
          <button className="win95-button px-1 py-0 h-5 leading-none">x</button>
        </div>
      </div>

      <div className="p-1">
        <AnimatePresence>
          {status === 'lost' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-red-800 text-white text-center text-xs py-1 mb-1 font-bold"
            >
              GAME OVER! CLICK THE FACE TO RESTART
            </motion.div>
          )}
          {status === 'won' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-blue-800 text-white text-center text-xs py-1 mb-1 font-bold"
            >
              CONGRATULATIONS! YOU WON!
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-4 mb-2 text-sm">
          {(Object.keys(DIFFICULTIES) as Array<keyof typeof DIFFICULTIES>).map((level) => (
            <button
              key={level}
              className={`hover:underline ${difficulty === DIFFICULTIES[level] ? 'font-bold' : ''}`}
              onClick={() => setDifficulty(DIFFICULTIES[level])}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>

        <div className="win95-inset bg-[#c0c0c0] p-2">
          {/* Header Stats */}
          <div className="win95-inset mb-2 p-1 flex justify-between items-center bg-[#c0c0c0]">
            <SevenSegmentDisplay value={minesLeft} />
            <button
              className="win95-button p-1"
              onClick={initGame}
              onMouseDown={() => setIsLosing(true)}
              onMouseUp={() => setIsLosing(false)}
            >
              {getFaceIcon()}
            </button>
            <SevenSegmentDisplay value={timer} />
          </div>

          {/* Grid */}
          <div
            className="win95-inset bg-[#808080]"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${difficulty.cols}, 24px)`,
              gap: '0px',
              border: '3px solid',
              borderTopColor: 'var(--w95-dark-gray)',
              borderLeftColor: 'var(--w95-dark-gray)',
              borderRightColor: 'var(--w95-white)',
              borderBottomColor: 'var(--w95-white)',
            }}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => (
                <CellComponent
                  key={`${r}-${c}`}
                  cell={cell}
                  onClick={() => handleCellClick(r, c)}
                  onContextMenu={(e) => handleContextMenu(e, r, c)}
                  gameOver={status === 'lost'}
                />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-1 text-[10px] text-gray-600 flex justify-between px-1">
        <span>Mines: {difficulty.mines}</span>
        <span>9:41 AM</span>
      </div>
    </motion.div>
  );
};

export default Minesweeper;
