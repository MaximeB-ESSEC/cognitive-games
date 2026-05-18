/**
 * grid.js — Working Memory Grid Challenge Logic
 * N-back style sequence memory game on 4x4 / 5x5 grids
 */

(function () {
  'use strict';

  // ─── Configuration ──────────────────────────────────────────────────────────

  const PHASES = [
    {
      id: 1,
      label: 'Phase 1',
      gridSize: 4,
      rounds: 8,
      durationSeconds: 180,
      seqMin: 4,
      seqMax: 6,
      dualTask: false,
      description: 'Grille 4×4 — Séquences de 4 à 6 cases'
    },
    {
      id: 2,
      label: 'Phase 2',
      gridSize: 5,
      rounds: 8,
      durationSeconds: 240,
      seqMin: 5,
      seqMax: 8,
      dualTask: false,
      description: 'Grille 5×5 — Séquences de 5 à 8 cases'
    },
    {
      id: 3,
      label: 'Phase 3',
      gridSize: 5,
      rounds: 6,
      durationSeconds: 300,
      seqMin: 5,
      seqMax: 7,
      dualTask: true,
      description: 'Grille 5×5 — Double tâche : séquence + calcul'
    }
  ];

  const FLASH_ON_MS  = 600;
  const FLASH_GAP_MS = 200;
  const POINTS_PER_CELL = 10;
  const BONUS_PERFECT   = 20;

  // ─── State ──────────────────────────────────────────────────────────────────

  let state = {
    phaseIdx: 0,
    roundIdx: 0,
    sequence: [],
    playerInput: [],
    score: 0,
    phaseScores: [0, 0, 0],
    status: 'idle', // idle | showing | input | result | done
    timer: null,
    phaseTimer: null,
    arithmeticAnswer: null,
    arithmeticCorrect: false,
    roundResults: [],
    totalRounds: PHASES.reduce((s, p) => s + p.rounds, 0),
    completedRounds: 0
  };

  // ─── DOM references ─────────────────────────────────────────────────────────

  let gridEl, roundLabel, phaseLabel, phaseDesc, scoreEl,
      phaseTimerEl, statusMsg, arithmeticEl, arithmeticInput,
      progressFill, roundProgressFill, startBtn, nextPhaseBtn, resultScreen;

  function initDOM() {
    gridEl          = document.getElementById('grid');
    roundLabel      = document.getElementById('round-label');
    phaseLabel      = document.getElementById('phase-label');
    phaseDesc       = document.getElementById('phase-desc');
    scoreEl         = document.getElementById('score-display');
    phaseTimerEl    = document.getElementById('phase-timer');
    statusMsg       = document.getElementById('status-msg');
    arithmeticEl    = document.getElementById('arithmetic-section');
    arithmeticInput = document.getElementById('arithmetic-input');
    progressFill    = document.getElementById('progress-fill');
    roundProgressFill = document.getElementById('round-progress-fill');
    startBtn        = document.getElementById('start-btn');
    resultScreen    = document.getElementById('result-screen');

    startBtn.addEventListener('click', startTest);
    if (arithmeticInput) {
      arithmeticInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') checkArithmetic();
      });
    }
    document.getElementById('submit-arithmetic')
      ?.addEventListener('click', checkArithmetic);
  }

  // ─── Grid construction ──────────────────────────────────────────────────────

  function buildGrid(size) {
    gridEl.innerHTML = '';
    gridEl.className = `grid grid-${size}`;
    gridEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    const count = size * size;
    for (let i = 0; i < count; i++) {
      const cell = document.createElement('div');
      cell.className = 'grid-cell';
      cell.dataset.index = i;
      cell.addEventListener('click', () => onCellClick(i));
      gridEl.appendChild(cell);
    }
  }

  function getCells() {
    return Array.from(gridEl.querySelectorAll('.grid-cell'));
  }

  function flashCell(index, className, duration) {
    const cells = getCells();
    const cell = cells[index];
    if (!cell) return;
    cell.classList.add(className);
    setTimeout(() => cell.classList.remove(className), duration);
  }

  // ─── Sequence generation ────────────────────────────────────────────────────

  function generateSequence(gridSize, length) {
    const count = gridSize * gridSize;
    const seq = [];
    const used = new Set();
    while (seq.length < length) {
      const idx = Math.floor(Math.random() * count);
      if (!used.has(idx)) {
        used.add(idx);
        seq.push(idx);
      }
    }
    return seq;
  }

  function getSequenceLength(phase, roundIdx) {
    const { seqMin, seqMax, rounds } = PHASES[phase];
    // Gradually increase from seqMin to seqMax over the rounds
    const progress = roundIdx / Math.max(1, rounds - 1);
    return Math.round(seqMin + progress * (seqMax - seqMin));
  }

  // ─── Arithmetic task ────────────────────────────────────────────────────────

  function generateArithmetic() {
    const ops = [
      () => { const a = ri(1,9), b = ri(1,9); return { q: `${a} + ${b} = ?`, ans: a+b }; },
      () => { const a = ri(5,15), b = ri(1,a); return { q: `${a} - ${b} = ?`, ans: a-b }; },
      () => { const a = ri(2,9), b = ri(2,5); return { q: `${a} × ${b} = ?`, ans: a*b }; }
    ];
    return ops[Math.floor(Math.random() * ops.length)]();
  }

  function ri(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function showArithmetic() {
    const phase = PHASES[state.phaseIdx];
    if (!phase.dualTask || !arithmeticEl) return;

    const task = generateArithmetic();
    state.arithmeticAnswer = task.ans;
    state.arithmeticCorrect = false;

    arithmeticEl.style.display = 'flex';
    document.getElementById('arithmetic-question').textContent = task.q;
    if (arithmeticInput) {
      arithmeticInput.value = '';
      arithmeticInput.disabled = false;
      arithmeticInput.focus();
    }
    const fb = document.getElementById('arithmetic-feedback');
    if (fb) fb.textContent = '';
  }

  function hideArithmetic() {
    if (arithmeticEl) arithmeticEl.style.display = 'none';
  }

  function checkArithmetic() {
    if (!arithmeticInput) return;
    const val = parseInt(arithmeticInput.value, 10);
    state.arithmeticCorrect = (val === state.arithmeticAnswer);
    const fb = document.getElementById('arithmetic-feedback');
    if (fb) fb.textContent = state.arithmeticCorrect ? 'Correct !' : `Incorrect (${state.arithmeticAnswer})`;
    arithmeticInput.disabled = true;
  }

  // ─── Game flow ──────────────────────────────────────────────────────────────

  function startTest() {
    document.getElementById('intro-screen').style.display = 'none';
    document.getElementById('game-screen').style.display  = 'flex';
    state.phaseIdx = 0;
    state.score    = 0;
    state.completedRounds = 0;
    startPhase();
  }

  function startPhase() {
    const phase = PHASES[state.phaseIdx];
    state.roundIdx = 0;

    phaseLabel.textContent = phase.label;
    phaseDesc.textContent  = phase.description;
    buildGrid(phase.gridSize);
    updateUI();

    // Phase countdown timer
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

    startRound();
  }

  function startRound() {
    const phase = PHASES[state.phaseIdx];
    if (state.roundIdx >= phase.rounds) {
      endPhase();
      return;
    }

    const seqLen = getSequenceLength(state.phaseIdx, state.roundIdx);
    state.sequence    = generateSequence(phase.gridSize, seqLen);
    state.playerInput = [];
    state.status      = 'showing';
    state.arithmeticAnswer = null;
    state.arithmeticCorrect = false;

    updateUI();
    buildSeqIndicator(seqLen);
    setStatusMsg('Mémorisez la séquence...', 'info');
    disableGrid(true);

    showSequence().then(() => {
      state.status = 'input';
      disableGrid(false);
      setStatusMsg(`Reproduisez la séquence (${state.sequence.length} cases)`, 'prompt');
      if (phase.dualTask) showArithmetic();
    });
  }

  function buildSeqIndicator(length) {
    const el = document.getElementById('seq-indicator');
    if (!el) return;
    el.innerHTML = '';
    for (let i = 0; i < length; i++) {
      const dot = document.createElement('div');
      dot.className = 'seq-dot dot-pending';
      dot.dataset.pos = i;
      el.appendChild(dot);
    }
  }

  function updateSeqIndicator(pos, type) {
    const el = document.getElementById('seq-indicator');
    if (!el) return;
    const dot = el.querySelector(`[data-pos="${pos}"]`);
    if (dot) {
      dot.className = 'seq-dot dot-' + type;
    }
  }

  function showSequence() {
    return new Promise((resolve) => {
      let i = 0;
      function flashNext() {
        if (i >= state.sequence.length) {
          resolve();
          return;
        }
        flashCell(state.sequence[i], 'cell-active', FLASH_ON_MS);
        i++;
        setTimeout(flashNext, FLASH_ON_MS + FLASH_GAP_MS);
      }
      setTimeout(flashNext, 400);
    });
  }

  function onCellClick(index) {
    if (state.status !== 'input') return;

    const pos = state.playerInput.length;
    const expected = state.sequence[pos];

    state.playerInput.push(index);

    if (index === expected) {
      flashCell(index, 'cell-correct', 400);
      updateSeqIndicator(pos, 'correct');
    } else {
      flashCell(index, 'cell-wrong', 600);
      updateSeqIndicator(pos, 'wrong');
      // Wrong — show correct sequence then move on
      endRound(false);
      return;
    }

    if (state.playerInput.length === state.sequence.length) {
      endRound(true);
    }
  }

  function endRound(allCorrect) {
    state.status = 'result';
    disableGrid(true);
    hideArithmetic();

    const correctCells = allCorrect
      ? state.sequence.length
      : state.playerInput.length - 1; // cells correct before the mistake

    let roundScore = correctCells * POINTS_PER_CELL;
    if (allCorrect) roundScore += BONUS_PERFECT;

    // Dual task bonus
    if (PHASES[state.phaseIdx].dualTask && state.arithmeticCorrect) {
      roundScore += 15;
    }

    state.score += roundScore;
    state.phaseScores[state.phaseIdx] += roundScore;
    state.completedRounds++;

    state.roundResults.push({
      phase: state.phaseIdx + 1,
      round: state.roundIdx + 1,
      seqLen: state.sequence.length,
      correct: allCorrect,
      score: roundScore
    });

    updateUI();

    if (!allCorrect) {
      setStatusMsg('Incorrect — voici la séquence correcte', 'wrong');
      highlightCorrectSequence().then(() => {
        setTimeout(advanceRound, 800);
      });
    } else {
      setStatusMsg('Correct !', 'correct');
      setTimeout(advanceRound, 700);
    }
  }

  function highlightCorrectSequence() {
    return new Promise((resolve) => {
      let i = 0;
      function next() {
        if (i >= state.sequence.length) { resolve(); return; }
        flashCell(state.sequence[i], 'cell-reveal', 500);
        i++;
        setTimeout(next, 300);
      }
      next();
    });
  }

  function advanceRound() {
    state.roundIdx++;
    startRound();
  }

  function endPhase() {
    if (state.phaseTimer) state.phaseTimer.stop();

    if (state.phaseIdx < PHASES.length - 1) {
      state.phaseIdx++;
      showPhaseTransition();
    } else {
      endTest();
    }
  }

  function forceEndPhase() {
    // Time ran out — move to next phase or end
    if (state.status === 'showing' || state.status === 'input') {
      state.status = 'result';
      disableGrid(true);
      hideArithmetic();
    }
    endPhase();
  }

  function showPhaseTransition() {
    const overlay = document.getElementById('phase-transition');
    if (!overlay) { startPhase(); return; }

    const nextPhase = PHASES[state.phaseIdx];
    overlay.querySelector('.transition-title').textContent =
      `Phase ${nextPhase.id} / ${PHASES.length}`;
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
    if (state.phaseTimer) state.phaseTimer.stop();
    document.getElementById('game-screen').style.display = 'none';

    const maxScore = PHASES.reduce((sum, p) => {
      let phaseMax = 0;
      for (let r = 0; r < p.rounds; r++) {
        const seqLen = getSequenceLength(PHASES.indexOf(p), r);
        phaseMax += seqLen * POINTS_PER_CELL + BONUS_PERFECT;
        if (p.dualTask) phaseMax += 15;
      }
      return sum + phaseMax;
    }, 0);

    const pct = Math.round((state.score / maxScore) * 100);
    const perf = ScoreManager.getPercentile(pct);

    ScoreManager.saveScore('grid', {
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
    rs.querySelector('.result-percentile').textContent  = perf.label;
    rs.querySelector('.result-band').textContent        = perf.band;

    const breakdown = rs.querySelector('.result-breakdown');
    breakdown.innerHTML = '';
    PHASES.forEach((p, i) => {
      const div = document.createElement('div');
      div.className = 'breakdown-row';
      div.innerHTML = `<span>${p.label}</span><span>${state.phaseScores[i]} pts</span>`;
      breakdown.appendChild(div);
    });
  }

  // ─── UI helpers ─────────────────────────────────────────────────────────────

  function updateUI() {
    const phase = PHASES[state.phaseIdx];
    roundLabel.textContent = `Round ${state.roundIdx + 1} / ${phase.rounds}`;
    if (scoreEl) scoreEl.textContent = state.score;

    const overallFrac = state.completedRounds / state.totalRounds;
    if (roundProgressFill) {
      roundProgressFill.style.width = (overallFrac * 100) + '%';
    }
  }

  function disableGrid(disabled) {
    getCells().forEach(cell => {
      cell.style.pointerEvents = disabled ? 'none' : 'auto';
      cell.classList.toggle('grid-disabled', disabled);
    });
  }

  function setStatusMsg(msg, type) {
    if (!statusMsg) return;
    statusMsg.textContent = msg;
    statusMsg.className = 'status-msg status-' + (type || 'info');
  }

  function formatTime(seconds) {
    const s = Math.ceil(seconds);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  // ─── Boot ────────────────────────────────────────────────────────────────────

  document.addEventListener('DOMContentLoaded', () => {
    initDOM();
  });

})();
