import React from 'react';
import { motion } from 'framer-motion';
import { Bomb, Flag } from 'lucide-react';
import type { Cell } from '../utils/gameLogic';

interface CellProps {
  cell: Cell;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  gameOver: boolean;
}

const CellComponent: React.FC<CellProps> = ({ cell, onClick, onContextMenu, gameOver }) => {
  const getNumberColor = (num: number) => {
    switch (num) {
      case 1: return '#0000ff';
      case 2: return '#008000';
      case 3: return '#ff0000';
      case 4: return '#000080';
      case 5: return '#800000';
      case 6: return '#008080';
      case 7: return '#000000';
      case 8: return '#808080';
      default: return '#000000';
    }
  };

  return (
    <motion.div
      onClick={onClick}
      onContextMenu={onContextMenu}
      initial={false}
      animate={cell.revealed ? { scale: [0.95, 1] } : {}}
      whileHover={!cell.revealed && !cell.flagged && !gameOver ? { backgroundColor: '#d1d1d1' } : {}}
      whileTap={!cell.revealed && !cell.flagged && !gameOver ? { scale: 0.9 } : {}}
      className={`
        relative flex items-center justify-center w-6 h-6 text-sm font-bold cursor-default select-none
        ${cell.revealed
          ? cell.value === 'mine' ? 'bg-red-600 border border-black' : 'border border-gray-400 bg-gray-300'
          : 'win95-outset bg-[#c0c0c0]'}
      `}
      style={{
        width: '24px',
        height: '24px',
        boxSizing: 'border-box',
        fontSize: '16px',
        lineHeight: '1',
      }}
    >
      {cell.revealed ? (
        cell.value === 'mine' ? (
          <Bomb size={16} fill="black" />
        ) : (
          cell.neighborMines > 0 && (
            <span style={{ color: getNumberColor(cell.neighborMines) }}>
              {cell.neighborMines}
            </span>
          )
        )
      ) : (
        cell.flagged && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          >
            <Flag size={14} color="red" fill="red" />
          </motion.div>
        )
      )}

      {/* Visual effect for exploding mines */}
      {gameOver && cell.value === 'mine' && !cell.flagged && cell.revealed && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1.5 }}
          className="absolute inset-0 bg-red-500 rounded-full mix-blend-multiply"
          style={{ pointerEvents: 'none' }}
        />
      )}
    </motion.div>
  );
};

export default CellComponent;
