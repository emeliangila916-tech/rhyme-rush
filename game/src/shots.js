// shots.js — the screenshot scenes behind ?shot=start|play|lock|end.
//
// Each scene plays the real rules forward from a fresh round, steered by a
// simple autopilot that types real rhymes from the word bank, so the frame
// is what a short game really looks like and the same seed always gives the
// same frame. The start scene shows the title and how to play; play shows a
// chain in progress; lock shows a Letter Lock; end plays on until the clock
// runs out and shows the final score.

(function (global) {
  'use strict';

  var words = global.RhymeRush.words;
  var rules = global.RhymeRush.rules;

  // The autopilot's next move: the first unused rhyme of the current family
  // (obeying the Letter Lock when one is armed).
  function nextMove(game) {
    var state = game.getState();
    var remaining = rules.unusedRhymes(state.familyIndex, state.used);
    if (state.lockActive) {
      remaining = remaining.filter(function (word) { return word.charAt(0) === state.lockLetter; });
    }
    return remaining.length > 0 ? remaining[0] : null;
  }

  // Play up to `count` correct rhymes through the real submit path.
  function playMoves(game, count) {
    for (var i = 0; i < count; i += 1) {
      var word = nextMove(game);
      if (!word) return false;
      if (!game.submit(word)) return false;
      if (game.getState().screen !== 'play') return false;
    }
    return true;
  }

  // Set `game` to the named scene and return when the scene is ready to
  // photograph. `done` fires once the frame is stable (for the end scene,
  // when the game-over screen appears).
  function stageShot(name, game, done) {
    var seed = 7;
    game.setSeed(seed);
    if (name === 'play') {
      game.startRound(0); // -IGHT family, starts on LIGHT
      playMoves(game, 4);
      done();
      return;
    }
    if (name === 'lock') {
      game.startRound(0);
      playMoves(game, 5); // the 5th link arms the Letter Lock
      done();
      return;
    }
    if (name === 'end') {
      game.startRound(0);
      playMoves(game, 6);
      // Shorten the clock so the round really ends on its own timer.
      var state = game.getState();
      state.timeLeft = 2;
      var watcher = setInterval(function () {
        if (game.getState().screen === 'over') {
          clearInterval(watcher);
          done();
        }
      }, 100);
      return;
    }
    // Any other name (including 'start') is the title screen.
    game.toStart();
    done();
  }

  global.RhymeRush.shots = { stageShot: stageShot };
})(window);
