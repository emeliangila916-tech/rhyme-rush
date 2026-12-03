// game.js — Rhyme Rush's state machine: screens, timer, strikes, chain,
// score, hints, rhyme families and the Letter Lock.
//
// A round: 75 seconds on the clock. A correct rhyme extends the chain, adds
// points and +3 seconds (up to 90). A wrong rhyme costs a strike and 5
// seconds; three strikes end the round. Every 5th link is a Letter Lock.
// Using every word of a family pays a bonus and starts a fresh family.

(function (global) {
  'use strict';

  var words = global.RhymeRush.words;
  var rules = global.RhymeRush.rules;

  var START_SECONDS = 75;
  var TIME_CAP = 90;
  var MAX_STRIKES = 3;
  var LOCK_EVERY = 5; // a Letter Lock on every 5th chain link

  // Seeded random (mulberry32) so screenshot scenes are reproducible.
  // Without a seed, Math.random seeds it.
  function makeRandom(seed) {
    var s = (seed >>> 0) || ((Math.random() * 0xffffffff) >>> 0);
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickRandom(list, random) {
    return list[Math.floor(random() * list.length)];
  }

  function createGame(onEvent) {
    var random = makeRandom();
    var state = freshState();

    function freshState() {
      return {
        screen: 'start', // start | play | over
        familyIndex: 0,
        currentWord: '',
        used: [],
        chain: [],
        score: 0,
        bestChain: 0,
        timeLeft: START_SECONDS,
        strikes: 0,
        lockLetter: null,
        lockActive: false,
        hintWord: null,
        correctCount: 0,
        wrongCount: 0,
        familiesCompleted: 0,
        message: '',
        messageKind: '' // '' | 'good' | 'bad' | 'info'
      };
    }

    function emit(type, data) {
      if (onEvent) onEvent(type, state, data || {});
    }

    function setSeed(seed) {
      random = makeRandom(seed);
    }

    // Start a fresh round from the given family (or a random one).
    function startRound(familyIndex) {
      state = freshState();
      state.screen = 'play';
      state.familyIndex = (typeof familyIndex === 'number')
        ? familyIndex
        : Math.floor(random() * words.families.length);
      state.currentWord = pickRandom(words.families[state.familyIndex].words, random);
      state.used = [state.currentWord];
      state.message = 'Rhyme with ' + state.currentWord.toUpperCase() + '!';
      state.messageKind = 'info';
      emit('start');
    }

    // One second of clock. Called by the timer; ends the round at zero.
    function tick() {
      if (state.screen !== 'play') return;
      state.timeLeft -= 1;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        endRound('Time up!');
      }
      emit('tick');
    }

    // Submit a typed rhyme. Returns true when it was accepted.
    function submit(raw) {
      if (state.screen !== 'play') return false;
      var result = rules.checkRhyme(raw, state.currentWord, state.used, state.lockActive ? state.lockLetter : null);
      if (!result.ok) {
        if (result.reason === 'lock') {
          state.timeLeft = Math.max(0, state.timeLeft - rules.TIME_LOCK_MISS);
          state.message = 'Letter Lock wants a word starting with ' + result.lockLetter.toUpperCase() + '!';
          state.messageKind = 'bad';
          emit('lock-miss');
        } else {
          state.strikes += 1;
          state.wrongCount += 1;
          state.timeLeft = Math.max(0, state.timeLeft - rules.TIME_WRONG);
          state.message = result.reason;
          state.messageKind = 'bad';
          emit('wrong');
          if (state.strikes >= MAX_STRIKES || state.timeLeft <= 0) {
            endRound(state.strikes >= MAX_STRIKES ? 'Three strikes!' : 'Time up!');
            return false;
          }
        }
        return false;
      }

      var word = result.word;
      var wasLock = state.lockActive;
      var gained = rules.pointsFor(state.chain.length);
      if (wasLock) gained += rules.LOCK_BONUS;
      state.score += gained;
      state.chain.push(word);
      state.used.push(word);
      state.currentWord = word;
      state.correctCount += 1;
      state.timeLeft = Math.min(TIME_CAP, state.timeLeft + rules.TIME_PER_RHYME);
      state.hintWord = null;
      state.lockActive = false;
      state.lockLetter = null;
      if (state.chain.length > state.bestChain) state.bestChain = state.chain.length;

      var praise = wasLock
        ? 'LOCK BROKEN! +' + gained + ' points!'
        : pickRandom(['Nice rhyme!', 'Smooth!', 'On fire!', 'Sweet rhyme!', 'Chain grows!'], random) + ' +' + gained;
      state.message = praise;
      state.messageKind = 'good';
      emit('correct', { word: word, gained: gained, lock: wasLock });

      // Family finished: every word used. Bonus, then a fresh family.
      if (rules.unusedRhymes(state.familyIndex, state.used).length === 0) {
        state.score += rules.FAMILY_BONUS;
        state.familiesCompleted += 1;
        var next = Math.floor(random() * words.families.length);
        if (words.families.length > 1) {
          while (next === state.familyIndex) next = Math.floor(random() * words.families.length);
        }
        state.familyIndex = next;
        state.currentWord = pickRandom(words.families[next].words, random);
        state.used = [state.currentWord];
        state.message = 'FAMILY COMPLETE! +' + rules.FAMILY_BONUS + ' — now rhyme with ' + state.currentWord.toUpperCase() + '!';
        emit('family-complete');
        return true;
      }

      // Every 5th link arms the Letter Lock for the next rhyme.
      if (state.chain.length % LOCK_EVERY === 0) {
        var letter = rules.pickLockLetter(state.familyIndex, state.used, random);
        if (letter) {
          state.lockActive = true;
          state.lockLetter = letter;
          state.message = 'LETTER LOCK! Next rhyme must start with ' + letter.toUpperCase() + ' (+' + rules.LOCK_BONUS + ' bonus)';
          state.messageKind = 'info';
          emit('lock');
        }
      }
      return true;
    }

    // Reveal one unused rhyme of the current family. Costs points.
    function hint() {
      if (state.screen !== 'play') return null;
      var remaining = rules.unusedRhymes(state.familyIndex, state.used);
      if (remaining.length === 0) return null;
      state.score = Math.max(0, state.score - rules.HINT_COST);
      state.hintWord = remaining[0];
      state.message = 'Hint: try ' + remaining[0].toUpperCase() + ' (-' + rules.HINT_COST + ' pts)';
      state.messageKind = 'info';
      emit('hint', { word: remaining[0] });
      return remaining[0];
    }

    function endRound(why) {
      if (state.screen !== 'play') return;
      state.screen = 'over';
      state.message = why;
      state.messageKind = '';
      emit('over', { reason: why });
    }

    function toStart() {
      state = freshState();
      emit('start-screen');
    }

    return {
      state: state,
      getState: function () { return state; },
      setSeed: setSeed,
      startRound: startRound,
      tick: tick,
      submit: submit,
      hint: hint,
      toStart: toStart,
      START_SECONDS: START_SECONDS,
      MAX_STRIKES: MAX_STRIKES
    };
  }

  global.RhymeRush.game = { createGame: createGame };
})(window);
