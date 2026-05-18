/**
 * motion.js — Complex Planning Sliding Puzzle Challenge
 * Implements solvable sliding puzzles (3×3 and 4×4) with hint system
 */

(function () {
  'use strict';

  // ─── Phase configuration ─────────────────────────────────────────────────────

  const PHASES = [
    {
      id: 1,
      label: 'Phase 1',
      gridSize: 3,
      puzzleCount: 3,
      durationSeconds: 180,
      optimalRange: [10, 20],
      blockedTiles: false,
      description: 'Puzzle 3×3 — Séquences de 10 à 20 mouvements'
    },
    {
      id: 2,
      label: 'Phase 2',
      gridSize: 4,
      puzzleCount: 2,
      durationSeconds: 180,
      optimalRange: [20, 35],
      blockedTiles: false,
      description: 'Puzzle 4×4 — Séquences de 20 à 35 mouvements'
    },
    {
      id: 3,
      label: 'Phase 3',
      gridSize: 4,
      puzzleCount: 2,
      durationSeconds: 180,
      optimalRange: [18, 28],
      blockedTiles: true,
      description: 'Puzzle 4×4 avec cases bloquées'
    }
  ];

  const HINT_COST      = 20;
  const BASE_SCORE     = 200;
  const MOVE_PENALTY   = 5;
  const TIME_BONUS_MAX = 100;

  // ─── State ───────────────────────────────────────────────────────────────────

  let state = {
    phaseIdx: 0,
    puzzleIdx: 0,
    tiles: [],          // flat array, 0 = empty
    size: 3,
    moves: 0,
    hintsUsed: 0,
    score: 0,
    phaseScores: [0, 0, 0],
    blocked: [],        // indices of blocked tiles (phase 3)
    optimalMoves: 0,
    puzzleStartTime: 0,
    solved: false,
    phaseTimer: null,
    puzzleTimerInterval: null,
    hintTileIdx: -1,    // index in tiles array of the tile to hint
    status: 'idle'      // idle | playing | solved | done
  };

  // ─── DOM references ──────────────────────────────────────────────────────────

  let boardEl, moveCounterEl, phaseTimerEl, scoreEl, progressFill,
      phaseLabelEl, phaseDescEl, puzzleLabelEl, puzzleTimerValEl,
      optimalMovesEl, solvedMsgEl, hintBtn, skipBtn, optimalInfoEl,
      startBtn;

  function initDOM() {
    boardEl        = document.getElementById('puzzle-board');
    moveCounterEl  = document.getElementById('move-counter');
    phaseTimerEl   = document.getElementById('phase-timer');
    scoreEl        = document.getElementById('score-display');
    progressFill   = document.getElementById('progress-fill');
    phaseLabelEl   = document.getElementById('phase-label');
    phaseDescEl    = document.getElementById('phase-desc');
    puzzleLabelEl  = document.getElementById('puzzle-label');
    puzzleTimerValEl = document.getElementById('puzzle-timer-val');
    optimalMovesEl = document.getElementById('optimal-moves');
    solvedMsgEl    = document.getElementById('puzzle-solved-msg');
    hintBtn        = document.getElementById('hint-btn');
    skipBtn        = document.getElementById('skip-btn');
    optimalInfoEl  = document.getElementById('optimal-info');
    startBtn       = document.getElementById('start-btn');

    startBtn.addEventListener('click', startTest);
    hintBtn.addEventListener('click', giveHint);
    skipBtn.addEventListener('click', skipPuzzle);
  }

  // ─── Puzzle generation ───────────────────────────────────────────────────────

  /**
   * Generate a solved state for size×size puzzle
   * Goal: [1, 2, 3, ..., n*n-1, 0]
   */
  function goalState(size) {
    const n = size * size;
    const arr = [];
    for (let i = 1; i < n; i++) arr.push(i);
    arr.push(0);
    return arr;
  }

  /**
   * Count inversions in puzzle (ignoring the empty tile 0)
   * Used for solvability check
   */
  function countInversions(arr) {
    const flat = arr.filter(x => x !== 0);
    let inv = 0;
    for (let i = 0; i < flat.length - 1; i++) {
      for (let j = i + 1; j < flat.length; j++) {
        if (flat[i] > flat[j]) inv++;
      }
    }
    return inv;
  }

  /**
   * Check if a puzzle is solvable
   * For odd-width grids: solvable iff inversions is even
   * For even-width grids: solvable iff (inversions + row of blank from bottom) is odd
   */
  function isSolvable(tiles, size) {
    const inv = countInversions(tiles);
    if (size % 2 === 1) {
      return inv % 2 === 0;
    } else {
      const blankIdx = tiles.indexOf(0);
      const blankRow = Math.floor(blankIdx / size);
      const rowFromBottom = size - blankRow;
      return (inv + rowFromBottom) % 2 === 1;
    }
  }

  /**
   * Fisher-Yates shuffle
   */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /**
   * Generate a solvable scrambled puzzle by making random moves from goal state.
   * This guarantees solvability without needing an inversion check repair.
   * @param {number} size - grid size
   * @param {number} numMoves - number of random moves to scramble
   * @param {number[]} blockedPositions - positions that cannot be occupied by empty
   */
  function generateSolvablePuzzle(size, numMoves) {
    const tiles = goalState(size);
    let emptyIdx = tiles.indexOf(0);

    for (let i = 0; i < numMoves; i++) {
      const neighbors = getNeighborIndices(emptyIdx, size);
      // pick a random neighbor that isn't the one we just came from (avoid trivial undo)
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      // Swap
      tiles[emptyIdx] = tiles[pick];
      tiles[pick] = 0;
      emptyIdx = pick;
    }
    return tiles;
  }

  function getNeighborIndices(idx, size) {
    const row = Math.floor(idx / size);
    const col = idx % size;
    const neighbors = [];
    if (row > 0)        neighbors.push(idx - size);
    if (row < size - 1) neighbors.push(idx + size);
    if (col > 0)        neighbors.push(idx - 1);
    if (col < size - 1) neighbors.push(idx + 1);
    return neighbors;
  }

  /**
   * Generate blocked tile positions for phase 3.
   * Returns indices (in the tiles array) of tiles to block.
   * We pick non-goal-position tiles that are NOT the empty space neighbor area.
   */
  function generateBlockedPositions(size, tiles) {
    const n = size * size;
    const goal = goalState(size);
    const count = size === 3 ? 1 : 2;

    // Prefer tiles that are already in their correct position
    const correct = [];
    for (let i = 0; i < n; i++) {
      if (tiles[i] !== 0 && tiles[i] === goal[i]) correct.push(i);
    }

    const candidates = correct.length >= count
      ? correct
      : tiles.map((_, i) => i).filter(i => tiles[i] !== 0);

    const blocked = [];
    const used = new Set();
    while (blocked.length < count && candidates.length > 0) {
      const idx = Math.floor(Math.random() * candidates.length);
      const pos = candidates.splice(idx, 1)[0];
      if (!used.has(pos)) {
        used.add(pos);
        blocked.push(pos);
      }
    }
    return blocked;
  }

  // ─── Puzzle solving (A* for hints) ───────────────────────────────────────────

  /**
   * Manhattan distance heuristic for sliding puzzle
   */
  function manhattanDistance(tiles, size) {
    let dist = 0;
    const n = size * size;
    for (let i = 0; i < n; i++) {
      const val = tiles[i];
      if (val === 0) continue;
      const goalIdx = val - 1; // goal position of tile 'val' is index val-1
      const goalRow = Math.floor(goalIdx / size);
      const goalCol = goalIdx % size;
      const curRow  = Math.floor(i / size);
      const curCol  = i % size;
      dist += Math.abs(goalRow - curRow) + Math.abs(goalCol - curCol);
    }
    return dist;
  }

  /**
   * A* search — finds optimal solution.
   * Returns array of moves (tile indices to move) or null if unsolvable / too deep.
   * maxNodes limits computation for large puzzles.
   */
  function solveAStar(startTiles, size, maxNodes) {
    maxNodes = maxNodes || 50000;
    const goal = goalState(size).join(',');
    const startKey = startTiles.join(',');

    if (startKey === goal) return [];

    // Min-heap (priority queue) using a simple sorted array
    // Each node: { tiles, g, h, f, path, emptyIdx }
    const open = [];
    const visited = new Map(); // key -> best g seen

    function h(tiles) { return manhattanDistance(tiles, size); }

    const startH = h(startTiles);
    open.push({
      tiles: startTiles.slice(),
      g: 0,
      h: startH,
      f: startH,
      path: [],
      emptyIdx: startTiles.indexOf(0)
    });
    visited.set(startKey, 0);

    let nodesExplored = 0;

    while (open.length > 0) {
      // Find node with minimum f (linear scan — acceptable for small puzzles)
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < open[bestIdx].f) bestIdx = i;
      }
      const node = open.splice(bestIdx, 1)[0];

      if (node.tiles.join(',') === goal) {
        return node.path;
      }

      if (++nodesExplored > maxNodes) return null;

      const neighbors = getNeighborIndices(node.emptyIdx, size);
      for (const nIdx of neighbors) {
        const newTiles = node.tiles.slice();
        newTiles[node.emptyIdx] = newTiles[nIdx];
        newTiles[nIdx] = 0;

        const key = newTiles.join(',');
        const newG = node.g + 1;

        if (visited.has(key) && visited.get(key) <= newG) continue;
        visited.set(key, newG);

        const newH = h(newTiles);
        open.push({
          tiles: newTiles,
          g: newG,
          h: newH,
          f: newG + newH,
          path: node.path.concat(nIdx), // tile index that moves into empty
          emptyIdx: nIdx
        });
      }
    }
    return null; // no solution
  }

  // ─── Game flow ───────────────────────────────────────────────────────────────

  function startTest() {
    document.getElementById('intro-screen').style.display = 'none';
    document.getElementById('game-screen').style.display  = 'flex';
    state.phaseIdx = 0;
    state.score    = 0;
    state.phaseScores = [0, 0, 0];
    startPhase();
  }

  function startPhase() {
    const phase = PHASES[state.phaseIdx];
    state.puzzleIdx = 0;
    state.size = phase.gridSize;

    phaseLabelEl.textContent = phase.label;
    phaseDescEl.textContent  = phase.description;
    boardEl.className = `puzzle-board size-${phase.gridSize}`;
    boardEl.style.gridTemplateColumns = `repeat(${phase.gridSize}, 1fr)`;

    if (state.phaseTimer) state.phaseTimer.stop();
    state.phaseTimer = new CountdownTimer(phase.durationSeconds, {
      onTick: (rem) => {
        if (phaseTimerEl) phaseTimerEl.textContent = formatTime(rem);
        const frac = rem / phase.durationSeconds;
        if (progressFill) progressFill.style.width = (frac * 100) + '%';
      },
      onComplete: () => forceEndPhase()
    });
    state.phaseTimer.start();

    loadNextPuzzle();
  }

  function loadNextPuzzle() {
    const phase = PHASES[state.phaseIdx];
    if (state.puzzleIdx >= phase.puzzleCount) {
      endPhase();
      return;
    }

    state.moves = 0;
    state.hintsUsed = 0;
    state.solved = false;
    state.hintTileIdx = -1;
    state.status = 'playing';

    // Generate scramble depth
    const [minOpt, maxOpt] = phase.optimalRange;
    // scramble ~2-3× optimal to create a properly scrambled puzzle
    const scrambleMoves = (minOpt + maxOpt) * 2;

    state.tiles = generateSolvablePuzzle(state.size, scrambleMoves);

    // Set blocked tiles for phase 3
    state.blocked = [];
    if (phase.blockedTiles) {
      state.blocked = generateBlockedPositions(state.size, state.tiles);
    }

    // Estimate optimal moves (manhattan distance is a lower bound)
    const sol = solveAStar(state.tiles.slice(), state.size, 30000);
    state.optimalMoves = sol ? sol.length : manhattanDistance(state.tiles, state.size);

    // Update UI labels
    puzzleLabelEl.textContent = `Puzzle ${state.puzzleIdx + 1} / ${phase.puzzleCount}`;
    optimalMovesEl.textContent = state.optimalMoves;
    moveCounterEl.textContent  = '0';
    solvedMsgEl.style.display  = 'none';
    optimalInfoEl.textContent  = '';

    // Start puzzle timer
    if (state.puzzleTimerInterval) clearInterval(state.puzzleTimerInterval);
    state.puzzleStartTime = Date.now();
    state.puzzleTimerInterval = setInterval(updatePuzzleTimer, 500);

    renderBoard();
    updateScore();
  }

  function updatePuzzleTimer() {
    const elapsed = (Date.now() - state.puzzleStartTime) / 1000;
    if (puzzleTimerValEl) puzzleTimerValEl.textContent = formatTime(elapsed);
  }

  function renderBoard() {
    boardEl.innerHTML = '';
    const goal = goalState(state.size);

    state.tiles.forEach((val, idx) => {
      const tile = document.createElement('div');
      tile.className = 'puzzle-tile';
      tile.dataset.index = idx;

      if (val === 0) {
        tile.classList.add('tile-empty');
      } else {
        tile.textContent = val;

        if (state.blocked.includes(idx)) {
          tile.classList.add('tile-blocked');
        } else {
          const isAdjacentToEmpty = isAdjacent(idx, state.tiles.indexOf(0), state.size);
          if (isAdjacentToEmpty && !state.solved) {
            tile.addEventListener('click', () => moveTile(idx));
          } else {
            tile.classList.add('tile-disabled');
          }
        }

        if (idx === state.hintTileIdx && !state.solved) {
          tile.classList.add('tile-hint');
        }

        if (val === goal[idx]) {
          tile.classList.add('tile-correct');
        }
      }

      boardEl.appendChild(tile);
    });
  }

  function isAdjacent(tileIdx, emptyIdx, size) {
    const tr = Math.floor(tileIdx / size), tc = tileIdx % size;
    const er = Math.floor(emptyIdx / size), ec = emptyIdx % size;
    return (Math.abs(tr - er) + Math.abs(tc - ec)) === 1;
  }

  function moveTile(tileIdx) {
    if (state.solved || state.status !== 'playing') return;
    if (state.blocked.includes(tileIdx)) return;

    const emptyIdx = state.tiles.indexOf(0);
    if (!isAdjacent(tileIdx, emptyIdx, state.size)) return;

    // Clear hint highlight
    state.hintTileIdx = -1;

    state.tiles[emptyIdx] = state.tiles[tileIdx];
    state.tiles[tileIdx] = 0;
    state.moves++;
    moveCounterEl.textContent = state.moves;

    renderBoard();
    checkSolved();
  }

  function checkSolved() {
    const goal = goalState(state.size).join(',');
    if (state.tiles.join(',') === goal) {
      state.solved = true;
      state.status = 'solved';
      if (state.puzzleTimerInterval) {
        clearInterval(state.puzzleTimerInterval);
        state.puzzleTimerInterval = null;
      }

      const elapsed = (Date.now() - state.puzzleStartTime) / 1000;
      const puzzleScore = computePuzzleScore(state.moves, state.optimalMoves, elapsed);
      state.score += puzzleScore;
      state.phaseScores[state.phaseIdx] += puzzleScore;
      updateScore();

      const efficiency = state.optimalMoves > 0
        ? Math.round((state.optimalMoves / Math.max(state.moves, 1)) * 100)
        : 0;

      solvedMsgEl.style.display = 'block';
      solvedMsgEl.textContent   = `Résolu ! +${puzzleScore} pts`;
      optimalInfoEl.textContent =
        `Mouvements : ${state.moves} / Optimal : ${state.optimalMoves} (${efficiency}% d'efficacité) — Temps : ${Math.round(elapsed)}s`;

      hintBtn.disabled = true;
      skipBtn.textContent = 'Puzzle suivant';

      setTimeout(() => {
        state.puzzleIdx++;
        skipBtn.disabled = false;
        loadNextPuzzle();
      }, 2000);
    }
  }

  function computePuzzleScore(moves, optimal, elapsedSeconds) {
    if (moves === 0) return 0;
    let score = BASE_SCORE;

    // Move efficiency penalty
    const extraMoves = Math.max(0, moves - optimal);
    score -= extraMoves * MOVE_PENALTY;

    // Time bonus (up to TIME_BONUS_MAX, decays over 120 seconds)
    const timeBonus = Math.max(0, TIME_BONUS_MAX * (1 - elapsedSeconds / 120));
    score += Math.round(timeBonus);

    // Hints deduction
    score -= state.hintsUsed * HINT_COST;

    return Math.max(0, Math.round(score));
  }

  function giveHint() {
    if (state.solved || state.status !== 'playing') return;
    const sol = solveAStar(state.tiles.slice(), state.size, 30000);
    if (!sol || sol.length === 0) return;

    // sol[0] is the tile index to move next
    state.hintTileIdx = sol[0];
    state.hintsUsed++;
    renderBoard();
  }

  function skipPuzzle() {
    if (state.solved) {
      // "Next puzzle" button
      skipBtn.textContent = 'Passer ce puzzle';
      return;
    }
    if (state.puzzleTimerInterval) {
      clearInterval(state.puzzleTimerInterval);
      state.puzzleTimerInterval = null;
    }
    state.puzzleIdx++;
    loadNextPuzzle();
  }

  function forceEndPhase() {
    if (state.puzzleTimerInterval) {
      clearInterval(state.puzzleTimerInterval);
      state.puzzleTimerInterval = null;
    }
    endPhase();
  }

  function endPhase() {
    if (state.phaseTimer) state.phaseTimer.stop();
    if (state.puzzleTimerInterval) {
      clearInterval(state.puzzleTimerInterval);
      state.puzzleTimerInterval = null;
    }

    if (state.phaseIdx < PHASES.length - 1) {
      state.phaseIdx++;
      showPhaseTransition();
    } else {
      endTest();
    }
  }

  function showPhaseTransition() {
    const overlay = document.getElementById('phase-transition');
    if (!overlay) { startPhase(); return; }
    const nextPhase = PHASES[state.phaseIdx];
    overlay.querySelector('.transition-title').textContent =
      `${nextPhase.label} / ${PHASES.length}`;
    overlay.querySelector('.transition-desc').textContent = nextPhase.description;
    overlay.querySelector('.transition-score').textContent =
      `Score actuel : ${state.score} pts`;
    overlay.style.display = 'flex';
    overlay.querySelector('.btn-continue').onclick = () => {
      overlay.style.display = 'none';
      startPhase();
    };
  }

  function endTest() {
    document.getElementById('game-screen').style.display = 'none';

    const maxScore = PHASES.reduce((sum, p) => {
      return sum + p.puzzleCount * (BASE_SCORE + TIME_BONUS_MAX);
    }, 0);

    const pct  = Math.round((state.score / maxScore) * 100);
    const perf = ScoreManager.getPercentile(pct);

    ScoreManager.saveScore('motion', {
      raw: state.score,
      max: maxScore,
      percentage: pct,
      phase_scores: state.phaseScores,
      percentile: perf.percentile,
      band: perf.band
    });

    renderResultScreen(pct, perf, maxScore);
    document.getElementById('result-screen').style.display = 'flex';
  }

  function renderResultScreen(pct, perf, maxScore) {
    const rs = document.getElementById('result-screen');
    rs.querySelector('.result-score-value').textContent = state.score;
    rs.querySelector('.result-score-max').textContent   = maxScore;
    rs.querySelector('.result-pct').textContent         = pct + '%';
    rs.querySelector('.result-band').textContent        = perf.band;
    rs.querySelector('.result-percentile').textContent  = perf.label;

    const breakdown = rs.querySelector('.result-breakdown');
    breakdown.innerHTML = '';
    PHASES.forEach((p, i) => {
      const div = document.createElement('div');
      div.className = 'breakdown-row';
      div.innerHTML = `<span>${p.label} — ${p.description}</span><span>${state.phaseScores[i]} pts</span>`;
      breakdown.appendChild(div);
    });
  }

  // ─── UI helpers ──────────────────────────────────────────────────────────────

  function updateScore() {
    if (scoreEl) scoreEl.textContent = state.score;
  }

  function formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  // ─── Boot ────────────────────────────────────────────────────────────────────

  document.addEventListener('DOMContentLoaded', () => {
    initDOM();
  });

})();
