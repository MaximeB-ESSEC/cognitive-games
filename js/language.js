/**
 * language.js — English Linguistic Skills Assessment
 * Section A: Vocabulary & Analogies (12 questions, 15s each)
 * Section B: Sentence Completion (10 questions, 18s each)
 * Section C: Reading Comprehension (6 questions, 40s each)
 */

(function () {
  'use strict';

  // ─── Question bank ───────────────────────────────────────────────────────────

  const SECTIONS = [
    {
      id: 'A',
      label: 'Section A',
      title: 'Vocabulary & Analogies',
      timePerQuestion: 15,
      questions: [
        {
          text: 'BOOK is to LIBRARY as PAINTING is to:',
          options: ['Canvas', 'Museum', 'Artist', 'Frame'],
          answer: 1,
          explanation: 'A book belongs in a library; a painting belongs in a museum.'
        },
        {
          text: 'Choose the word closest in meaning to EPHEMERAL:',
          options: ['Lasting', 'Transient', 'Solid', 'Ancient'],
          answer: 1,
          explanation: '"Ephemeral" means lasting for a very short time — synonymous with "transient".'
        },
        {
          text: 'CONDUCTOR is to ORCHESTRA as CAPTAIN is to:',
          options: ['Ship', 'Crew', 'Harbour', 'Voyage'],
          answer: 1,
          explanation: 'A conductor leads an orchestra; a captain leads a crew.'
        },
        {
          text: 'Choose the word most OPPOSITE in meaning to VERBOSE:',
          options: ['Wordy', 'Lengthy', 'Terse', 'Elaborate'],
          answer: 2,
          explanation: '"Verbose" means using more words than needed; "terse" means brief and concise — its antonym.'
        },
        {
          text: 'CARTOGRAPHY is to MAPS as LEXICOGRAPHY is to:',
          options: ['Languages', 'Dictionaries', 'Libraries', 'Grammar'],
          answer: 1,
          explanation: 'Cartography is the study/making of maps; lexicography is the study/making of dictionaries.'
        },
        {
          text: 'Choose the word closest in meaning to PRAGMATIC:',
          options: ['Idealistic', 'Practical', 'Theoretical', 'Philosophical'],
          answer: 1,
          explanation: '"Pragmatic" means dealing with things sensibly and realistically — it means practical.'
        },
        {
          text: 'SURGEON is to SCALPEL as PAINTER is to:',
          options: ['Canvas', 'Easel', 'Brush', 'Palette'],
          answer: 2,
          explanation: 'A surgeon uses a scalpel as their primary tool; a painter uses a brush.'
        },
        {
          text: 'Choose the word most OPPOSITE in meaning to LUCID:',
          options: ['Clear', 'Coherent', 'Obscure', 'Transparent'],
          answer: 2,
          explanation: '"Lucid" means clear and easy to understand; "obscure" means not clear — its antonym.'
        },
        {
          text: 'INTEREST is to BANKING as PREMIUM is to:',
          options: ['Investment', 'Dividend', 'Insurance', 'Bonus'],
          answer: 2,
          explanation: 'Interest is the key cost/return in banking; a premium is the key cost/return in insurance.'
        },
        {
          text: 'Choose the word closest in meaning to SOLVENT:',
          options: ['Bankrupt', 'Financially stable', 'In debt', 'Speculative'],
          answer: 1,
          explanation: '"Solvent" in a financial context means able to pay one\'s debts — financially stable.'
        },
        {
          text: 'INFLATION is to PURCHASING POWER as EROSION is to:',
          options: ['Soil', 'Landscape', 'Rock formation', 'Sediment'],
          answer: 2,
          explanation: 'Inflation reduces purchasing power; erosion gradually destroys a rock formation.'
        },
        {
          text: 'Choose the word most OPPOSITE in meaning to PROLIFERATE:',
          options: ['Expand', 'Multiply', 'Diminish', 'Increase'],
          answer: 2,
          explanation: '"Proliferate" means to grow rapidly; "diminish" means to lessen or decrease — its antonym.'
        }
      ]
    },
    {
      id: 'B',
      label: 'Section B',
      title: 'Sentence Completion',
      timePerQuestion: 18,
      questions: [
        {
          text: 'Despite the _____ weather, the annual shareholders\' conference proceeded as planned.',
          options: ['inclement', 'pleasant', 'mild', 'favourable'],
          answer: 0,
          explanation: '"Inclement" means severe or unpleasant (weather). "Despite" signals a contrast, so bad weather fits.'
        },
        {
          text: 'The board reached a _____ decision after months of protracted negotiations with the regulatory body.',
          options: ['hasty', 'unanimous', 'divisive', 'preliminary'],
          answer: 1,
          explanation: 'After lengthy negotiations, reaching a "unanimous" (fully agreed upon) decision is the logical outcome.'
        },
        {
          text: 'The company\'s quarterly results were _____, exceeding analyst forecasts by a significant margin.',
          options: ['disappointing', 'ambiguous', 'stellar', 'inconclusive'],
          answer: 2,
          explanation: '"Stellar" means outstandingly good. Exceeding forecasts by a significant margin implies excellent results.'
        },
        {
          text: 'A _____ investor carefully examines risk factors before committing capital to any venture.',
          options: ['reckless', 'prudent', 'impulsive', 'novice'],
          answer: 1,
          explanation: '"Prudent" means acting with care and thought for the future — characteristic of a careful investor.'
        },
        {
          text: 'The merger was subject to _____ approval from competition authorities in three jurisdictions.',
          options: ['optional', 'ceremonial', 'mandatory', 'informal'],
          answer: 2,
          explanation: 'Regulatory approval is "mandatory" (required by law or rule), not optional.'
        },
        {
          text: 'The CFO presented a _____ breakdown of expenses, leaving no ambiguity about departmental spending.',
          options: ['vague', 'granular', 'superficial', 'approximate'],
          answer: 1,
          explanation: '"Granular" means detailed and specific — leaving no ambiguity requires a granular breakdown.'
        },
        {
          text: 'Market analysts remained _____ about the currency\'s prospects despite recent stabilisation.',
          options: ['euphoric', 'indifferent', 'sceptical', 'optimistic'],
          answer: 2,
          explanation: '"Sceptical" (doubtful) fits — "despite recent stabilisation" signals a contrast with positive sentiment.'
        },
        {
          text: 'The new compliance framework was designed to _____ the risk of fraudulent transactions.',
          options: ['amplify', 'encourage', 'mitigate', 'ignore'],
          answer: 2,
          explanation: '"Mitigate" means to reduce or lessen the severity of something — appropriate for managing risk.'
        },
        {
          text: 'The audit revealed several _____ in the internal controls, which management pledged to address.',
          options: ['surpluses', 'deficiencies', 'improvements', 'redundancies'],
          answer: 1,
          explanation: '"Deficiencies" are shortcomings or inadequacies — audits typically uncover deficiencies in controls.'
        },
        {
          text: 'The start-up\'s valuation was considered _____ by many traditional investors, given its lack of profitability.',
          options: ['conservative', 'modest', 'realistic', 'inflated'],
          answer: 3,
          explanation: '"Inflated" means excessively high relative to actual value — apt for a high-valued unprofitable start-up.'
        }
      ]
    },
    {
      id: 'C',
      label: 'Section C',
      title: 'Reading Comprehension',
      timePerQuestion: 40,
      passages: [
        {
          text: 'Central banks play a pivotal role in managing a nation\'s monetary policy. By adjusting the benchmark interest rate, they influence borrowing costs across the economy. When inflation rises above target levels, central banks typically raise rates to cool spending and investment. Conversely, during periods of economic contraction, lowering rates encourages borrowing and stimulates growth. This delicate balancing act requires careful analysis of employment data, consumer price indices, and global financial conditions.',
          questions: [
            {
              text: 'According to the passage, central banks raise interest rates primarily to:',
              options: [
                'Stimulate economic growth during recessions',
                'Reduce inflation by cooling spending and investment',
                'Increase government tax revenues',
                'Attract foreign direct investment'
              ],
              answer: 1,
              explanation: 'The passage states: "When inflation rises above target levels, central banks typically raise rates to cool spending and investment."'
            },
            {
              text: 'What does the passage suggest central banks do during periods of economic contraction?',
              options: [
                'Raise benchmark interest rates sharply',
                'Suspend monetary policy decisions',
                'Lower rates to encourage borrowing and stimulate growth',
                'Increase reserve requirements for commercial banks'
              ],
              answer: 2,
              explanation: 'The passage explicitly states that "during periods of economic contraction, lowering rates encourages borrowing and stimulates growth."'
            },
            {
              text: 'Which of the following is NOT mentioned as a factor central banks analyse?',
              options: [
                'Employment data',
                'Consumer price indices',
                'Stock market capitalisation',
                'Global financial conditions'
              ],
              answer: 2,
              explanation: 'The passage lists employment data, consumer price indices, and global financial conditions — stock market capitalisation is not mentioned.'
            }
          ]
        },
        {
          text: 'Environmental, Social and Governance (ESG) criteria have become increasingly central to institutional investment decisions. Asset managers now routinely screen portfolios for carbon footprint, labour practices, and board diversity. Proponents argue that companies with strong ESG profiles tend to exhibit greater long-term resilience and lower regulatory risk. Critics, however, contend that ESG metrics lack standardisation, making meaningful comparisons across sectors difficult. Despite this debate, capital flows into ESG-labelled funds have grown substantially over the past decade, reflecting a shift in investor priorities.',
          questions: [
            {
              text: 'According to the passage, proponents of ESG investing believe strong ESG profiles lead to:',
              options: [
                'Higher short-term dividend yields',
                'Greater long-term resilience and lower regulatory risk',
                'Reduced exposure to currency fluctuation',
                'Guaranteed outperformance of benchmark indices'
              ],
              answer: 1,
              explanation: 'The passage states: "companies with strong ESG profiles tend to exhibit greater long-term resilience and lower regulatory risk."'
            },
            {
              text: 'What is the main criticism of ESG metrics presented in the passage?',
              options: [
                'They are too expensive to implement for small companies',
                'They focus exclusively on environmental factors',
                'They lack standardisation, making comparisons difficult',
                'They are not recognised by regulatory authorities'
              ],
              answer: 2,
              explanation: 'The passage states critics "contend that ESG metrics lack standardisation, making meaningful comparisons across sectors difficult."'
            },
            {
              text: 'The passage indicates that capital flows into ESG-labelled funds have:',
              options: [
                'Declined as investors question their validity',
                'Remained stable over the past decade',
                'Been redirected to traditional energy sectors',
                'Grown substantially over the past decade'
              ],
              answer: 3,
              explanation: 'The passage explicitly states "capital flows into ESG-labelled funds have grown substantially over the past decade."'
            }
          ]
        }
      ]
    }
  ];

  // ─── Build flat question list ─────────────────────────────────────────────────

  function buildQuestionList() {
    const list = [];
    SECTIONS.forEach(section => {
      if (section.questions) {
        section.questions.forEach(q => {
          list.push({
            sectionId: section.id,
            sectionLabel: section.label,
            sectionTitle: section.title,
            timeLimit: section.timePerQuestion,
            passage: null,
            text: q.text,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation
          });
        });
      } else if (section.passages) {
        section.passages.forEach(p => {
          p.questions.forEach(q => {
            list.push({
              sectionId: section.id,
              sectionLabel: section.label,
              sectionTitle: section.title,
              timeLimit: section.timePerQuestion,
              passage: p.text,
              text: q.text,
              options: q.options,
              answer: q.answer,
              explanation: q.explanation
            });
          });
        });
      }
    });
    return list;
  }

  const QUESTIONS = buildQuestionList(); // 28 questions total
  const TOTAL = QUESTIONS.length;

  // ─── State ───────────────────────────────────────────────────────────────────

  let state = {
    currentIdx: 0,
    answers: [],      // array of { selected: number|null, correct: boolean, timedOut: boolean }
    score: 0,
    sectionScores: { A: 0, B: 0, C: 0 },
    sectionTotals: { A: 0, B: 0, C: 0 },
    arcTimer: null,
    locked: false,    // answer locked (selected or timed out)
    currentSection: 'A'
  };

  // Precompute section totals
  QUESTIONS.forEach(q => { state.sectionTotals[q.sectionId]++; });

  // ─── DOM references ──────────────────────────────────────────────────────────

  let arcSvgEl, sectionBadgeEl, questionMetaEl, scoreEl, progressFill,
      questionPassageEl, questionTextEl, optionsListEl, timeoutMsgEl;

  function initDOM() {
    arcSvgEl          = document.getElementById('arc-svg');
    sectionBadgeEl    = document.getElementById('section-badge');
    questionMetaEl    = document.getElementById('question-meta');
    scoreEl           = document.getElementById('score-display');
    progressFill      = document.getElementById('progress-fill');
    questionPassageEl = document.getElementById('question-passage');
    questionTextEl    = document.getElementById('question-text');
    optionsListEl     = document.getElementById('options-list');
    timeoutMsgEl      = document.getElementById('timeout-msg');

    document.getElementById('start-btn').addEventListener('click', startTest);
  }

  // ─── Game flow ───────────────────────────────────────────────────────────────

  function startTest() {
    document.getElementById('intro-screen').style.display = 'none';
    document.getElementById('game-screen').style.display  = 'flex';
    state.currentIdx = 0;
    state.answers    = [];
    state.score      = 0;
    state.sectionScores = { A: 0, B: 0, C: 0 };
    showQuestion(0);
  }

  function showQuestion(idx) {
    if (idx >= TOTAL) {
      endTest();
      return;
    }

    const q = QUESTIONS[idx];
    state.locked = false;
    timeoutMsgEl.style.display = 'none';

    // Section transition check
    if (idx > 0 && QUESTIONS[idx - 1].sectionId !== q.sectionId) {
      showSectionTransition(q, idx);
      return;
    }

    renderQuestion(q, idx);
  }

  function showSectionTransition(nextQ, idx) {
    const overlay = document.getElementById('phase-transition');
    overlay.querySelector('.transition-title').textContent =
      `${nextQ.sectionLabel} — ${nextQ.sectionTitle}`;
    overlay.querySelector('.transition-desc').textContent =
      `${nextQ.timeLimit} seconds per question`;
    const correct = state.answers.filter(a => a.correct).length;
    overlay.querySelector('.transition-score').textContent =
      `Score so far: ${correct} / ${idx} correct`;
    overlay.style.display = 'flex';
    overlay.querySelector('.btn-continue').onclick = () => {
      overlay.style.display = 'none';
      renderQuestion(nextQ, idx);
    };
  }

  function renderQuestion(q, idx) {
    // Update header
    sectionBadgeEl.textContent  = `${q.sectionLabel} — ${q.sectionTitle}`;
    questionMetaEl.textContent  = `Question ${idx + 1} / ${TOTAL}`;
    const frac = idx / TOTAL;
    progressFill.style.width    = (frac * 100) + '%';
    updateScore();

    // Passage
    if (q.passage) {
      questionPassageEl.style.display = 'block';
      questionPassageEl.textContent   = q.passage;
    } else {
      questionPassageEl.style.display = 'none';
    }
    questionTextEl.textContent = q.text;

    // Options
    optionsListEl.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-letter">${letters[i]}</span>${escHtml(opt)}`;
      btn.addEventListener('click', () => selectAnswer(i, idx));
      optionsListEl.appendChild(btn);
    });

    // Arc timer
    if (state.arcTimer) state.arcTimer.stop();
    state.arcTimer = new AnimatedArcTimer(arcSvgEl, q.timeLimit, () => {
      onTimeout(idx);
    });
    state.arcTimer.start();
  }

  function selectAnswer(selectedIdx, questionIdx) {
    if (state.locked) return;
    state.locked = true;
    if (state.arcTimer) state.arcTimer.stop();

    const q = QUESTIONS[questionIdx];
    const correct = selectedIdx === q.answer;

    if (correct) {
      state.score++;
      state.sectionScores[q.sectionId]++;
    }

    state.answers.push({ selected: selectedIdx, correct, timedOut: false });

    // Visual feedback on options
    const btns = optionsListEl.querySelectorAll('.option-btn');
    btns.forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.answer) {
        btn.classList.add('correct');
      } else if (i === selectedIdx && !correct) {
        btn.classList.add('wrong');
      }
    });

    setTimeout(() => advanceQuestion(), 900);
  }

  function onTimeout(questionIdx) {
    if (state.locked) return;
    state.locked = true;

    const q = QUESTIONS[questionIdx];
    state.answers.push({ selected: null, correct: false, timedOut: true });

    timeoutMsgEl.style.display = 'block';

    // Show correct answer
    const btns = optionsListEl.querySelectorAll('.option-btn');
    btns.forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.answer) btn.classList.add('correct');
    });

    setTimeout(() => advanceQuestion(), 1200);
  }

  function advanceQuestion() {
    state.currentIdx++;
    showQuestion(state.currentIdx);
  }

  function updateScore() {
    const correct = state.answers.filter(a => a.correct).length;
    scoreEl.textContent = `${correct} / ${state.answers.length}`;
  }

  // ─── End screen ──────────────────────────────────────────────────────────────

  function endTest() {
    document.getElementById('game-screen').style.display = 'none';

    const pct  = Math.round((state.score / TOTAL) * 100);
    const perf = ScoreManager.getPercentile(pct);

    ScoreManager.saveScore('language', {
      raw: state.score,
      max: TOTAL,
      percentage: pct,
      phase_scores: [
        state.sectionScores.A,
        state.sectionScores.B,
        state.sectionScores.C
      ],
      percentile: perf.percentile,
      band: perf.band
    });

    renderResultScreen(pct, perf);
    document.getElementById('result-screen').style.display = 'flex';
  }

  function renderResultScreen(pct, perf) {
    const rs = document.getElementById('result-screen');
    rs.querySelector('.result-score-value').textContent = state.score;
    rs.querySelector('.result-score-max').textContent   = TOTAL;
    rs.querySelector('.result-pct').textContent         = pct + '%';
    rs.querySelector('.result-band').textContent        = perf.band;
    rs.querySelector('.result-percentile').textContent  = perf.label;

    const breakdown = rs.querySelector('.result-breakdown');
    breakdown.innerHTML = '';

    const sectionInfo = [
      { id: 'A', label: 'Section A — Vocabulary & Analogies' },
      { id: 'B', label: 'Section B — Sentence Completion' },
      { id: 'C', label: 'Section C — Reading Comprehension' },
    ];

    sectionInfo.forEach(s => {
      const got   = state.sectionScores[s.id];
      const total = state.sectionTotals[s.id];
      const spct  = total > 0 ? Math.round((got / total) * 100) : 0;
      const div   = document.createElement('div');
      div.className = 'breakdown-row';
      div.innerHTML = `<span>${s.label}</span><span>${got} / ${total} (${spct}%)</span>`;
      breakdown.appendChild(div);
    });
  }

  // ─── Utilities ───────────────────────────────────────────────────────────────

  function escHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ─── Boot ────────────────────────────────────────────────────────────────────

  document.addEventListener('DOMContentLoaded', () => {
    initDOM();
  });

})();
