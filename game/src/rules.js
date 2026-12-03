// rules.js — Rhyme Rush's rules: what counts as a rhyme, what it scores,
// and the Letter Lock twist.
//
// A typed word is a valid rhyme when it is in the word bank, belongs to the
// same family as the current word, and has not been used yet this round.
// Every 5th link of the chain is a Letter Lock: the next rhyme must also
// start with the shown letter.

(function (global) {
  'use strict';

  var words = global.RhymeRush.words;

  // Points for a plain correct rhyme: 10 plus 2 per link already in the chain.
  function pointsFor(chainLength) {
    return 10 + 2 * chainLength;
  }

  var LOCK_BONUS = 30;      // extra points for beating a Letter Lock
  var FAMILY_BONUS = 50;    // extra points for using every word of a family
  var HINT_COST = 10;       // points a hint costs
  var TIME_PER_RHYME = 3;   // seconds a correct rhyme adds (up to the cap)
  var TIME_WRONG = 5;       // seconds a wrong rhyme costs
  var TIME_LOCK_MISS = 2;   // seconds a rhyme with the wrong lock letter costs

  // Normalise player input: lowercase, trimmed, letters only.
  function clean(raw) {
    return String(raw || '').toLowerCase().replace(/[^a-z]/g, '');
  }

  // Check a typed word against the current word and the words already used.
  // Returns { ok: true } or { ok: false, reason: '...' }.
  // lockLetter, when set, is the letter a Letter Lock demands.
  function checkRhyme(raw, currentWord, used, lockLetter) {
    var word = clean(raw);
    if (word.length === 0) return { ok: false, reason: 'Type a word first!' };
    if (word.length < 2) return { ok: false, reason: '"' + word + '" is too short.' };
    var family = words.wordToFamily[word];
    if (family === undefined) {
      return { ok: false, reason: '"' + word + '" is not in the word list.' };
    }
    if (family !== words.wordToFamily[currentWord]) {
      return { ok: false, reason: '"' + word + '" does not rhyme with ' + currentWord.toUpperCase() + '.' };
    }
    if (used.indexOf(word) !== -1) {
      return { ok: false, reason: '"' + word + '" was already used.' };
    }
    if (lockLetter && word.charAt(0) !== lockLetter) {
      return { ok: false, reason: 'lock', lockLetter: lockLetter };
    }
    return { ok: true, word: word };
  }

  // Pick the Letter Lock letter: a starting letter with at least one unused
  // word left in this family. Prefers letters with two or more words left,
  // so the lock is a puzzle, not a dead end. Returns null when no letter works.
  function pickLockLetter(familyIndex, used, random) {
    var family = words.families[familyIndex];
    var byLetter = {};
    family.words.forEach(function (word) {
      if (used.indexOf(word) !== -1) return;
      var letter = word.charAt(0);
      byLetter[letter] = (byLetter[letter] || 0) + 1;
    });
    var roomy = Object.keys(byLetter).filter(function (letter) { return byLetter[letter] >= 2; });
    var pool = roomy.length > 0 ? roomy : Object.keys(byLetter);
    if (pool.length === 0) return null;
    return pool[Math.floor(random() * pool.length)];
  }

  // Unused rhymes of this family, in bank order — the hint button reveals
  // the first of these.
  function unusedRhymes(familyIndex, used) {
    return words.families[familyIndex].words.filter(function (word) {
      return used.indexOf(word) === -1;
    });
  }

  global.RhymeRush.rules = {
    pointsFor: pointsFor,
    LOCK_BONUS: LOCK_BONUS,
    FAMILY_BONUS: FAMILY_BONUS,
    HINT_COST: HINT_COST,
    TIME_PER_RHYME: TIME_PER_RHYME,
    TIME_WRONG: TIME_WRONG,
    TIME_LOCK_MISS: TIME_LOCK_MISS,
    clean: clean,
    checkRhyme: checkRhyme,
    pickLockLetter: pickLockLetter,
    unusedRhymes: unusedRhymes
  };
})(window);
