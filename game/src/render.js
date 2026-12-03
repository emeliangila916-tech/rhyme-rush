// render.js — Rhyme Rush's screen: draws the state into the page.
//
// Three screens: start (title + how to play), play (the chain, the clock,
// the score) and over (final score and stats). Every word the player types
// and every point the game gives shows up here at once, in big type.

(function (global) {
  'use strict';

  var words = global.RhymeRush.words;

  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function render(state, best) {
    $('screen-start').hidden = state.screen !== 'start';
    $('screen-play').hidden = state.screen !== 'play';
    $('screen-over').hidden = state.screen !== 'over';

    if (state.screen === 'start') {
      $('best-start').textContent = best.score > 0
        ? 'Best score: ' + best.score + ' · Longest chain: ' + best.chain
        : 'No rounds played yet — set the first score!';
      $('bank-line').textContent = words.count + ' words · ' +
        words.families.length + ' rhyme families · zero network, plays offline';
      return;
    }

    if (state.screen === 'play') {
      renderPlay(state);
      return;
    }

    renderOver(state, best);
  }

  function renderPlay(state) {
    var family = words.families[state.familyIndex];
    $('current-word').textContent = state.currentWord.toUpperCase();
    $('family-label').textContent = 'Rhymes on ' + family.ending +
      ' · ' + family.words.length + ' words in this family';
    $('score').textContent = state.score;
    $('chain-count').textContent = state.chain.length;
    $('time-left').textContent = state.timeLeft + 's';
    $('time-fill').style.width = Math.max(0, Math.min(100, (state.timeLeft / 90) * 100)) + '%';
    $('time-fill').classList.toggle('low', state.timeLeft <= 10);
    $('strikes').textContent = '✕'.repeat(state.strikes) + '·'.repeat(3 - state.strikes);

    var remaining = family.words.length - state.used.length;
    $('rhymes-left').textContent = remaining + (remaining === 1 ? ' rhyme' : ' rhymes') + ' left in this family';

    var msg = $('message');
    msg.textContent = state.message;
    msg.className = 'message ' + (state.messageKind || '');

    var lock = $('lock-banner');
    lock.hidden = !state.lockActive;
    if (state.lockActive) {
      $('lock-letter').textContent = state.lockLetter.toUpperCase();
      $('lock-bonus').textContent = '+' + global.RhymeRush.rules.LOCK_BONUS + ' bonus';
    }

    var hint = $('hint-bubble');
    hint.hidden = !state.hintWord;
    if (state.hintWord) hint.textContent = 'Hint: ' + state.hintWord.toUpperCase();

    var chain = $('chain');
    chain.innerHTML = '';
    if (state.chain.length === 0) {
      chain.appendChild(el('span', 'chain-empty', 'Your chain starts here — type the first rhyme!'));
    } else {
      state.chain.forEach(function (word, index) {
        var tile = el('span', 'chain-tile' + (index === state.chain.length - 1 ? ' latest' : ''), word.toUpperCase());
        chain.appendChild(tile);
        if (index < state.chain.length - 1) chain.appendChild(el('span', 'chain-link', '→'));
      });
    }
  }

  function renderOver(state, best) {
    $('final-score').textContent = state.score;
    $('final-reason').textContent = state.message;
    $('stat-chain').textContent = state.bestChain;
    $('stat-words').textContent = state.correctCount;
    var total = state.correctCount + state.wrongCount;
    $('stat-accuracy').textContent = total === 0 ? '—' : Math.round((state.correctCount / total) * 100) + '%';
    $('stat-families').textContent = state.familiesCompleted;
    var isBest = state.score > 0 && state.score >= best.score;
    $('new-best').hidden = !isBest;
    $('best-over').textContent = 'Best score: ' + Math.max(best.score, state.score) +
      ' · Longest chain: ' + Math.max(best.chain, state.bestChain);
  }

  global.RhymeRush.render = { render: render };
})(window);
