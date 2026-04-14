import { useState, useCallback, useEffect } from 'react';

import wordsArray from 'an-array-of-english-words';

// Full English Dictionary (approx. 274k words)
const DICTIONARY = new Set(wordsArray.map((w: string) => w.toUpperCase()));

// Utility for unique IDs
let currentId = 0;
const getNextId = () => {
    currentId++;
    return `tile_${currentId}`;
}

export type TileData = {
  id: string;
  char: string;
  isHole: boolean; // Not used in phase 1, but ready for later
  bonus?: 'point' | 'time';
};

type Position = { r: number; c: number };

const ROWS = 6;
const COLS = 6;
const VOWELS = 'AEIOU';
const CONSONANTS = 'BCDFGHJKLMNPQRSTVWXYZ';

const getRandomChar = () => {
  const isVowel = Math.random() < 0.55;
  const pool = isVowel ? VOWELS : CONSONANTS;
  return pool.charAt(Math.floor(Math.random() * pool.length));
};

const createTile = (wordsFoundThisLevel: number, currentLevel: number): TileData => {
  let bonus: 'point' | 'time' | undefined = undefined;
  let isHole = false;

  // After level 2, random chance to spawn holes
  if (currentLevel > 2) {
    const holeChance = Math.min(0.05 + (currentLevel - 2) * 0.02, 0.15); // Max 15%
    if (Math.random() < holeChance) {
      isHole = true;
    }
  }

  // After 3 words are found, random chance to spawn bonuses (holes shouldn't have bonuses)
  if (!isHole && wordsFoundThisLevel >= 3) {
    const rng = Math.random();
    if (rng < 0.05) {
      bonus = 'time'; // 5% chance
    } else if (rng < 0.50) {
      bonus = 'point'; // 15% chance
    }
  }

  return {
    id: getNextId(),
    char: isHole ? '' : getRandomChar(),
    isHole,
    bonus,
  };
};

export type GameState = 'menu' | 'playing' | 'gameover' | 'level_complete';

