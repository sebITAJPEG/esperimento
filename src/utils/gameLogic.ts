export type CellValue = number | 'mine';
export interface Cell {
  value: CellValue;
  revealed: boolean;
  flagged: boolean;
  neighborMines: number;
}

export type GameStatus = 'playing' | 'won' | 'lost' | 'ready';

export interface Difficulty {
  rows: number;
  cols: number;
  mines: number;
}

export const DIFFICULTIES: Record<string, Difficulty> = {
  beginner: { rows: 9, cols: 9, mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert: { rows: 16, cols: 30, mines: 99 },
};

export const createEmptyGrid = (rows: number, cols: number): Cell[][] => {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      value: 0,
      revealed: false,
      flagged: false,
      neighborMines: 0,
    }))
  );
};

export const placeMines = (grid: Cell[][], minesCount: number, firstClickRow: number, firstClickCol: number): Cell[][] => {
  const rows = grid.length;
  const cols = grid[0].length;
  const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
  let minesPlaced = 0;

  while (minesPlaced < minesCount) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);

    // Avoid first click and its neighbors to give a good start
    if (
      Math.abs(r - firstClickRow) <= 1 &&
      Math.abs(c - firstClickCol) <= 1
    ) {
      continue;
    }

    if (newGrid[r][c].value !== 'mine') {
      newGrid[r][c].value = 'mine';
      minesPlaced++;
    }
  }

  // Calculate neighbor mines
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (newGrid[r][c].value === 'mine') continue;

      let count = 0;
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          if (r + i >= 0 && r + i < rows && c + j >= 0 && c + j < cols) {
            if (newGrid[r + i][c + j].value === 'mine') {
              count++;
            }
          }
        }
      }
      newGrid[r][c].neighborMines = count;
    }
  }

  return newGrid;
};

export const revealCell = (grid: Cell[][], r: number, c: number): Cell[][] => {
  if (grid[r][c].revealed || grid[r][c].flagged) return grid;

  const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
  const rows = newGrid.length;
  const cols = newGrid[0].length;

  const reveal = (row: number, col: number) => {
    if (
      row < 0 ||
      row >= rows ||
      col < 0 ||
      col >= cols ||
      newGrid[row][col].revealed ||
      newGrid[row][col].flagged
    ) {
      return;
    }

    newGrid[row][col].revealed = true;

    if (newGrid[row][col].neighborMines === 0 && newGrid[row][col].value !== 'mine') {
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          reveal(row + i, col + j);
        }
      }
    }
  };

  reveal(r, c);
  return newGrid;
};
