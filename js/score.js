/**
 * score.js — Scoring engine and persistence for CognitivePro Assessment
 */

const ScoreManager = (() => {
  const STORAGE_KEY = 'cognitivepro_scores';

  function _loadAll() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function _saveAll(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      console.warn('localStorage not available');
    }
  }

  /**
   * Save a score for a test
   * @param {string} testId - e.g. 'grid', 'motion', 'language'
   * @param {object} scoreData - { raw, max, percentage, phase_scores, completedAt }
   */
  function saveScore(testId, scoreData) {
    const all = _loadAll();
    all[testId] = {
      ...scoreData,
      completedAt: new Date().toISOString(),
      status: 'completed'
    };
    _saveAll(all);
  }

  /**
   * Get score for a test
   * @param {string} testId
   * @returns {object|null}
   */
  function getScore(testId) {
    const all = _loadAll();
    return all[testId] || null;
  }

  /**
   * Get all scores
   */
  function getAllScores() {
    return _loadAll();
  }

  /**
   * Clear a score (reset test)
   */
  function clearScore(testId) {
    const all = _loadAll();
    delete all[testId];
    _saveAll(all);
  }

  /**
   * Clear all scores
   */
  function clearAll() {
    _saveAll({});
  }

  /**
   * Calculate percentile band based on percentage score
   * Uses a realistic distribution curve for cognitive assessments
   * @param {number} percentage - 0-100
   * @returns {object} { percentile, band, label }
   */
  function getPercentile(percentage) {
    // Approximate percentile mapping based on normal distribution
    // Mean ~62%, SD ~15% for cognitive assessment scores
    const bands = [
      { min: 90, percentile: 95, band: 'Exceptional', label: 'Top 5% des candidats' },
      { min: 80, percentile: 85, band: 'Excellent',   label: 'Top 15% des candidats' },
      { min: 70, percentile: 72, band: 'Above Average', label: 'Top 28% des candidats' },
      { min: 60, percentile: 55, band: 'Average',     label: 'Top 45% des candidats' },
      { min: 50, percentile: 38, band: 'Below Average', label: 'Top 62% des candidats' },
      { min: 35, percentile: 20, band: 'Developing',  label: 'Top 80% des candidats' },
      { min: 0,  percentile: 8,  band: 'Needs Work',  label: 'Top 92% des candidats' },
    ];

    for (const b of bands) {
      if (percentage >= b.min) {
        return b;
      }
    }
    return bands[bands.length - 1];
  }

  /**
   * Format a score percentage as a readable string
   */
  function formatScore(raw, max) {
    if (max === 0) return '0%';
    return Math.round((raw / max) * 100) + '%';
  }

  return {
    saveScore,
    getScore,
    getAllScores,
    clearScore,
    clearAll,
    getPercentile,
    formatScore
  };
})();