export const useWordMoleGame = () => {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [gameDuration, setGameDuration] = useState<number>(0);

  const [level, setLevel] = useState(1);
  const targetScore = 50 + (level - 1) * 30;
  const [wordsFoundThisLevel, setWordsFoundThisLevel] = useState(0);
  const [foundWords, setFoundWords] = useState<string[]>([]);

  const [grid, setGrid] = useState<(TileData | null)[][]>([]);
  const [selectedPath, setSelectedPath] = useState<Position[]>([]);
  const [score, setScore] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (gameState === 'playing' && timeLeft <= 0) {
      setGameState('gameover');
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const initBoard = useCallback((currentLevel = 1) => {
    setWordsFoundThisLevel(0);
    const initialGrid = Array(ROWS)
      .fill(null)
      .map(() =>
        Array(COLS)
          .fill(null)
          .map(() => createTile(0, currentLevel))
      );
    setGrid(initialGrid);
  }, []);

  // Initialize Board on mount
  useEffect(() => {
    initBoard(1);
  }, [initBoard]);

  const startGame = (durationMinutes: number) => {
    initBoard(1);
    setScore(0);
    setSelectedPath([]);
    setFoundWords([]);
    setGameDuration(durationMinutes);
    setTimeLeft(durationMinutes * 60);
    setLevel(1);
    setGameState('playing');
  };

  const nextLevel = () => {
    const nextLvl = level + 1;
    initBoard(nextLvl);
    setScore(0);
    setSelectedPath([]);
    setFoundWords([]);
    setTimeLeft(gameDuration * 60);
    setLevel(nextLvl);
    setGameState('playing');
  };

  const quitToMenu = () => {
    setGameState('menu');
  };

  const getWordFromPath = (path: Position[]) => {
    return path.map((p) => grid[p.r][p.c]?.char).join('');
  };

  const currentWord = getWordFromPath(selectedPath);

  const startSelection = (r: number, c: number) => {
    if (grid[r][c]?.isHole) return;

    setSelectedPath((prev) => {
      if (prev.length > 0) {
        const lastPos = prev[prev.length - 1];
        const alreadySelected = prev.some((p) => p.r === r && p.c === c);

        if (!alreadySelected) {
          return [...prev, { r, c }];
        } else {
          if (r === lastPos.r && c === lastPos.c) {
            return prev.slice(0, -1);
          }
          const index = prev.findIndex(p => p.r === r && p.c === c);
          if (index !== -1) {
            return prev.slice(0, index + 1);
          }
        }
      }
      return [{ r, c }];
    });
  };

  const updateSelection = (r: number, c: number) => {
    if (selectedPath.length === 0) return;
    if (grid[r][c]?.isHole) return;

    // Check if we are backtracking to the previous tile (allow deselection)
    if (selectedPath.length > 1) {
      const prevPos = selectedPath[selectedPath.length - 2];
      if (prevPos.r === r && prevPos.c === c) {
        setSelectedPath((prev) => prev.slice(0, -1));
        return;
      }
    }

    // Ensure it's not already in the path
    const alreadySelected = selectedPath.some((p) => p.r === r && p.c === c);

    if (!alreadySelected) {
      setSelectedPath((prev) => [...prev, { r, c }]);
    }
  };

  const endSelection = () => {
    // Gestures can end, but we keep the selection until submitWord is called or a new selection starts
  };

  const submitWord = () => {
    if (selectedPath.length >= 3) {
      const word = getWordFromPath(selectedPath);
      if (DICTIONARY.has(word)) {
        let pointBonuses = 0;
        let timeBonuses = 0;

        for (const p of selectedPath) {
          const tile = grid[p.r][p.c];
          if (tile?.bonus === 'point') pointBonuses++;
          if (tile?.bonus === 'time') timeBonuses++;
        }

        const baseScore = word.length * (word.length - 2) + 1;
        const totalPointBonus = pointBonuses * 15;
        const newWordsCount = wordsFoundThisLevel + 1;
        setWordsFoundThisLevel(newWordsCount);

        setScore((s) => {
          const newScore = s + baseScore + totalPointBonus;
          if (newScore >= targetScore) {
            setGameState('level_complete');
          }
          return newScore;
        });

        if (timeBonuses > 0) {
          setTimeLeft((prev) => prev + (timeBonuses * 30));
        }

        setFoundWords((prev) => [...prev, word]);
        commitRemoval(selectedPath, newWordsCount);
      }
    }
    // Always clear path on submit
    setSelectedPath([]);
  };

  const commitRemoval = (path: Position[], currentWordsCount: number) => {
    setGrid((prevGrid) => {
      let newGrid = prevGrid.map((row) => [...row]);

      // 1. Remove tiles
      for (const pos of path) {
        newGrid[pos.r][pos.c] = null;
      }

      // 2. Apply gravity column by column
      for (let c = 0; c < COLS; c++) {
        let emptyCount = 0;
        // Search bottom-up
        for (let r = ROWS - 1; r >= 0; r--) {
          if (newGrid[r][c] === null) {
            emptyCount++;
          } else if (emptyCount > 0) {
             // Drop it down
             newGrid[r + emptyCount][c] = newGrid[r][c];
             newGrid[r][c] = null;
          }
        }
        
        // 3. Refill the empty tops
        for(let r = 0; r < emptyCount; r++){
            newGrid[r][c] = createTile(currentWordsCount, level);
        }
      }

      return newGrid;
    });
  };

  return {
    gameState,
    timeLeft,
    gameDuration,
    level,
    targetScore,
    grid,
    selectedPath,
    currentWord,
    score,
    foundWords,
    startSelection,
    updateSelection,
    endSelection,
    submitWord,
    startGame,
    nextLevel,
    quitToMenu,
  };
};
